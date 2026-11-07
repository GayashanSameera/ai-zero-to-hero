#!/usr/bin/env bash
# Render all Exam Guide videos one at a time in the background (resumable; finished videos are skipped).
# Runs at low priority on VIDEO_THREADS cores (default 4) so the laptop stays usable.
cd "$(dirname "$0")/../.."
PY=~/.cache/exam-videos/.venv/bin/python
if pgrep -f "^[^ ]*python[^ ]* scripts/video/make_videos" >/dev/null; then echo "Already running."; exit 0; fi
node scripts/video/export-topics.mjs
setsid nohup nice -n 19 $PY scripts/video/make_videos.py > videos/render.log 2>&1 &
echo "Started. Progress: tail -f videos/render.log   Watch: videos/index.html"
