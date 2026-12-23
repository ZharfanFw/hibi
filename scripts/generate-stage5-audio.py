#!/usr/bin/env python3
"""
Generate multi-voice Japanese Stage 5 choukai & polite/casual dialogue MP3 files
using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-stage5-audio.py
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
    "choukai-n5-s5-u01-plain-chat": [
        ("haruka", "ラカ、きょうの テスト、どうだった？", 380),
        ("raka", "ちょっと むずかしかった けど、ぜんぶ 書けた よ。", 380),
        ("haruka", "よかった！ これから カフェに 行かない？", 380),
        ("raka", "いいね。でも、きょうは ちょっと 眠い から、早く 帰る よ。", 480),
    ],
    "choukai-n5-s5-u02-schedule-order": [
        ("siti", "ラカさん、あした としょかんへ いく まえに、いっしょに ひるごはんを たべませんか。", 380),
        ("raka", "はい。たべてから、ノートを かいに いきます。", 380),
        ("siti", "いいですね。その あとで、おんがくを ききながら べんきょうしましょう。", 480),
    ],
    "choukai-n5-s5-u03-opinions": [
        ("kenji", "ラカさんは きょうとに いった ことが ありますか。", 380),
        ("raka", "はい、いちど だけ あります。しゃしんを とったり、おてらを みたり しました。", 380),
        ("kenji", "どう おもいましたか。", 320),
        ("raka", "とても しずかで きれいだと おもいました。", 480),
    ],
    "choukai-n5-s5-u04-advice-plans": [
        ("miki", "なつやすみは どこかへ いく つもりですか。", 380),
        ("raka", "はい、おおさかへ いって みる つもりです。", 380),
        ("miki", "いいですね。でも、しんかんせんは はやく よやくしなければ なりませんよ。", 380),
        ("raka", "わかりました。あした よやくした ほうが いいですね。", 480),
    ],
    "choukai-n5-s5-r01-review-check": [
        ("kenji", "ラカさん、どうして きょう はやく かえる んですか。", 380),
        ("raka", "あした かんじの テストが ある んです。かえってから、すぐ べんきょうしなければ なりません。", 380),
        ("kenji", "わかりました。でも、むりを しないで、はやく ねた ほうが いいですよ。", 480),
    ],
}

DIALOGUE_SCRIPTS: dict[str, list[tuple[str, str, int]]] = {
    "n5-s5-u01-polite": [
        ("raka", "ケンジさん、あした 映画を 見に行きませんか。", 380),
        ("kenji", "すみません、あしたは 仕事が 忙しいです。でも、日曜日は どうですか。", 420),
    ],
    "n5-s5-u01-casual": [
        ("raka", "ハルカ、あした 映画を 見に行かない？", 360),
        ("haruka", "ごめん、あしたは バイトが あるんだ。でも、日曜日なら いいよ。", 420),
    ],
    "n5-s5-u02-polite": [
        ("kenji", "会議の 前に、この 資料を 読んでおいて ください。", 380),
        ("raka", "分かりました。読んだ 後で、すぐ メールします。", 420),
    ],
    "n5-s5-u02-casual": [
        ("haruka", "出かける 前に、これ 読んでくれる？", 360),
        ("raka", "オッケー。読んだ 後で、すぐ 連絡するね。", 420),
    ],
    "n5-s5-u03-polite": [
        ("kenji", "日本の 生活は どうだと 思いますか。", 380),
        ("raka", "毎日 楽しいですが、漢字が むずかしい んです。", 420),
    ],
    "n5-s5-u03-casual": [
        ("haruka", "日本の 生活、どう 思う？", 360),
        ("raka", "毎日 楽しいけど、漢字が むずかしいんだよね。", 420),
    ],
    "n5-s5-u04-polite": [
        ("kenji", "あした 提出しなければ なりませんから、早めに 準備した ほうが いいですよ。", 380),
        ("raka", "ありがとうございます。きょう 中に やってみます。", 420),
    ],
    "n5-s5-u04-casual": [
        ("haruka", "あした 出さなきゃ ならないから、早めに 準備した ほうが いいよ。", 360),
        ("raka", "ありがとう！ きょう 中に やってみるね。", 420),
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
