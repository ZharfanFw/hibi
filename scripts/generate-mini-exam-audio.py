#!/usr/bin/env python3
"""
Generate multi-voice Japanese JLPT N5 Mini Exam listening MP3 files
using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-mini-exam-audio.py
"""

import asyncio
import subprocess
import tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "jlpt-n5-mini"

VOICES = {
    "siti": ("ja-JP-NanamiNeural", "-6%", "+2Hz"),
    "haruka": ("ja-JP-NanamiNeural", "-4%", "+10Hz"),
    "miki": ("ja-JP-NanamiNeural", "-8%", "-2Hz"),
    "raka": ("ja-JP-KeitaNeural", "-6%", "+0Hz"),
    "kenji": ("ja-JP-KeitaNeural", "-8%", "-8Hz"),
}

SCRIPTS: dict[str, list[tuple[str, str, int]]] = {
    "exam-jlpt-n5-mini-q11": [
        ("haruka", "ラカ、あしたの あさ、なにを しますか。", 380),
        ("raka", "がっこうに いきます。にほんごの べんきょうが あります。", 480),
    ],
    "exam-jlpt-n5-mini-q12": [
        ("siti", "ラカさん、にちようび、どこで あいましょうか。", 380),
        ("raka", "えきの まえで あいましょう。", 480),
    ],
    "exam-jlpt-n5-mini-q39": [
        ("kenji", "いらっしゃいませ。おのみものは なにに しますか。", 360),
        ("miki", "コーヒーを ください。あ、やっぱり あたたかい おちゃを ひとつ ください。", 480),
    ],
    "exam-jlpt-n5-mini-q40": [
        ("haruka", "ラカ、きょうの としょかん、ごご にじ で いい？", 360),
        ("raka", "ごめん、でんしゃが おそく なるから、にじはん に しよう。", 380),
        ("haruka", "わかった。じゃあ、にじはん に まって るね。", 480),
    ],
    "exam-jlpt-n5-mini-q41": [
        ("siti", "ケンジさん、あめが ふって いますよ。かさ は ありますか。", 360),
        ("kenji", "はい、あります。じてんしゃは あぶないですから、きょうは バスで いきます。", 480),
    ],
}


async def synth_turn(voice_key: str, text: str, out_mp3: Path) -> None:
    voice, rate, pitch = VOICES[voice_key]
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await comm.save(str(out_mp3))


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


def probe_duration_sec(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def generate_one(item_id: str, turns: list[tuple[str, str, int]]) -> None:
    out_file = OUT_DIR / f"{item_id}.mp3"
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        parts: list[Path] = []
        for idx, (speaker, text, pause_ms) in enumerate(turns):
            part = tmp_path / f"turn_{idx}.mp3"
            await synth_turn(speaker, text, part)
            parts.append(part)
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
    dur = probe_duration_sec(out_file)
    print(f"generated {out_file.relative_to(ROOT)} ({dur:.1f}s)")


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for item_id, turns in SCRIPTS.items():
        await generate_one(item_id, turns)


if __name__ == "__main__":
    asyncio.run(main())
