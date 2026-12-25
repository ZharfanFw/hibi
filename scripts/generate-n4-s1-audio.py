#!/usr/bin/env python3
"""Compatibility shim forwarding N4 Stage 1 audio generation to scripts/generate-audio.py."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path
from typing import Any

_AUDIO_SCRIPT = Path(__file__).resolve().parent / "generate-audio.py"


def _load_audio_module() -> Any:
    module_name = "hibi_generate_audio_runtime"
    existing = sys.modules.get(module_name)
    if existing is not None:
        return existing
    spec = importlib.util.spec_from_file_location(module_name, _AUDIO_SCRIPT)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Failed to load {_AUDIO_SCRIPT}")
    module = importlib.util.module_from_spec(spec)
    sys.modules[module_name] = module
    spec.loader.exec_module(module)
    return module


_audio = _load_audio_module()
PRESET = _audio.PRESETS["n4"]
SPEAKER_PROFILES = _audio.SPEAKER_PROFILES
format_rate = _audio.format_rate
build_synthesis_plan = _audio.build_synthesis_plan
execute_plan = _audio.execute_plan


def clamp_rate(rate_pct: int, allow_custom: bool) -> int:
    return _audio.clamp_rate(
        rate_pct,
        allow_custom,
        min_rate=PRESET.min_rate_pct,
        max_rate=PRESET.max_rate_pct,
    )


def clamp_rate_override(raw: str | int, allow_custom: bool) -> int:
    parsed = int(raw.strip().rstrip("%")) if isinstance(raw, str) else raw
    return clamp_rate(parsed, allow_custom)


def main(argv: list[str] | None = None) -> None:
    forwarded = ["--preset", "n4", *(sys.argv[1:] if argv is None else argv)]
    raise SystemExit(_audio.main(forwarded))


if __name__ == "__main__":
    main()
