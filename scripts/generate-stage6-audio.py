#!/usr/bin/env python3
"""
Generate multi-voice Japanese Stage 6 choukai & exam-prep dialogue MP3 files
using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-stage6-audio.py
"""

import asyncio
import subprocess
import tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CHOUKAI_DIR = ROOT / "public" / "audio" / "choukai-n5"
DIALOGUE_DIR = ROOT / "public" / "audio" / "dialogues-n5"

VOICES = {
    "siti": ("ja-JP-NanamiNeural", "-6%", "+2Hz"),
    "haruka": ("ja-JP-NanamiNeural", "-4%", "+10Hz"),
    "miki": ("ja-JP-NanamiNeural", "-8%", "-2Hz"),
    "raka": ("ja-JP-KeitaNeural", "-6%", "+0Hz"),
    "kenji": ("ja-JP-KeitaNeural", "-8%", "-8Hz"),
}

CHOUKAI_SCRIPTS: dict[str, list[tuple[str, str, int]]] = {
    "choukai-n5-s6-u01-time-change-trap": [
        ("haruka", "ラカ、あしたの えいが、ごご にじ だったよね？", 380),
        ("raka", "うん。でも、でんしゃが おそく なるから、にじはん に しよう。", 380),
        ("haruka", "わかった。じゃあ、にじ にじゅっぷん ごろ、えきの まえで あおう。チケットは もう かった？", 380),
        ("raka", "まだ。あした、いっしょに かおう。ごめん、にじはん じゃなくて、さんじ は どう？", 380),
        ("haruka", "さんじ でも だいじょうぶ。じゃあ、さんじ じゅっぷん まえに えきで まってるね。", 480),
    ],
    "choukai-n5-s6-u02-price-cancel-trap": [
        ("miki", "すみません、コーヒーを ふたつ と、サンドイッチを ひとつ ください。", 360),
        ("kenji", "はい。コーヒーが さんびゃくえん、サンドイッチが よんひゃくえん です。ぜんぶで せんえん です。", 380),
        ("miki", "あ、やっぱり コーヒーは ひとつ だけに します。", 360),
        ("kenji", "かしこまりました。コーヒー ひとつ と サンドイッチ ひとつ で、ななひゃくえん に なります。", 480),
    ],
    "choukai-n5-s6-r01-capstone-notice": [
        ("siti", "みなさん、しつれいします。あしたの にほんごの テストの おしらせ です。", 380),
        ("raka", "じかんは いつもどおり、ごぜん くじ から ですか。", 360),
        ("siti", "いいえ、くじ から ではなく、くじはん から に なりました。きょうしつも さんまるいち から にまるご に かわります。", 400),
        ("raka", "わかりました。えんぴつ と けしごむ を わすれずに もってきます。", 480),
    ],
}

DIALOGUE_SCRIPTS: dict[str, list[tuple[str, str, int]]] = {
    "n5-s6-u01-polite": [
        ("kenji", "ラカさん、ちょうかいの れんしゅうは どうですか。", 380),
        ("raka", "すこし むずかしいですが、じかんや すうじの かわるところを きくように しています。", 420),
    ],
    "n5-s6-u01-casual": [
        ("haruka", "ラカ、ちょうかいの れんしゅう、どう？", 360),
        ("raka", "ちょっと むずかしいけど、さいごの へんこうを しっかり きくように してるよ。", 420),
    ],
    "n5-s6-u02-polite": [
        ("raka", "ケンジさん、ほし もんだいは どうやって といたら いいですか。", 380),
        ("kenji", "まず どうしと じょしの くみあわせを みつけて、うしろから ならべてみてください。", 420),
    ],
    "n5-s6-u02-casual": [
        ("raka", "ハルカ、ならべかえの もんだい、コツ ある？", 360),
        ("haruka", "まず じょしと どうしの ペアを きめると、すぐ わかるよ。", 420),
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


async def generate_one(out_dir: Path, item_id: str, turns: list[tuple[str, str, int]]) -> None:
    out_file = out_dir / f"{item_id}.mp3"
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
    print(f"generated {out_file.relative_to(ROOT)}")


async def main() -> None:
    CHOUKAI_DIR.mkdir(parents=True, exist_ok=True)
    DIALOGUE_DIR.mkdir(parents=True, exist_ok=True)
    for item_id, turns in CHOUKAI_SCRIPTS.items():
        await generate_one(CHOUKAI_DIR, item_id, turns)
    for item_id, turns in DIALOGUE_SCRIPTS.items():
        await generate_one(DIALOGUE_DIR, item_id, turns)


if __name__ == "__main__":
    asyncio.run(main())
