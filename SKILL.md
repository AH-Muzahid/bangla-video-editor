---
name: bangla-minimal-editor
description: Automated Bengali short-form (9:16) video editor using Remotion, local style references, Iconify/Pexels B-roll, and a DiGo-style visual feedback & revision loop.
---

# Bangla Minimal Video Editor Skill

## Workflow

### 1. Prepare References & Assets
- Check `styles/catalog.json` for available `refId` components (`ref_01_hook` .. `ref_10_cta`).
- To add inspiration from any existing reel:
  ```bash
  python3 scripts/extract_refs.py path/to/inspiration.mp4 --threshold 0.30
  ```
- To fetch free SVG icons (no browser needed):
  ```bash
  python3 scripts/fetch_assets.py icon "flashlight"
  ```
- To fetch portrait stock B-roll (requires `PEXELS_API_KEY`):
  ```bash
  python3 scripts/fetch_assets.py broll "smartphone night"
  ```

### 2. Plan & Build `src/timeline.json`
- Transcribe the speaker audio with word-level timestamps into `captions[]`.
- Map each segment of speech to a matching `refId` and `theme` (`royal-blue`, `dark-glass`, `cream-paper`, `minimal-black`, `emerald`).
- Keep `Noto Sans Bengali` / `Noto Serif Bengali` readable (46px+ captions, 52px+ titles).

### 3. Render Draft & Launch Feedback UI
- Render a fast 480p draft:
  ```bash
  npm run render:draft
  ```
- Start the DiGo-style Feedback UI on `http://127.0.0.1:8890`:
  ```bash
  npm run feedback
  ```

### 4. Revision Loop (`do my revision`)
When the user says **"do my revision"**:
1. Read `feedback/notes.json` for all `"status": "open"` notes.
2. Inspect each `frameFile` PNG to see the user's red markup on the frame.
3. Fetch any new icons/B-roll needed (`scripts/fetch_assets.py`) and update `src/timeline.json` or `src/components/StyleTemplates.tsx`.
4. Render the next version (e.g., `npx remotion render src/index.ts BanglaReel renders/v2_draft.mp4 --scale=0.45`).
5. Verify changes visually using side-by-side Before vs After frames:
   ```bash
   python3 scripts/compare_frames.py renders/v1_draft.mp4 renders/v2_draft.mp4 3.5 7.0
   ```
6. Mark applied notes as `"resolved"` and report a `What changed` summary table to the user.

### 5. Final Full-Resolution Render
Once approved, render 1080p:
```bash
npm run render:final
```
