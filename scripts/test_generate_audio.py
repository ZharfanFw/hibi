from __future__ import annotations

import asyncio
import importlib.util
import io
import tempfile
import unittest
from contextlib import redirect_stderr
from dataclasses import replace
from pathlib import Path
from typing import Any

SCRIPTS_DIR = Path(__file__).resolve().parent


def _load_module(name: str, filename: str) -> Any:
    path = SCRIPTS_DIR / filename
    spec = importlib.util.spec_from_file_location(name, path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    # Register before exec so Python dataclasses resolve module-level annotations.
    import sys

    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


audio = _load_module("hibi_generate_audio", "generate-audio.py")
n4_shim = _load_module("hibi_generate_n4_s1_audio", "generate-n4-s1-audio.py")


def _temp_preset(base_preset: Any, root: Path) -> Any:
    return replace(
        base_preset,
        choukai_dir=root / f"choukai-{base_preset.name}",
        dialogue_dir=root / f"dialogues-{base_preset.name}",
    )


class GenerateAudioTests(unittest.TestCase):
    def test_clamp_rate_and_n4_shim_reexport(self) -> None:
        self.assertEqual(audio.clamp_rate(-8, False), -5)
        self.assertEqual(audio.clamp_rate(2, False), 0)
        self.assertEqual(audio.clamp_rate(-3, False), -3)
        self.assertEqual(audio.clamp_rate(-8, True), -8)

        self.assertEqual(n4_shim.clamp_rate(-8, False), -5)
        self.assertEqual(n4_shim.clamp_rate(2, False), 0)
        self.assertEqual(n4_shim.clamp_rate(-3, False), -3)
        self.assertEqual(n4_shim.clamp_rate(-8, True), -8)
        self.assertEqual(n4_shim.clamp_rate_override("-9%", False), -5)
        self.assertEqual(n4_shim.clamp_rate_override("-9%", True), -9)

    def test_story_cast_voice_lookup_and_rate_clamping_for_n4_and_n5(self) -> None:
        manifest = {
            "choukai": {
                "item-cast": {
                    "unit": "n4-s1-u01-potential-form",
                    "turns": [
                        {"speaker": "raka", "text": "こんにちは。", "pauseMs": 320},
                        {"speaker": "haruka", "text": "やっほー。", "pauseMs": 320, "rate": "+4%"},
                        {"speaker": "miki", "text": "いらっしゃい。", "pauseMs": 320, "rate": -9},
                        {"speaker": "kenji", "text": "お疲れさま。", "pauseMs": 320},
                        {"speaker": "siti", "text": "よろしく。", "pauseMs": 320},
                    ],
                }
            }
        }
        with tempfile.TemporaryDirectory() as tmp:
            preset_n4 = _temp_preset(audio.PRESETS["n4"], Path(tmp))
            plan = audio.build_synthesis_plan(manifest, preset_n4)
            turns = plan.jobs[0].turns
            self.assertEqual([t.voice for t in turns], [
                "ja-JP-KeitaNeural",
                "ja-JP-NanamiNeural",
                "ja-JP-NanamiNeural",
                "ja-JP-KeitaNeural",
                "ja-JP-NanamiNeural",
            ])
            self.assertEqual([t.rate_str for t in turns], ["-3%", "0%", "-5%", "-4%", "-3%"])

            custom_plan = audio.build_synthesis_plan(
                manifest,
                preset_n4,
                audio.PlanOptions(allow_custom_cadence=True),
            )
            self.assertEqual([t.rate_str for t in custom_plan.jobs[0].turns], ["-3%", "+4%", "-9%", "-4%", "-3%"])

            n5_manifest = {
                "dialogues": {
                    "n5-item": [
                        ["haruka", "あした。", 400],
                        ["kenji", "はい。", 450],
                    ]
                }
            }
            preset_n5 = _temp_preset(audio.PRESETS["n5"], Path(tmp))
            n5_plan = audio.build_synthesis_plan(n5_manifest, preset_n5)
            self.assertEqual([t.rate_str for t in n5_plan.jobs[0].turns], ["-5%", "-8%"])
            self.assertEqual(n5_plan.jobs[0].output_path.parent, preset_n5.dialogue_dir)

    def test_dry_run_matches_clamped_per_turn_rate_overrides(self) -> None:
        manifest = {
            "choukai": {
                "choukai-n4-s1-u01-override": {
                    "unit": "n4-s1-u01-potential-form",
                    "turns": [
                        {"speaker": "miki", "text": "速く話します。", "pauseMs": 300, "rate": "+5%"},
                        {"speaker": "raka", "text": "ゆっくり話します。", "pauseMs": 320, "rate": "-12%"},
                        {"speaker": "kenji", "text": "数字の指定です。", "pauseMs": 300, "rate": -8},
                    ],
                }
            }
        }
        with tempfile.TemporaryDirectory() as tmp:
            preset = _temp_preset(audio.PRESETS["n4"], Path(tmp))
            plan = audio.build_synthesis_plan(manifest, preset)
            output = audio.format_dry_run(plan, root=Path(tmp))
            self.assertIn("miki(0%,300ms)", output)
            self.assertIn("raka(-5%,320ms)", output)
            self.assertIn("kenji(-5%,300ms)", output)

            adapter = audio.FakeAudioAdapter()
            asyncio.run(audio.execute_plan(plan, adapter))
            self.assertEqual([t.rate_str for t in adapter.synthesized_jobs[0].turns], ["0%", "-5%", "-5%"])

    def test_pause_and_rate_bounds_enforced_unless_custom(self) -> None:
        manifest = {
            "choukai": {
                "bad-pause": {
                    "unit": "n4-s1-u01-potential-form",
                    "turns": [{"speaker": "raka", "text": "テスト。", "pauseMs": 100}],
                }
            }
        }
        with tempfile.TemporaryDirectory() as tmp:
            preset = _temp_preset(audio.PRESETS["n4"], Path(tmp))
            with self.assertRaises(ValueError):
                audio.build_synthesis_plan(manifest, preset)
            with self.assertRaises(ValueError):
                audio.build_synthesis_plan(manifest, preset, audio.PlanOptions(rate=-9))
            with self.assertRaises(ValueError):
                audio.build_synthesis_plan(manifest, preset, audio.PlanOptions(pause_ms=600))

            allowed = audio.build_synthesis_plan(
                {
                    "choukai": {
                        "custom-pause": {
                            "unit": "n4-s1-u01-potential-form",
                            "turns": [
                                {"speaker": "raka", "text": "テスト。", "pauseMs": 100},
                                {"speaker": "miki", "text": "デフォルト。"},
                            ],
                        }
                    }
                },
                preset,
                audio.PlanOptions(rate=-9, pause_ms=600, allow_custom_cadence=True),
            )
            self.assertEqual(allowed.default_pause_ms, 600)
            self.assertEqual(allowed.jobs[0].turns[0].rate_str, "-9%")
            self.assertEqual(allowed.jobs[0].turns[0].pause_ms, 100)
            self.assertEqual(allowed.jobs[0].turns[1].pause_ms, 600)

    def test_unit_filtering_and_skip_vs_force(self) -> None:
        manifest = {
            "choukai": {
                "choukai-n4-s1-u01-a": {
                    "unit": "n4-s1-u01-potential-form",
                    "turns": [{"speaker": "raka", "text": "一。", "pauseMs": 300}],
                },
                "choukai-n4-s1-u02-b": {
                    "unit": "n4-s1-u02-transitive-intransitive",
                    "turns": [{"speaker": "miki", "text": "二。", "pauseMs": 300}],
                },
            }
        }
        with tempfile.TemporaryDirectory() as tmp:
            preset = _temp_preset(audio.PRESETS["n4"], Path(tmp))
            preset.choukai_dir.mkdir(parents=True)
            existing = preset.choukai_dir / "choukai-n4-s1-u01-a.mp3"
            existing.write_bytes(b"existing")

            filtered = audio.build_synthesis_plan(manifest, preset, audio.PlanOptions(unit="u01"))
            self.assertEqual(len(filtered.jobs), 1)
            self.assertEqual(filtered.jobs[0].action, "skip")
            adapter = audio.FakeAudioAdapter()
            report = asyncio.run(audio.execute_plan(filtered, adapter))
            self.assertEqual(report.generated, ())
            self.assertEqual(report.skipped, (existing,))
            self.assertEqual(adapter.synthesized_jobs, [])

            forced = audio.build_synthesis_plan(
                manifest,
                preset,
                audio.PlanOptions(unit="u01", force=True),
            )
            self.assertEqual(forced.jobs[0].action, "overwrite")
            report_forced = asyncio.run(audio.execute_plan(forced, adapter))
            self.assertEqual(report_forced.generated, (existing,))
            self.assertEqual(report_forced.skipped, ())
            self.assertEqual(len(adapter.synthesized_jobs), 1)

    def test_edge_adapter_retries_three_times(self) -> None:
        attempts = 0
        sleeps: list[float] = []
        ffmpeg_calls: list[list[str]] = []

        class FlakyComm:
            def __init__(self, **kwargs: Any) -> None:
                self.kwargs = kwargs

            async def save(self, out_path: str) -> None:
                nonlocal attempts
                attempts += 1
                if attempts < 3:
                    raise RuntimeError("transient network error")
                Path(out_path).write_bytes(b"mp3")

        class FlakyEdgeTts:
            Communicate = FlakyComm

        async def fake_sleep(delay: float) -> None:
            sleeps.append(delay)

        with tempfile.TemporaryDirectory() as tmp:
            preset = _temp_preset(audio.PRESETS["n4"], Path(tmp))
            manifest = {
                "choukai": {
                    "retry-item": {
                        "unit": "n4-s1-u01-potential-form",
                        "turns": [{"speaker": "raka", "text": "テスト。", "pauseMs": 300}],
                    }
                }
            }
            plan = audio.build_synthesis_plan(manifest, preset)

            def fake_ffmpeg(cmd: list[str]) -> None:
                ffmpeg_calls.append(cmd)
                Path(cmd[-1]).write_bytes(b"stitched")

            adapter = audio.EdgeTtsFfmpegAdapter(
                FlakyEdgeTts,
                max_attempts=3,
                retry_base_delay_s=0.1,
                ffmpeg_runner=fake_ffmpeg,
                sleep_fn=fake_sleep,
            )
            asyncio.run(audio.execute_plan(plan, adapter))
            self.assertEqual(attempts, 3)
            self.assertEqual(sleeps, [0.1, 0.2])
            self.assertEqual(len(ffmpeg_calls), 2)
            self.assertTrue(plan.jobs[0].output_path.exists())

    def test_missing_manifest_is_required_and_fails_cleanly(self) -> None:
        buf = io.StringIO()
        with redirect_stderr(buf):
            with self.assertRaises(SystemExit) as ctx:
                audio.main(["--preset", "n4"])
        self.assertEqual(ctx.exception.code, 2)

        buf2 = io.StringIO()
        with redirect_stderr(buf2):
            code = audio.main(["--preset", "n4", "--manifest", "scripts/data/does-not-exist.json", "--dry-run"])
        self.assertEqual(code, 1)


if __name__ == "__main__":
    unittest.main()
