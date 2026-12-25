#!/usr/bin/env python3
"""
Generate multi-voice Japanese JLPT choukai & dialogue MP3 files from a manifest JSON
using a ports-and-adapters pipeline (planning separated from synthesis).

Usage:
  python3 scripts/generate-audio.py --preset n4 --manifest scripts/data/n4-s1-audio-manifest-u01.json --dry-run
  ~/.venvs/tts/bin/python3 scripts/generate-audio.py --preset n4 --manifest scripts/data/n4-s1-audio-manifest-u01.json
  ~/.venvs/tts/bin/python3 scripts/generate-audio.py --preset n4 --manifest scripts/data/n4-s1-audio-manifest-u01.json --unit u01 --force
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Awaitable, Callable, Literal, Protocol

ROOT = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class CadencePreset:
    name: str
    default_rate_pct: int
    min_rate_pct: int
    max_rate_pct: int
    default_pause_ms: int
    min_pause_ms: int
    max_pause_ms: int
    choukai_dir: Path
    dialogue_dir: Path


PRESETS: dict[str, CadencePreset] = {
    "n4": CadencePreset(
        name="n4",
        default_rate_pct=-3,
        min_rate_pct=-5,
        max_rate_pct=0,
        default_pause_ms=320,
        min_pause_ms=250,
        max_pause_ms=400,
        choukai_dir=ROOT / "public" / "audio" / "choukai-n4",
        dialogue_dir=ROOT / "public" / "audio" / "dialogues-n4",
    ),
    "n5": CadencePreset(
        name="n5",
        default_rate_pct=-7,
        min_rate_pct=-10,
        max_rate_pct=-5,
        default_pause_ms=400,
        min_pause_ms=350,
        max_pause_ms=500,
        choukai_dir=ROOT / "public" / "audio" / "choukai-n5",
        dialogue_dir=ROOT / "public" / "audio" / "dialogues-n5",
    ),
}

# Base neural voices, relative rate offsets, and pitch offsets matching Hibi's Story Cast.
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


@dataclass(frozen=True)
class PlanOptions:
    unit: str | None = None
    rate: int | None = None
    pause_ms: int | None = None
    allow_custom_cadence: bool = False
    force: bool = False


@dataclass(frozen=True)
class PlannedTurn:
    speaker: str
    text: str
    voice: str
    rate_pct: int
    rate_str: str
    pitch: str
    pause_ms: int


@dataclass(frozen=True)
class PlannedJob:
    section: str
    item_id: str
    unit: str | None
    output_path: Path
    action: Literal["generate", "overwrite", "skip"]
    turns: tuple[PlannedTurn, ...]


@dataclass(frozen=True)
class SynthesisPlan:
    preset: CadencePreset
    base_rate_pct: int
    default_pause_ms: int
    allow_custom_cadence: bool
    force: bool
    jobs: tuple[PlannedJob, ...]


@dataclass(frozen=True)
class ExecutionReport:
    generated: tuple[Path, ...]
    skipped: tuple[Path, ...]


class AudioSynthesizer(Protocol):
    async def synthesize_job(self, job: PlannedJob) -> None: ...


def clamp_rate(
    rate_pct: int,
    allow_custom: bool,
    min_rate: int = PRESETS["n4"].min_rate_pct,
    max_rate: int = PRESETS["n4"].max_rate_pct,
) -> int:
    if allow_custom:
        return rate_pct
    return max(min_rate, min(max_rate, rate_pct))


def format_rate(rate_pct: int) -> str:
    return f"+{rate_pct}%" if rate_pct > 0 else f"{rate_pct}%"


def resolve_turn_voice(
    speaker: str,
    base_rate: int,
    rate_override: str | int | None,
    preset: CadencePreset,
    allow_custom: bool,
) -> tuple[str, int, str, str]:
    voice, speaker_delta, pitch = SPEAKER_PROFILES[speaker]
    if isinstance(rate_override, bool):
        raise ValueError(f"Invalid boolean rate override for speaker '{speaker}'.")
    if isinstance(rate_override, str):
        parsed = int(rate_override.strip().rstrip("%"))
        rate_pct = clamp_rate(parsed, allow_custom, preset.min_rate_pct, preset.max_rate_pct)
    elif isinstance(rate_override, int):
        rate_pct = clamp_rate(rate_override, allow_custom, preset.min_rate_pct, preset.max_rate_pct)
    elif rate_override is None:
        rate_pct = clamp_rate(
            base_rate + speaker_delta,
            allow_custom,
            preset.min_rate_pct,
            preset.max_rate_pct,
        )
    else:
        raise ValueError(f"Invalid rate override type for speaker '{speaker}': {type(rate_override).__name__}.")
    return voice, rate_pct, format_rate(rate_pct), pitch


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


def build_synthesis_plan(
    manifest: dict[str, Any],
    preset: CadencePreset,
    options: PlanOptions | None = None,
) -> SynthesisPlan:
    opts = options or PlanOptions()
    base_rate = preset.default_rate_pct if opts.rate is None else opts.rate
    default_pause_ms = preset.default_pause_ms if opts.pause_ms is None else opts.pause_ms

    if not opts.allow_custom_cadence:
        if not (preset.min_rate_pct <= base_rate <= preset.max_rate_pct):
            raise ValueError(
                f"--rate {base_rate}% is outside {preset.name.upper()} cadence bounds "
                f"({preset.min_rate_pct}%..{preset.max_rate_pct}%)."
            )
        if not (preset.min_pause_ms <= default_pause_ms <= preset.max_pause_ms):
            raise ValueError(
                f"--pause-ms {default_pause_ms} is outside {preset.name.upper()} cadence bounds "
                f"({preset.min_pause_ms}..{preset.max_pause_ms} ms)."
            )

    jobs: list[PlannedJob] = []
    for section, out_dir in (("choukai", preset.choukai_dir), ("dialogues", preset.dialogue_dir)):
        entries = manifest.get(section, {})
        if not isinstance(entries, dict):
            raise ValueError(f"Section '{section}' must be a JSON object.")
        for item_id, raw_entry in entries.items():
            item_unit, raw_turns = normalize_entry(item_id, raw_entry, default_pause_ms)
            if not matches_unit(item_id, item_unit, opts.unit):
                continue

            planned_turns: list[PlannedTurn] = []
            for idx, turn in enumerate(raw_turns):
                pause_ms = turn["pauseMs"]
                if not opts.allow_custom_cadence and not (
                    preset.min_pause_ms <= pause_ms <= preset.max_pause_ms
                ):
                    raise ValueError(
                        f"Turn {idx} pauseMs={pause_ms} in '{item_id}' is outside "
                        f"{preset.name.upper()} cadence ({preset.min_pause_ms}..{preset.max_pause_ms} ms)."
                    )
                voice, rate_pct, rate_str, pitch = resolve_turn_voice(
                    turn["speaker"],
                    base_rate,
                    turn["rate"],
                    preset,
                    opts.allow_custom_cadence,
                )
                planned_turns.append(
                    PlannedTurn(
                        speaker=turn["speaker"],
                        text=turn["text"],
                        voice=voice,
                        rate_pct=rate_pct,
                        rate_str=rate_str,
                        pitch=pitch,
                        pause_ms=pause_ms,
                    )
                )

            out_file = out_dir / f"{item_id}.mp3"
            if out_file.exists():
                action: Literal["generate", "overwrite", "skip"] = "overwrite" if opts.force else "skip"
            else:
                action = "generate"

            jobs.append(
                PlannedJob(
                    section=section,
                    item_id=item_id,
                    unit=item_unit,
                    output_path=out_file,
                    action=action,
                    turns=tuple(planned_turns),
                )
            )

    return SynthesisPlan(
        preset=preset,
        base_rate_pct=base_rate,
        default_pause_ms=default_pause_ms,
        allow_custom_cadence=opts.allow_custom_cadence,
        force=opts.force,
        jobs=tuple(jobs),
    )


def _display_path(file_path: Path, root: Path = ROOT) -> str:
    try:
        return file_path.relative_to(root).as_posix()
    except ValueError:
        return file_path.as_posix()


def format_dry_run(plan: SynthesisPlan, root: Path = ROOT) -> str:
    lines = [
        f"[generate-audio:{plan.preset.name}] dry-run: {len(plan.jobs)} item(s) matched "
        f"(base_rate={format_rate(plan.base_rate_pct)}, default_pause={plan.default_pause_ms}ms, force={plan.force})"
    ]
    for job in plan.jobs:
        turn_summary = ", ".join(
            f"{t.speaker}({t.rate_str},{t.pause_ms}ms)" for t in job.turns
        )
        lines.append(
            f"  [{job.section}] {_display_path(job.output_path, root)} [{job.action}] — "
            f"{len(job.turns)} turn(s): {turn_summary}"
        )
    return "\n".join(lines)


async def execute_plan(plan: SynthesisPlan, synthesizer: AudioSynthesizer) -> ExecutionReport:
    generated: list[Path] = []
    skipped: list[Path] = []
    for job in plan.jobs:
        if job.action == "skip":
            print(
                f"[skip] {_display_path(job.output_path)} (already exists; pass --force to regenerate)"
            )
            skipped.append(job.output_path)
            continue
        await synthesizer.synthesize_job(job)
        print(f"[generated:{job.section}] {_display_path(job.output_path)}")
        generated.append(job.output_path)
    return ExecutionReport(generated=tuple(generated), skipped=tuple(skipped))


def _default_ffmpeg_runner(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


class EdgeTtsFfmpegAdapter:
    def __init__(
        self,
        edge_tts_mod: Any,
        *,
        max_attempts: int = 3,
        retry_base_delay_s: float = 0.5,
        ffmpeg_runner: Callable[[list[str]], None] = _default_ffmpeg_runner,
        sleep_fn: Callable[[float], Awaitable[None]] = asyncio.sleep,
    ) -> None:
        self._edge_tts = edge_tts_mod
        self._max_attempts = max(1, max_attempts)
        self._retry_base_delay_s = retry_base_delay_s
        self._ffmpeg_runner = ffmpeg_runner
        self._sleep = sleep_fn

    def _make_silence(self, duration_ms: int, out_mp3: Path) -> None:
        sec = f"{duration_ms / 1000:.3f}"
        self._ffmpeg_runner(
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
            ]
        )

    async def _synth_turn_with_retry(self, turn: PlannedTurn, out_mp3: Path) -> None:
        last_error: Exception | None = None
        for attempt in range(1, self._max_attempts + 1):
            try:
                comm = self._edge_tts.Communicate(
                    text=turn.text,
                    voice=turn.voice,
                    rate=turn.rate_str,
                    pitch=turn.pitch,
                )
                await comm.save(str(out_mp3))
                return
            except Exception as err:  # pragma: no cover - verified via injected fake
                last_error = err
                if attempt < self._max_attempts:
                    await self._sleep(self._retry_base_delay_s * (2 ** (attempt - 1)))
        assert last_error is not None
        raise last_error

    async def synthesize_job(self, job: PlannedJob) -> None:
        job.output_path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            parts: list[Path] = []
            for idx, turn in enumerate(job.turns):
                part = tmp_path / f"turn_{idx}.mp3"
                await self._synth_turn_with_retry(turn, part)
                parts.append(part)
                if turn.pause_ms > 0:
                    sil = tmp_path / f"sil_{idx}.mp3"
                    self._make_silence(turn.pause_ms, sil)
                    parts.append(sil)

            concat_list = tmp_path / "list.txt"
            concat_list.write_text(
                "\n".join(f"file '{p.as_posix()}'" for p in parts),
                encoding="utf-8",
            )
            tmp_out = tmp_path / "output.mp3"
            self._ffmpeg_runner(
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
                    str(tmp_out),
                ]
            )
            shutil.move(str(tmp_out), str(job.output_path))


@dataclass
class FakeAudioAdapter:
    synthesized_jobs: list[PlannedJob] = field(default_factory=list)
    write_placeholder: bool = False

    async def synthesize_job(self, job: PlannedJob) -> None:
        self.synthesized_jobs.append(job)
        if self.write_placeholder:
            job.output_path.parent.mkdir(parents=True, exist_ok=True)
            job.output_path.write_bytes(b"ID3-FAKE-AUDIO")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Generate JLPT multi-voice choukai & dialogue MP3 files via edge-tts + ffmpeg."
    )
    parser.add_argument(
        "--preset",
        choices=tuple(PRESETS.keys()),
        default="n4",
        help="Cadence and output-directory preset (default: n4).",
    )
    parser.add_argument(
        "--manifest",
        type=Path,
        required=True,
        help="Path to audio manifest JSON (required).",
    )
    parser.add_argument(
        "--unit",
        type=str,
        default=None,
        help="Optional unit ID or ID substring filter (e.g. u01 or n4-s1-u01-potential-form).",
    )
    parser.add_argument(
        "--rate",
        type=int,
        default=None,
        help="Base edge-tts rate in percent (defaults to preset cadence default).",
    )
    parser.add_argument(
        "--pause-ms",
        type=int,
        default=None,
        help="Default inter-speaker pause in ms (defaults to preset cadence default).",
    )
    parser.add_argument(
        "--allow-custom-cadence",
        action="store_true",
        help="Allow --rate, per-turn rate overrides, or pauseMs outside preset cadence bounds.",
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
    return parser


async def async_main(args: argparse.Namespace) -> int:
    preset = PRESETS[args.preset]
    manifest_path = args.manifest if args.manifest.is_absolute() else ROOT / args.manifest
    if not manifest_path.exists():
        print(f"Error: manifest not found at {manifest_path}", file=sys.stderr)
        return 1

    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    options = PlanOptions(
        unit=args.unit,
        rate=args.rate,
        pause_ms=args.pause_ms,
        allow_custom_cadence=args.allow_custom_cadence,
        force=args.force,
    )
    try:
        plan = build_synthesis_plan(data, preset, options)
    except ValueError as err:
        print(f"Error: {err}", file=sys.stderr)
        return 2

    if args.dry_run:
        print(format_dry_run(plan))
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
            "  python3 -m venv ~/.venvs/tts && ~/.venvs/tts/bin/pip install edge-tts\n"
            "Then run this script with ~/.venvs/tts/bin/python3.",
            file=sys.stderr,
        )
        return 1

    report = await execute_plan(plan, EdgeTtsFfmpegAdapter(edge_tts))
    print(
        f"[generate-audio:{preset.name}] Done: "
        f"{len(report.generated)} generated, {len(report.skipped)} skipped."
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    return asyncio.run(async_main(args))


if __name__ == "__main__":
    raise SystemExit(main())
