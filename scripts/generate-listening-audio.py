#!/usr/bin/env python3
"""
Generate multi-voice Japanese JLPT N5 Listening MP3 files using edge-tts + ffmpeg.

Usage:
  /tmp/tts-venv/bin/python3 scripts/generate-listening-audio.py
"""

import asyncio
import os
import subprocess
import tempfile
from pathlib import Path
import edge_tts

OUTPUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio" / "jlpt-n5-full"

# Distinct voice presets built from Microsoft Neural ja-JP voices.
VOICES = {
    "narrator": ("ja-JP-NanamiNeural", "-8%", "+0Hz"),
    "female1": ("ja-JP-NanamiNeural", "-5%", "+4Hz"),
    "female2": ("ja-JP-NanamiNeural", "-8%", "+12Hz"),
    "male1": ("ja-JP-KeitaNeural", "-6%", "+0Hz"),
    "male2": ("ja-JP-KeitaNeural", "-8%", "-10Hz"),
}

# Question ID -> list of (speaker_preset, text, pause_ms_after)
SCRIPTS: dict[str, list[tuple[str, str, int]]] = {
    # Mondai 1 — Task-based comprehension (7 dialogues)
    "n5f-l-m1-01": [
        ("female1", "スーパーで、まず何をかいますか。", 450),
        ("male1", "ぎゅうにゅうは あとで いいです。さきに パンを かいましょう。", 500),
    ],
    "n5f-l-m1-02": [
        ("female1", "あした、なんじに あいますか。", 400),
        ("male1", "じゅうじは はやいですね。じゅうじはんに えきで あいましょう。", 500),
    ],
    "n5f-l-m1-03": [
        ("male1", "せんせい、ノートは どこに おきますか。", 400),
        ("female1", "かばんに いれないで、わたしの つくえの うえに おいて ください。", 500),
    ],
    "n5f-l-m1-04": [
        ("male1", "おのみものは なにに しますか。", 400),
        ("female1", "コーヒーは さむいですから、あたたかい おちゃを ください。", 500),
    ],
    "n5f-l-m1-05": [
        ("female1", "くうこうまで でんしゃで いきますか。", 400),
        ("male1", "いいえ、にもつが おもいですから、バスで いきます。", 500),
    ],
    "n5f-l-m1-06": [
        ("male1", "いちばんの ドアは あいて いませんよ。", 350),
        ("female1", "わかりました。さんばんの ドアから はいってください。", 500),
    ],
    "n5f-l-m1-07": [
        ("female1", "こんしゅうは すいようびに あめが ふります。", 400),
        ("male1", "そうですね。ですから、もくようびに しましょう。", 500),
    ],
    # Mondai 2 — Key-point comprehension (6 dialogues)
    "n5f-l-m2-01": [
        ("male1", "こんやの パーティーに いきますか。", 400),
        ("female1", "すみません。あした しけんが ありますから、うちで べんきょうします。", 500),
    ],
    "n5f-l-m2-02": [
        ("female1", "この ノートは いくらですか。", 350),
        ("male1", "いっさつ にひゃくえんです。", 350),
        ("female1", "じゃあ、にさつ ください。", 500),
    ],
    "n5f-l-m2-03": [
        ("female1", "きせつの なかで、なにが いちばん すきですか。", 400),
        ("male1", "すずしいですから、あきが いちばん すきです。", 500),
    ],
    "n5f-l-m2-04": [
        ("female1", "いえから がっこうまで、どのくらい かかりますか。", 400),
        ("male1", "じてんしゃで じゅうごふん くらいです。", 500),
    ],
    "n5f-l-m2-05": [
        ("male1", "あれ、かぎが ありません。", 350),
        ("female1", "あ、ドアの ちかくに ありましたよ。", 500),
    ],
    "n5f-l-m2-06": [
        ("narrator", "あねの しゅみは なんですか。", 450),
        ("male1", "あねは しゅうまつに よく しゃしんを とります。それが しゅみです。", 500),
    ],
    # Mondai 3 — Verbal expressions (5 questions, 3 options each)
    "n5f-l-m3-01": [
        ("narrator", "これから ごはんを たべます。なんといいますか。", 500),
        ("male1", "いち、いただきます。", 450),
        ("male1", "に、ごちそうさまでした。", 450),
        ("male1", "さん、いってきます。", 500),
    ],
    "n5f-l-m3-02": [
        ("narrator", "えきいんさんに みちを ききたいです。なんといいますか。", 500),
        ("female1", "いち、すみません。", 450),
        ("female1", "に、おやすみなさい。", 450),
        ("female1", "さん、おかえりなさい。", 500),
    ],
    "n5f-l-m3-03": [
        ("narrator", "あさ、かいしゃに きました。なんといいますか。", 500),
        ("male1", "いち、こんばんは。", 450),
        ("male1", "に、おはようございます。", 450),
        ("male1", "さん、ただいま。", 500),
    ],
    "n5f-l-m3-04": [
        ("narrator", "みせで コーヒーを ちゅうもんします。なんといいますか。", 500),
        ("female1", "いち、コーヒーを ひとつ ください。", 450),
        ("female1", "に、コーヒーを たべて ください。", 450),
        ("female1", "さん、コーヒーが あります。", 500),
    ],
    "n5f-l-m3-05": [
        ("narrator", "いえを でるとき、なんといいますか。", 500),
        ("male1", "いち、ただいま。", 450),
        ("male1", "に、いってきます。", 450),
        ("male1", "さん、おかえりなさい。", 500),
    ],
    # Mondai 4 — Quick response (6 single utterances, alternating male/female)
    "n5f-l-m4-01": [
        ("male1", "これは あなたの かさですか。", 500),
    ],
    "n5f-l-m4-02": [
        ("female1", "きのうは ありがとうございました。", 500),
    ],
    "n5f-l-m4-03": [
        ("male1", "ちょっと まどを あけても いいですか。", 500),
    ],
    "n5f-l-m4-04": [
        ("female1", "いっしょに ひるごはんを たべませんか。", 500),
    ],
    "n5f-l-m4-05": [
        ("male2", "おくれて すみませんでした。", 500),
    ],
    "n5f-l-m4-06": [
        ("female2", "すみません、いま なんじですか。", 500),
    ],
}


