#!/bin/zsh
# Create a new episode folder with the standard structure.
# Usage: ./new-episode.sh "<series-folder>" "<short-name>" ["<pipeline-slug>"]
# Example: ./new-episode.sh 01-Explainers "how-dns-works"
#          ./new-episode.sh 01-Explainers "how-dns-works" how-dns-works   (the slug links the folder to yt/<slug>)
set -e
ROOT="${0:A:h:h}"
SERIES="$1"; NAME="$2"; SLUG="$3"
if [[ -z "$SERIES" || -z "$NAME" ]]; then
  echo "Usage: $0 <series-folder> <short-name>"; ls "$ROOT/Series"; exit 1
fi
EPDIR="$ROOT/Series/$SERIES/episodes"
[[ -d "$EPDIR" ]] || { echo "Series not found: $SERIES (run new-series.sh first)"; exit 1; }
eps=("$EPDIR"/EP*(N/)); N=${#eps}
NUM=$(printf "EP%03d" $((N + 1)))
DIR="$EPDIR/${NUM}-${NAME}"
mkdir -p "$DIR"/{01-research,02-script,03-raw-footage/{camera,screen-recording,b-roll},04-edit,05-export,06-thumbnail,07-publish,08-shorts-cutdowns}
sed "s/{{EPISODE}}/$NUM/g; s/{{NAME}}/$NAME/g" "$ROOT/_templates/video-script-template.md" > "$DIR/02-script/script.md"
cp "$ROOT/_templates/publish-checklist.md" "$DIR/07-publish/publish-checklist.md"
if [[ -n "$SLUG" ]]; then  # automated video: episode.json links this folder to the pipeline slug
  cat > "$DIR/episode.json" <<JSON
{
  "id": "$SERIES/$NUM",
  "slug": "$SLUG",
  "title": "",
  "status": "Scripting",
  "format": "",
  "posted": null,
  "youtube_url": null
}
JSON
fi
echo "Created $DIR"
