#!/usr/bin/env python3
"""
Generate multi-voice Japanese Stage 1 choukai MP3 files using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-stage1-audio.py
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
    "choukai-n5-s1-u01-self-intro": [
        ("raka", "はじめまして。わたしは ラカです。りゅうがくせいです。", 400),
        ("kenji", "ケンジです。シティさんも がくせいですか。", 380),
        ("siti", "はい、わたしも がくせいです。", 500),
    ],
    "choukai-n5-s1-u02-whose-wallet": [
        ("haruka", "すみません、この さいふは ラカさんのですか。", 400),
        ("raka", "いいえ、それは ケンジさんのです。わたしのは あれです。", 500),
    ],
    "choukai-n5-s1-u03-prices": [
        ("raka", "すみません、この パンは いくらですか。", 350),
        ("miki", "ひゃくごじゅうえんです。", 350),
        ("raka", "じゃあ、ふたつ ください。", 350),
        ("miki", "はい、ぜんぶで さんびゃくえんです。", 500),
    ],
    "choukai-n5-s1-u04-meeting-time": [
        ("siti", "ケンジさん、あしたの クラスは なんじからですか。", 400),
        ("kenji", "ごぜん くじから じゅうにじまでです。", 500),
    ],
    "choukai-n5-s1-r01-identity-check": [
        ("raka", "すみません、きょうは なんじまでですか。", 350),
        ("miki", "ごご よじはんまでです。", 380),
        ("siti", "わたしも よじごろ いきます。", 500),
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
