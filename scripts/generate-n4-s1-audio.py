#!/usr/bin/env python3
"""
Generate multi-voice Japanese JLPT N4 Stage 1 choukai & dialogue MP3 files
using edge-tts + ffmpeg at N4 listening cadence (rate 0%..-5%, pauses 250..400 ms).

Manifest JSON format (e.g. scripts/data/n4-s1-audio-manifest.json):
{
  "choukai": {
    "choukai-n4-s1-u01-example": {
      "unit": "n4-s1-u01-potential-form",
      "turns": [
        { "speaker": "raka", "text": "...", "pauseMs": 320 },
        { "speaker": "miki", "text": "...", "pauseMs": 360 }
      ]
    }
  },
  "dialogues": {
    "n4-s1-u01-polite": {
      "unit": "n4-s1-u01-potential-form",
      "turns": [
        ["kenji", "今日は いかがですか。", 300],
        ["raka", "はい、少し 慣れてきました。", 360]
      ]
    }
  }
}

Usage:
  python3 scripts/generate-n4-s1-audio.py --manifest scripts/data/n4-s1-audio-manifest.json --dry-run
  /tmp/tts-venv/bin/python3 scripts/generate-n4-s1-audio.py --manifest scripts/data/n4-s1-audio-manifest.json
  /tmp/tts-venv/bin/python3 scripts/generate-n4-s1-audio.py --manifest scripts/data/n4-s1-audio-manifest.json --unit n4-s1-u01-potential-form --force
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_MANIFEST = ROOT / "scripts" / "data" / "n4-s1-audio-manifest.json"
CHOUKAI_DIR = ROOT / "public" / "audio" / "choukai-n4"
DIALOGUE_DIR = ROOT / "public" / "audio" / "dialogues-n4"

DEFAULT_RATE_PERCENT = -3
MIN_RATE_PERCENT = -5
MAX_RATE_PERCENT = 0

DEFAULT_PAUSE_MS = 320
MIN_PAUSE_MS = 250
MAX_PAUSE_MS = 400

# Base neural voices & pitch offsets matching Hibi's Story Cast.
# Individual effective rates stay within N4 cadence (0% to -5%) by default.
SPEAKER_PROFILES: dict[str, tuple[str, int, str]] = {
    "narrator": ("ja-JP-NanamiNeural", 0, "+0Hz"),
    "female1": ("ja-JP-NanamiNeural", 0, "+2Hz"),
    "siti": ("ja-JP-NanamiNeural", 0, "+2Hz"),
    "haruka": ("ja-JP-NanamiNeural", 2, "+10Hz"),
    "miki": ("ja-JP-NanamiNeural", -1, "-2Hz"),
    "male1": ("ja-JP-KeitaNeural", 0, "+0Hz"),
    "raka": ("ja-JP-KeitaNeural", 0, "+0Hz"),
    "kenji": ("ja-JP-KeitaNeural", -1, "-8Hz"),
}


def clamp_rate(rate_pct: int, allow_custom: bool) -> int:
    if allow_custom:
        return rate_pct
    return max(MIN_RATE_PERCENT, min(MAX_RATE_PERCENT, rate_pct))


def format_rate(rate_pct: int) -> str:
    return f"+{rate_pct}%" if rate_pct > 0 else f"{rate_pct}%"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate JLPT N4 multi-voice choukai & dialogue MP3 files via edge-tts + ffmpeg."
    )
    parser.add_argument(
        "--manifest",
        type=Path,
        default=DEFAULT_MANIFEST,
        help="Path to audio manifest JSON (default: scripts/data/n4-s1-audio-manifest.json).",
    )
    parser.add_argument(
        "--unit",
        type=str,
        default=None,
        help="Optional unit ID or ID substring filter (e.g. n4-s1-u01-potential-form).",
    )
    parser.add_argument(
        "--rate",
        type=int,
        default=DEFAULT_RATE_PERCENT,
        help="Base edge-tts rate in percent; N4 standard is 0 to -5 (default: -3).",
    )
    parser.add_argument(
        "--pause-ms",
        type=int,
        default=DEFAULT_PAUSE_MS,
        help="Default inter-speaker pause in ms; N4 standard is 250 to 400 (default: 320).",
    )
    parser.add_argument(
        "--allow-custom-cadence",
        action="store_true",
        help="Allow --rate or --pause-ms outside standard N4 cadence bounds.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenerate MP3 files even if they already exist on disk.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate manifest and print synthesis plan without calling edge-tts or ffmpeg.",
    )
    return parser.parse_args()


def normalize_entry(item_id: str, raw: Any, default_pause_ms: int) -> tuple[str | None, list[dict[str, Any]]]:
    if isinstance(raw, list):
        unit = None
        raw_turns = raw
    elif isinstance(raw, dict):
        unit = raw.get("unit")
        raw_turns = raw.get("turns", [])
    else:
        raise ValueError(f"Invalid manifest entry for '{item_id}': expected list or object.")

    turns: list[dict[str, Any]] = []
    for idx, turn in enumerate(raw_turns):
        if isinstance(turn, list) and len(turn) >= 2:
            speaker = str(turn[0])
            text = str(turn[1])
            pause_ms = int(turn[2]) if len(turn) >= 3 else default_pause_ms
            rate_override = None
        elif isinstance(turn, dict):
            speaker = str(turn["speaker"])
            text = str(turn["text"])
            pause_ms = int(turn.get("pauseMs", default_pause_ms))
            rate_override = turn.get("rate")
        else:
            raise ValueError(f"Invalid turn {idx} in '{item_id}'.")

        if speaker not in SPEAKER_PROFILES:
            raise ValueError(f"Unknown speaker '{speaker}' in '{item_id}' turn {idx}.")
        if not text.strip():
            raise ValueError(f"Empty text in '{item_id}' turn {idx}.")
        turns.append(
            {
                "speaker": speaker,
                "text": text,
                "pauseMs": pause_ms,
                "rate": rate_override,
            }
        )
    return unit, turns


def matches_unit(item_id: str, item_unit: str | None, unit_filter: str | None) -> bool:
    if not unit_filter:
        return True
    if item_unit and unit_filter == item_unit:
        return True
    if unit_filter in item_id:
        return True
    # Also support short tags like "u01" matching "n4-s1-u01-..."
    if item_unit and unit_filter in item_unit:
        return True
    return False


def make_silence(duration_ms: int, out_mp3: Path) -> None:
    sec = f"{duration_ms / 1000:.3f}"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            sec,
            "-c:a",
            "libmp3lame",
            "-b:a",
            "64k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


async def synth_turn(
    edge_tts_mod: Any,
    speaker: str,
    text: str,
    base_rate: int,
    rate_override: str | int | None,
    allow_custom: bool,
    out_mp3: Path,
) -> tuple[str, str, str]:
    voice, speaker_delta, pitch = SPEAKER_PROFILES[speaker]
    if isinstance(rate_override, str):
        parsed = int(rate_override.strip().rstrip("%"))
        rate_str = format_rate(clamp_rate(parsed, allow_custom))
    elif isinstance(rate_override, int):
        rate_str = format_rate(clamp_rate(rate_override, allow_custom))
    else:
        rate_str = format_rate(clamp_rate(base_rate + speaker_delta, allow_custom))

    comm = edge_tts_mod.Communicate(text=text, voice=voice, rate=rate_str, pitch=pitch)
    await comm.save(str(out_mp3))
    return voice, rate_str, pitch


async def generate_one(
    edge_tts_mod: Any,
    out_dir: Path,
    item_id: str,
    turns: list[dict[str, Any]],
    base_rate: int,
    allow_custom: bool,
) -> Path:
    out_file = out_dir / f"{item_id}.mp3"
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        parts: list[Path] = []
        for idx, turn in enumerate(turns):
            part = tmp_path / f"turn_{idx}.mp3"
            await synth_turn(
                edge_tts_mod,
                turn["speaker"],
                turn["text"],
                base_rate,
                turn["rate"],
                allow_custom,
                part,
            )
            parts.append(part)
            pause_ms = turn["pauseMs"]
            if pause_ms > 0:
                sil = tmp_path / f"sil_{idx}.mp3"
                make_silence(pause_ms, sil)
                parts.append(sil)

        concat_list = tmp_path / "list.txt"
        concat_list.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in parts),
            encoding="utf-8",
        )
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(concat_list),
                "-ar",
                "24000",
                "-ac",
                "1",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "64k",
                str(out_file),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    return out_file


async def async_main(args: argparse.Namespace) -> int:
    if not args.allow_custom_cadence:
        if not (MIN_RATE_PERCENT <= args.rate <= MAX_RATE_PERCENT):
            print(
                f"Error: --rate {args.rate}% is outside N4 cadence bounds ({MIN_RATE_PERCENT}%..{MAX_RATE_PERCENT}%).",
                file=sys.stderr,
            )
            return 2
        if not (MIN_PAUSE_MS <= args.pause_ms <= MAX_PAUSE_MS):
            print(
                f"Error: --pause-ms {args.pause_ms} is outside N4 cadence bounds ({MIN_PAUSE_MS}..{MAX_PAUSE_MS} ms).",
                file=sys.stderr,
            )
            return 2

    manifest_path = args.manifest if args.manifest.is_absolute() else ROOT / args.manifest
    if not manifest_path.exists():
        if args.dry_run:
            print(
                f"[generate-n4-s1-audio] dry-run: no manifest found at {manifest_path}. "
                f"Ready for N4 cadence (rate={format_rate(args.rate)}, pause={args.pause_ms}ms, "
                f"outputs={CHOUKAI_DIR.relative_to(ROOT)} & {DIALOGUE_DIR.relative_to(ROOT)})."
            )
            return 0
        print(f"Error: manifest not found at {manifest_path}", file=sys.stderr)
        return 1

    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    jobs: list[tuple[str, Path, str, list[dict[str, Any]]]] = []
    for section, out_dir in (("choukai", CHOUKAI_DIR), ("dialogues", DIALOGUE_DIR)):
        entries = data.get(section, {})
        if not isinstance(entries, dict):
            raise ValueError(f"Section '{section}' must be a JSON object.")
        for item_id, raw_entry in entries.items():
            item_unit, turns = normalize_entry(item_id, raw_entry, args.pause_ms)
            if not matches_unit(item_id, item_unit, args.unit):
                continue
            if not args.allow_custom_cadence:
                for idx, turn in enumerate(turns):
                    if not (MIN_PAUSE_MS <= turn["pauseMs"] <= MAX_PAUSE_MS):
                        raise ValueError(
                            f"Turn {idx} pauseMs={turn['pauseMs']} in '{item_id}' is outside "
                            f"N4 cadence ({MIN_PAUSE_MS}..{MAX_PAUSE_MS} ms)."
                        )
            jobs.append((section, out_dir, item_id, turns))

    if args.dry_run:
        print(
            f"[generate-n4-s1-audio] dry-run: {len(jobs)} item(s) matched "
            f"(base_rate={format_rate(args.rate)}, default_pause={args.pause_ms}ms, force={args.force})"
        )
        for section, out_dir, item_id, turns in jobs:
            out_file = out_dir / f"{item_id}.mp3"
            state = "overwrite" if (out_file.exists() and args.force) else ("skip" if out_file.exists() else "generate")
            turn_summary = ", ".join(
                f"{t['speaker']}({format_rate(clamp_rate(args.rate + SPEAKER_PROFILES[t['speaker']][1], args.allow_custom_cadence))},{t['pauseMs']}ms)"
                for t in turns
            )
            print(f"  [{section}] {out_file.relative_to(ROOT)} [{state}] — {len(turns)} turn(s): {turn_summary}")
        return 0

    if shutil.which("ffmpeg") is None:
        print("Error: ffmpeg is required on PATH to stitch multi-voice MP3 files.", file=sys.stderr)
        return 1

    try:
        import edge_tts  # type: ignore[import-not-found]
    except ImportError:
        print(
            "Error: Python package 'edge-tts' is not installed in this environment.\n"
            "Install it with:\n"
            "  python3 -m venv /tmp/tts-venv && /tmp/tts-venv/bin/pip install edge-tts\n"
            "Then run this script with /tmp/tts-venv/bin/python3.",
            file=sys.stderr,
        )
        return 1

    CHOUKAI_DIR.mkdir(parents=True, exist_ok=True)
    DIALOGUE_DIR.mkdir(parents=True, exist_ok=True)

    generated = 0
    skipped = 0
    for section, out_dir, item_id, turns in jobs:
        out_file = out_dir / f"{item_id}.mp3"
        if out_file.exists() and not args.force:
            print(f"[skip] {out_file.relative_to(ROOT)} (already exists; pass --force to regenerate)")
            skipped += 1
            continue
        written = await generate_one(edge_tts, out_dir, item_id, turns, args.rate, args.allow_custom_cadence)
        print(f"[generated:{section}] {written.relative_to(ROOT)}")
        generated += 1

    print(f"[generate-n4-s1-audio] Done: {generated} generated, {skipped} skipped.")
    return 0


def main() -> None:
    args = parse_args()
    raise SystemExit(asyncio.run(async_main(args)))


if __name__ == "__main__":
    main()
