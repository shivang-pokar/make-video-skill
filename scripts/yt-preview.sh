#!/bin/sh
# Half-size silent preview + contact sheets of a YtExplainer video: sh scripts/yt-preview.sh <slug> <out_dir> [sheet_seconds=40]
set -e; cd "$(dirname "$0")/.."; O=$2; N=${3:-40}; mkdir -p "$O"; rm -f "$O"/sheet-*.png
npx remotion render src/index.ts YtExplainer "$O/preview.mp4" --props="{\"slug\":\"$1\"}" --scale=0.5 --muted --concurrency=5 --log=error 2>&1 | grep -v "npm notice" | head -5 || true
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O/preview.mp4" | cut -d. -f1); k=0
while [ $((k * N)) -lt "$D" ]; do ffmpeg -nostdin -v error -y -ss $((k * N)) -t "$N" -i "$O/preview.mp4" -vf "fps=20/$N,scale=640:-1,tile=4x5" -frames:v 1 "$O/sheet-$k.png"; k=$((k + 1)); done; ls "$O"
