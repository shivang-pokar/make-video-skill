#!/bin/sh
# Render a long YtVideo in chunks (fresh browser per chunk), then join them and add the voice track once.
# Long videos with screen clips can stall one long render; chunks don't.
#   sh scripts/yt-render.sh <slug> [chunk_frames=1000]
set -e
SLUG=$1; CHUNK=${2:-1000}
cd "$(dirname "$0")/.."
FRAMES=$(python3 -c "import json;print(json.load(open('public/yt/$SLUG/video.json'))['frames'])")
TMP=out/yt/.$SLUG-chunks; mkdir -p "$TMP"; : > "$TMP/list.txt"  # resumes: finished chunks are kept
i=0; start=0
while [ $start -lt $FRAMES ]; do
  end=$((start + CHUNK - 1)); [ $end -ge $FRAMES ] && end=$((FRAMES - 1))
  if [ -s "$TMP/$(printf %03d $i).mp4" ]; then echo "chunk $i: done already"; else
  echo "chunk $i: frames $start-$end of $FRAMES"
  npx remotion render src/index.ts "${COMP:-YtVideo}" "$TMP/.part.mp4" --props="{\"slug\":\"$SLUG\"}" \
    --frames=$start-$end --muted --timeout=120000 --concurrency=3 --log=error \
    --jpeg-quality=100 --crf=14 --x264-preset=slow  # crisp HD: frames at full quality (default JPEG 80 softens text), high bitrate
  mv "$TMP/.part.mp4" "$TMP/$(printf %03d $i).mp4"; fi
  echo "file '$(printf %03d $i).mp4'" >> "$TMP/list.txt"
  i=$((i + 1)); start=$((end + 1))
done
if python3 -c "import json,sys;sys.exit(json.load(open('public/yt/$SLUG/video.json')).get('audio', True))"; then  # silent timeline (yt-build.py): no sound track
  ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy "out/yt/${SLUG}_silent.mp4"; rm -rf "$TMP"
  node scripts/yt-publish.mjs "$SLUG" "out/yt/${SLUG}_silent.mp4" silent; exit 0
fi
AUD=public/yt/$SLUG/voice.wav; if [ -f "yt/$SLUG/sfx.json" ]; then python3 scripts/yt-sfx.py "$SLUG"; AUD=public/yt/$SLUG/mix.wav; fi  # quiet sound effects under the voice
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -i "$AUD" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/yt/$SLUG.mp4"
rm -rf "$TMP"
echo "rendered -> out/yt/$SLUG.mp4"
node scripts/yt-publish.mjs "$SLUG" "out/yt/$SLUG.mp4" voice
