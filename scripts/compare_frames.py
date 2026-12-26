#!/usr/bin/env python3
"""
Generate side-by-side Before vs After comparison frames using FFmpeg
for visual verification during the revision loop.
Usage: python3 scripts/compare_frames.py renders/v1_draft.mp4 renders/v2_draft.mp4 3.5 7.0
"""
import sys
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "feedback" / "frames"


def main():
    if len(sys.argv) < 4:
        print("Usage: compare_frames.py <v1.mp4> <v2.mp4> <ts1> [ts2 ...]")
        sys.exit(1)

    v1, v2 = sys.argv[1], sys.argv[2]
    timestamps = sys.argv[3:]
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for idx, ts in enumerate(timestamps, 1):
        out_file = OUT_DIR / f"compare_{idx:02d}_{ts}s.jpg"
        cmd = [
            "ffmpeg", "-y",
            "-ss", ts, "-i", v1,
            "-ss", ts, "-i", v2,
            "-filter_complex", "[0:v]scale=360:-1[a];[1:v]scale=360:-1[b];[a][b]hstack=inputs=2",
            "-frames:v", "1",
            str(out_file),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"Created comparison: {out_file}")


if __name__ == "__main__":
    main()
