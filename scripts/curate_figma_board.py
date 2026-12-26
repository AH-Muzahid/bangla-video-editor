#!/usr/bin/env python3
"""
Curate a clean, Figma-board-style Reference Library from downloaded videos:
1. Auto-detects & crops out static outer wrappers ("Entire video edited with Claude", etc.)
   using temporal pixel variance across sampled frames.
2. Filters out black/blank/blurry transition frames.
3. Deduplicates near-identical frames so only distinct, crisp design frames remain.
4. Generates styles/references/ref_XXX.png + styles/references/board.json.
"""
import json
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
VIDEOS_DIR = ROOT / "assets" / "ref_videos"
REFS_DIR = ROOT / "styles" / "references"


def detect_inner_crop(frame_paths):
    """Find the largest active video rectangle (ignoring static outer wrapper & small Before box)."""
    imgs = [np.asarray(Image.open(p).convert("RGB"), dtype=np.float32) for p in frame_paths]
    if len(imgs) < 3:
        h, w, _ = imgs[0].shape
        return (0, 0, w, h)

    stack = np.stack(imgs, axis=0)
    std_map = stack.std(axis=0).mean(axis=2)  # (H, W)
    h, w = std_map.shape

    # Active pixels where video actually changes over time
    active = std_map > 8.0
    if active.mean() > 0.72:
        # Full-screen video (no wrapper)
        return (0, 0, w, h)

    # Check if there's a small Before box on left (x < 0.35*w) and large After box on right
    col_energy = active.mean(axis=0)
    row_energy = active.mean(axis=1)

    # Find vertical bounds where energy > 8%
    ys = np.where(row_energy > 0.08)[0]
    if len(ys) < 20:
        return (0, 0, w, h)
    y1, y2 = int(ys[0]), int(ys[-1])

    # If left side has a small Before box + gap before After box, find the main After block
    # Look for a low-energy gap between x=0.20*w and x=0.45*w
    mid_cols = col_energy[int(w * 0.22):int(w * 0.45)]
    if len(mid_cols) > 0 and mid_cols.min() < 0.05:
        gap_x = int(w * 0.22) + int(np.argmin(mid_cols))
        right_xs = np.where(col_energy[gap_x:] > 0.08)[0]
        if len(right_xs) > 20:
            x1 = gap_x + int(right_xs[0])
            x2 = gap_x + int(right_xs[-1])
            # Recompute y bounds strictly inside [x1:x2]
            sub_row = active[:, x1:x2].mean(axis=1)
            sub_ys = np.where(sub_row > 0.10)[0]
            if len(sub_ys) > 20:
                y1, y2 = int(sub_ys[0]), int(sub_ys[-1])
            return (x1 + 4, y1 + 4, max(x1 + 20, x2 - 4), max(y1 + 20, y2 - 4))

    # Otherwise check top vs bottom (e.g. Opus 5.6 top box + Raw bottom box)
    mid_rows = row_energy[int(h * 0.45):int(h * 0.65)]
    if len(mid_rows) > 0 and mid_rows.min() < 0.06:
        gap_y = int(h * 0.45) + int(np.argmin(mid_rows))
        top_ys = np.where(row_energy[:gap_y] > 0.10)[0]
        if len(top_ys) > 20:
            ty1, ty2 = int(top_ys[0]), int(top_ys[-1])
            sub_col = active[ty1:ty2, :].mean(axis=0)
            sub_xs = np.where(sub_col > 0.10)[0]
            if len(sub_xs) > 20:
                return (int(sub_xs[0]) + 4, ty1 + 4, int(sub_xs[-1]) - 4, ty2 - 4)

    xs = np.where(col_energy > 0.08)[0]
    x1, x2 = (int(xs[0]), int(xs[-1])) if len(xs) > 20 else (0, w)
    return (x1, y1, x2, y2)


def is_clean_design_frame(img: Image.Image) -> bool:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    mean_val = arr.mean()
    std_val = arr.std()
    # Reject near-black, pure-white flash, or flat blank frames
    if mean_val < 22 or mean_val > 248 or std_val < 20:
        return False
    return True


def frame_signature(img: Image.Image) -> np.ndarray:
    small = img.convert("L").resize((24, 24), Image.Resampling.BILINEAR)
    return np.asarray(small, dtype=np.float32)


def main():
    REFS_DIR.mkdir(parents=True, exist_ok=True)
    # Clean out old uncropped/messy frames
    for old in REFS_DIR.glob("*.png"):
        old.unlink()

    videos = sorted(
        [p for p in VIDEOS_DIR.glob("*.mp4") if p.stem not in ("reel_15", "reel_16")]
    )
    saved = []
    signatures = []
    idx = 1

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for vid in videos:
            v_dir = tmp_dir / vid.stem
            v_dir.mkdir(parents=True, exist_ok=True)
            subprocess.run([
                "ffmpeg", "-y", "-i", str(vid),
                "-vf", "fps=1.5",
                str(v_dir / "f_%03d.png")
            ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

            frames = sorted(v_dir.glob("f_*.png"))
            if not frames:
                continue

            crop_box = detect_inner_crop(frames[:16])
            kept_for_vid = 0
            for fp in frames:
                im = Image.open(fp).convert("RGB").crop(crop_box)
                if not is_clean_design_frame(im):
                    continue
                sig = frame_signature(im)
                if any(np.mean(np.abs(sig - prev)) < 11.0 for prev in signatures[-25:]):
                    continue

                # Resize cleanly keeping aspect ratio (max width 480)
                w, h = im.size
                if w > 480:
                    im = im.resize((480, int(h * 480 / w)), Image.Resampling.LANCZOS)

                out_name = f"ref_{idx:03d}.png"
                im.save(REFS_DIR / out_name, optimize=True)
                signatures.append(sig)
                saved.append({
                    "id": f"ref_{idx:03d}",
                    "file": out_name,
                    "source": vid.stem,
                    "width": im.size[0],
                    "height": im.size[1],
                })
                idx += 1
                kept_for_vid += 1
                if kept_for_vid >= 5:
                    break
            print(f"{vid.stem}: crop={crop_box} -> kept {kept_for_vid} clean frames")

    (REFS_DIR / "board.json").write_text(json.dumps(saved, indent=2), encoding="utf-8")
    print(f"\nTotal clean cropped reference frames: {len(saved)}")


if __name__ == "__main__":
    main()
