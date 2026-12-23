#!/usr/bin/env python3
"""
Generate multi-voice Japanese Stage 4B choukai MP3 files using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-stage4b-audio.py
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
    "choukai-n5-s4-u04-permission-rules": [
        ("raka", "すみません、この じしょを かりても いいですか。", 380),
        ("miki", "はい、いいですよ。でも、かえすのを わすれないで ください。", 400),
        ("raka", "わかりました。ここで しゃしんを とっても いいですか。", 380),
        ("miki", "すみません、としょかんで しゃしんを とっては いけません。", 500),
    ],
    "choukai-n5-s4-u05-family-health-giving": [
        ("siti", "ラカさん、だいじょうぶですか。かおが つかれて いますよ。", 400),
        ("raka", "きのうから あたまが いたくて、すこし ねつが あります。", 380),
        ("siti", "そうですか。びょういんへ いきましたか。", 380),
        ("raka", "はい。いしゃに くすりを もらいました。そして、ははが はなを くれました。", 500),
    ],
    "choukai-n5-s4-r01-review-check": [
        ("kenji", "ラカさん、あの しんごうを みぎへ まがって、びょういんの いりぐちから はいって ください。", 420),
        ("raka", "わかりました。なかで でんわを つかっても いいですか。", 380),
        ("kenji", "なかでは つかわないで ください。でてから、おにいさんに でんわを して ください。", 500),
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
