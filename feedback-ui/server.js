const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8890;
const ROOT = path.resolve(__dirname, "..");
const RENDERS_DIR = path.join(ROOT, "renders");
const FEEDBACK_DIR = path.join(ROOT, "feedback");
const FRAMES_DIR = path.join(FEEDBACK_DIR, "frames");
const REFERENCES_DIR = path.join(ROOT, "styles", "references");
const NOTES_FILE = path.join(FEEDBACK_DIR, "notes.json");
const TIMELINE_FILE = path.join(ROOT, "src", "timeline.json");

fs.mkdirSync(RENDERS_DIR, { recursive: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

app.use(express.json({ limit: "15mb" }));
app.use(express.static(__dirname));
app.use("/renders", express.static(RENDERS_DIR));
app.use("/frames", express.static(FRAMES_DIR));
app.use("/references", express.static(REFERENCES_DIR));

app.get("/api/references", (_req, res) => {
  if (!fs.existsSync(REFERENCES_DIR)) return res.json({ files: [] });
  const files = fs
    .readdirSync(REFERENCES_DIR)
    .filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f))
    .sort();
  res.json({ files });
});

app.get("/api/timeline", (_req, res) => {
  if (!fs.existsSync(TIMELINE_FILE)) return res.json({ scenes: [], meta: { durationInSeconds: 12 } });
  res.json(JSON.parse(fs.readFileSync(TIMELINE_FILE, "utf-8")));
});

app.get("/api/versions", (_req, res) => {
  const files = fs
    .readdirSync(RENDERS_DIR)
    .filter((f) => f.endsWith(".mp4"))
    .sort();
  res.json({ versions: files });
});

app.get("/api/notes", (_req, res) => {
  if (!fs.existsSync(NOTES_FILE)) return res.json({ notes: [] });
  res.json({ notes: JSON.parse(fs.readFileSync(NOTES_FILE, "utf-8")) });
});

app.post("/api/notes", (req, res) => {
  const { timestamp, category, text, version, frameDataUrl } = req.body;
  const notes = fs.existsSync(NOTES_FILE)
    ? JSON.parse(fs.readFileSync(NOTES_FILE, "utf-8"))
    : [];

  const id = `note_${String(notes.length + 1).padStart(2, "0")}`;
  let frameFile = null;

  if (frameDataUrl && frameDataUrl.startsWith("data:image/png;base64,")) {
    const base64 = frameDataUrl.replace(/^data:image\/png;base64,/, "");
    frameFile = `${id}_${Number(timestamp).toFixed(2)}s.png`;
    fs.writeFileSync(path.join(FRAMES_DIR, frameFile), Buffer.from(base64, "base64"));
  }

  const entry = {
    id,
    version: version || "v1_draft.mp4",
    timestamp: Number(timestamp),
    category: category || "Text / captions",
    text: text || "",
    frameFile: frameFile ? `feedback/frames/${frameFile}` : null,
    status: "open",
    createdAt: new Date().toISOString(),
  };

  notes.push(entry);
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2), "utf-8");
  res.json({ ok: true, note: entry, notes });
});

app.post("/api/notes/:id/resolve", (req, res) => {
  if (!fs.existsSync(NOTES_FILE)) return res.json({ notes: [] });
  const notes = JSON.parse(fs.readFileSync(NOTES_FILE, "utf-8"));
  const updated = notes.map((n) =>
    n.id === req.params.id ? { ...n, status: "resolved" } : n
  );
  fs.writeFileSync(NOTES_FILE, JSON.stringify(updated, null, 2), "utf-8");
  res.json({ ok: true, notes: updated });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`DiGo-Style Feedback UI running at http://127.0.0.1:${PORT}`);
});
