"""Command-line entry point for the GenAI Vietnam analysis pipeline."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from genai_vn.pipeline import run_pipeline  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Clean and summarize the Vietnam GenAI dataset.")
    parser.add_argument("--no-figures", action="store_true", help="Skip matplotlib chart generation.")
    args = parser.parse_args()
    result = run_pipeline(ROOT, figures=not args.no_figures)
    print(f"Clean data: {result['clean_path']}")
    print(result["quality_report"].to_string(index=False))
    for figure in result["figures"]:
        print(f"Figure: {figure}")


if __name__ == "__main__":
    main()
