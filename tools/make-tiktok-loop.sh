#!/usr/bin/env bash
# Turns a shop video into a short silent loop for the TikTok tiles on the site.
# Usage: tools/make-tiktok-loop.sh <video file> <TikTok video number> [start second] [length]
# Writes assets/video/tiktok/NUMBER.mp4 (540 x 720, no sound, usually under 1 MB).
# Then set { id: "NUMBER", loop: true } in TIKTOK_VIDEOS in js/data.js.
set -euo pipefail
src="$1"; id="$2"; start="${3:-0}"; len="${4:-8}"
mkdir -p assets/video/tiktok
ffmpeg -loglevel error -y -ss "$start" -t "$len" -i "$src" \
  -vf "scale=540:720:force_original_aspect_ratio=increase,crop=540:720,fps=24,format=yuv420p" \
  -an -c:v libx264 -profile:v main -crf 28 -preset slow -movflags +faststart \
  "assets/video/tiktok/$id.mp4"
ls -lh "assets/video/tiktok/$id.mp4"
