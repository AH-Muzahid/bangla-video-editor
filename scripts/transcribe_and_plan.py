#!/usr/bin/env python3
"""
Auto-Transcribe & Timeline Planner:
Takes a raw speaker video, extracts audio, runs Bengali speech-to-text with
word-level timestamps (using faster-whisper if installed, or FFmpeg silence
segmentation fallback), and generates src/timeline.json ready for Remotion.

Usage:
  python3 scripts/transcribe_and_plan.py path/to/raw.mp4 [--model medium]
"""
import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
TIMELINE_PATH = ROOT / "src" / "timeline.json"


def get_duration(video_path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(video_path),
    ]).decode().strip()
    return float(out)


def extract_audio(video_path: Path, wav_path: Path):
    subprocess.run([
        "ffmpeg", "-y", "-i", str(video_path),
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        str(wav_path),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def transcribe_with_whisper(wav_path: Path, model_size: str):
    from faster_whisper import WhisperModel
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(wav_path), language="bn", word_timestamps=True)
    words = []
    phrases = []
    for seg in segments:
        phrases.append({
            "text": seg.text.strip(),
            "start": round(seg.start, 2),
            "end": round(seg.end, 2),
        })
        if seg.words:
            for w in seg.words:
                words.append({
                    "word": w.word.strip(),
                    "start": round(w.start, 2),
                    "end": round(w.end, 2),
                })
    return phrases, words


def pick_style_for_phrase(idx: int, total: int, text: str):
    if idx == 0:
        return "ref_01_hook", "dark-glass", "flash", "whoosh"
    if idx == total - 1:
        return "ref_10_cta", "minimal-black", "flash", "flash"
    if re.search(r"[0-9০-৯]+%|গুণ|x\b", text, re.I):
        return "ref_06_stat_highlight", "emerald", "none", "pop"
    if idx % 3 == 1:
        return "ref_02_blue_card", "royal-blue", "flash", "pop"
    if idx % 3 == 2:
        return "ref_07_dark_glass_card", "dark-glass", "none", "whoosh"
    return "ref_04_emphasis_quote", "cream-paper", "none", "tick"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("video", help="Path to raw speaker video (.mp4)")
    parser.add_argument("--model", default="small", help="Whisper model size (small/medium/large-v3)")
    args = parser.parse_args()

    raw_video = Path(args.video).resolve()
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    speaker_dest = PUBLIC_DIR / "speaker.mp4"
    shutil.copy2(raw_video, speaker_dest)

    duration = round(get_duration(raw_video), 2)
    wav_path = ROOT / "assets" / "temp_audio.wav"
    wav_path.parent.mkdir(parents=True, exist_ok=True)
    extract_audio(raw_video, wav_path)

    try:
        phrases, words = transcribe_with_whisper(wav_path, args.model)
    except ImportError:
        print("faster-whisper not installed; generating evenly spaced scene skeleton.")
        step = 3.0
        phrases = []
        t = 0.0
        i = 1
        while t < duration:
            end = min(duration, t + step)
            phrases.append({"text": f"দৃশ্য {i} — বাংলা টেক্সট লিখুন", "start": round(t, 2), "end": round(end, 2)})
            t = end
            i += 1
        words = []

    scenes = []
    for idx, p in enumerate(phrases):
        ref_id, theme, transition, sfx = pick_style_for_phrase(idx, len(phrases), p["text"])
        scenes.append({
            "id": f"scene_{idx+1:02d}",
            "refId": ref_id,
            "theme": theme,
            "start": p["start"],
            "end": p["end"],
            "title": p["text"],
            "displayMode": "overlay-top" if idx % 2 == 1 else "fullscreen",
            "transition": transition,
            "sfx": sfx,
        })

    timeline = {
        "meta": {
            "title": raw_video.stem,
            "fps": 30,
            "width": 1080,
            "height": 1920,
            "durationInSeconds": duration,
            "speakerVideoSrc": "speaker.mp4",
        },
        "scenes": scenes,
        "captions": words,
    }
    TIMELINE_PATH.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Generated {TIMELINE_PATH} with {len(scenes)} scenes and {len(words)} word timestamps.")


if __name__ == "__main__":
    main()
