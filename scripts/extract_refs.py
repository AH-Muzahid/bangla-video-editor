#!/usr/bin/env python3
"""
Extract unique visual style reference frames from any inspiration/reference video
using FFmpeg scene-change detection. Saves PNGs to styles/references/.
Usage: python3 scripts/extract_refs.py path/to/video.mp4 [--threshold 0.3] [--max-frames 30]
"""
import argparse
import json
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REFS_DIR = ROOT / "styles" / "references"


def main():
    parser = argparse.ArgumentParser(description="Extract reference frames from a video")
    parser.add_argument("video", help="Path to reference video file")
    parser.add_argument("--threshold", type=float, default=0.30, help="Scene change threshold (0.1-0.6)")
    parser.add_argument("--max-frames", type=int, default=30, help="Maximum frames to extract")
    parser.add_argument("--prefix", default="ref", help="Output filename prefix")
    args = parser.parse_args()

    REFS_DIR.mkdir(parents=True, exist_ok=True)
    out_pattern = str(REFS_DIR / f"{args.prefix}_%03d.png")

    cmd = [
        "ffmpeg", "-y", "-i", args.video,
        "-vf", f"select='gt(scene,{args.threshold})',scale=540:-1",
        "-vsync", "vfr",
        "-frames:v", str(args.max_frames),
        out_pattern,
    ]
    print("Running:", " ".join(cmd))
    subprocess.run(cmd, check=True)

    extracted = sorted([p.name for p in REFS_DIR.glob(f"{args.prefix}_*.png")])
    index_path = REFS_DIR / "index.json"
    existing = {}
    if index_path.exists():
        existing = json.loads(index_path.read_text(encoding="utf-8"))
    existing[os.path.basename(args.video)] = extracted
    index_path.write_text(json.dumps(existing, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Extracted {len(extracted)} reference frames into {REFS_DIR}")


if __name__ == "__main__":
    main()
