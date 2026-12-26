#!/usr/bin/env python3
"""
Fetch free SVG icons via Iconify API and optional stock B-roll via Pexels API.
Usage:
  python3 scripts/fetch_assets.py icon "flashlight"
  python3 scripts/fetch_assets.py broll "smartphone night"
"""
import argparse
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "assets" / "icons"
BROLL_DIR = ROOT / "assets" / "broll"


def fetch_icon(query: str, color: str = "#ffffff") -> Path:
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = query.lower().replace(" ", "_")
    search_url = f"https://api.iconify.design/search?query={urllib.parse.quote(query)}&limit=3"
    req = urllib.request.Request(search_url, headers={"User-Agent": "BanglaVideoEditor/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    icons = data.get("icons", [])
    if not icons:
        raise SystemExit(f"No Iconify icons found for: {query}")

    icon_id = icons[0]  # e.g. "lucide:flashlight"
    prefix, name = icon_id.split(":", 1)
    svg_url = f"https://api.iconify.design/{prefix}/{name}.svg?color={urllib.parse.quote(color)}&height=128"
    out_path = ICONS_DIR / f"{safe_name}.svg"
    req_svg = urllib.request.Request(svg_url, headers={"User-Agent": "BanglaVideoEditor/1.0"})
    with urllib.request.urlopen(req_svg, timeout=15) as resp:
        out_path.write_bytes(resp.read())
    print(f"Saved icon {icon_id} -> {out_path}")
    return out_path


def fetch_broll(query: str):
    BROLL_DIR.mkdir(parents=True, exist_ok=True)
    api_key = os.environ.get("PEXELS_API_KEY")
    if not api_key:
        print("PEXELS_API_KEY not set. Export PEXELS_API_KEY to download stock B-roll videos from Pexels.")
        return
    url = f"https://api.pexels.com/videos/search?query={urllib.parse.quote(query)}&orientation=portrait&per_page=2"
    req = urllib.request.Request(url, headers={"Authorization": api_key, "User-Agent": "BanglaVideoEditor/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    videos = data.get("videos", [])
    if not videos:
        print(f"No Pexels portrait videos found for: {query}")
        return
    files = videos[0].get("video_files", [])
    mp4 = next((f for f in files if f.get("file_type") == "video/mp4"), files[0])
    out_path = BROLL_DIR / f"{query.lower().replace(' ', '_')}.mp4"
    urllib.request.urlretrieve(mp4["link"], out_path)
    print(f"Saved B-roll -> {out_path}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("kind", choices=["icon", "broll"])
    parser.add_argument("query")
    parser.add_argument("--color", default="#ffffff")
    args = parser.parse_args()

    if args.kind == "icon":
        fetch_icon(args.query, args.color)
    else:
        fetch_broll(args.query)


if __name__ == "__main__":
    main()
