#!/usr/bin/env python3
"""
Generate multi-voice Japanese Stage 3 choukai MP3 files using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-stage3-audio.py
"""

import asyncio
import subprocess
import tempfile
from pathlib import Path
import edge_tts

OUTPUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio" / "choukai-n5"

VOICES = {
    "siti": ("ja-JP-NanamiNeural", "-6%", "+2Hz"),
    "haruka": ("ja-JP-NanamiNeural", "-4%", "+10Hz"),
    "miki": ("ja-JP-NanamiNeural", "-8%", "-2Hz"),
    "raka": ("ja-JP-KeitaNeural", "-6%", "+0Hz"),
    "kenji": ("ja-JP-KeitaNeural", "-8%", "-8Hz"),
}

SCRIPTS: dict[str, list[tuple[str, str, int]]] = {
    "choukai-n5-s3-u01-cafe-taste": [
        ("siti", "あたらしい きっさてんは どう でしたか。", 380),
        ("raka", "あまり ひろくない ですが、とても きれい でした。", 380),
        ("siti", "ケーキは おいしい ですか。", 380),
        ("raka", "はい、すこし あまい ですが おいしい です。", 500),
    ],
    "choukai-n5-s3-u02-weekend-weather": [
        ("haruka", "ラカさん、きのう こうえんへ いきましたか。", 380),
        ("raka", "いいえ、あめが ふって さむかった から、いえで えいがを みました。", 500),
    ],
    "choukai-n5-s3-u03-order-counters": [
        ("kenji", "すみません、とりにくの カレーを ふたつ ください。", 380),
        ("siti", "それと、つめたい おちゃを にはい おねがいします。", 500),
    ],
    "choukai-n5-s3-u04-haruka-plan": [
        ("haruka", "どようび、いっしょに かいものに いきませんか。", 380),
        ("raka", "いいですね。その あと、すしを たべましょう。", 500),
    ],
    "choukai-n5-s3-r01-review-check": [
        ("miki", "なつより あきの ほうが すずしい ですね。", 380),
        ("kenji", "はい、わたしは あきが いちばん すきです。", 500),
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


async def generate_one(item_id: str, turns: list[tuple[str, str, int]]) -> None:
    out_file = OUTPUT_DIR / f"{item_id}.mp3"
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
    print(f"generated {out_file.relative_to(OUTPUT_DIR.parent.parent.parent)}")


async def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for item_id, turns in SCRIPTS.items():
        await generate_one(item_id, turns)


if __name__ == "__main__":
    asyncio.run(main())
