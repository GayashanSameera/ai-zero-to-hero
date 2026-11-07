#!/usr/bin/env bash
# Render all Exam Guide videos in 2 background shards (resumable; finished videos are skipped).
cd "$(dirname "$0")/../.."
PY=~/.cache/exam-videos/.venv/bin/python
node scripts/video/export-topics.mjs
for k in 0 1; do
  setsid nohup $PY scripts/video/make_videos.py --shard $k/2 > videos/render-$k.log 2>&1 &
done
echo "Started. Progress: tail -f videos/render-*.log   Watch: videos/index.html"