async def synthesize_turn(text: str, preset: str, out_path: Path) -> None:
    voice, rate, pitch = VOICES[preset]
    last_err: Exception | None = None
    for attempt in range(1, 4):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
            await comm.save(str(out_path))
            return
        except Exception as err:
            last_err = err
            print(f"  [retry {attempt}/3] {preset}: {err}")
            await asyncio.sleep(1.5 * attempt)
    assert last_err is not None
    raise last_err


def create_silence(duration_ms: int, out_path: Path) -> None:
    duration_sec = duration_ms / 1000.0
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{duration_sec:.3f}",
            "-q:a",
            "9",
            "-acodec",
            "libmp3lame",
            str(out_path),
        ],
        check=True,
    )


def concat_mp3s(parts: list[Path], out_path: Path) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as list_file:
        for p in parts:
            list_file.write(f"file '{p}'\n")
        list_path = Path(list_file.name)
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_path),
                "-ar",
                "24000",
                "-ac",
                "1",
                "-b:a",
                "48k",
                str(out_path),
            ],
            check=True,
        )
    finally:
        list_path.unlink(missing_ok=True)


async def generate_question(qid: str, turns: list[tuple[str, str, int]]) -> None:
    out_file = OUTPUT_DIR / f"{qid}.mp3"
    if out_file.exists() and out_file.stat().st_size > 1024:
        size_kb = out_file.stat().st_size / 1024
        print(f"[skip] {out_file.name} ({size_kb:.1f} KB, exists)")
        return
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        parts: list[Path] = []
        for idx, (preset, text, pause_ms) in enumerate(turns):
            turn_mp3 = tmp_dir / f"turn_{idx}.mp3"
            await synthesize_turn(text, preset, turn_mp3)
            parts.append(turn_mp3)
            if pause_ms > 0 and idx < len(turns) - 1:
                sil_mp3 = tmp_dir / f"sil_{idx}.mp3"
                create_silence(pause_ms, sil_mp3)
                parts.append(sil_mp3)
        if len(parts) == 1:
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(parts[0]),
                    "-ar",
                    "24000",
                    "-ac",
                    "1",
                    "-b:a",
                    "48k",
                    str(out_file),
                ],
                check=True,
            )
        else:
            concat_mp3s(parts, out_file)
    size_kb = os.path.getsize(out_file) / 1024
    print(f"[ok] {out_file.name} ({size_kb:.1f} KB, {len(turns)} turn(s))")


async def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for qid, turns in SCRIPTS.items():
        await generate_question(qid, turns)
    print(f"\nGenerated {len(SCRIPTS)} multi-voice MP3 files in {OUTPUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
