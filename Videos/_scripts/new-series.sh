#!/bin/zsh
# Create a new series folder for a future idea.
# Usage: ./new-series.sh "<series-name>"   e.g. ./new-series.sh "Budget-Tech-Swap"
set -e
ROOT="${0:A:h:h}"
NAME="$1"
[[ -n "$NAME" ]] || { echo "Usage: $0 <series-name>"; exit 1; }
ss=("$ROOT"/Series/[0-9][0-9]-*(N/)); N=${#ss}
DIR="$ROOT/Series/$(printf "%02d" $((N + 1)))-$NAME"
mkdir -p "$DIR"/{_series-assets,episodes}
sed "s/{{SERIES}}/$NAME/g" "$ROOT/_templates/series-plan-template.md" > "$DIR/SERIES-PLAN.md"
echo "Created $DIR"
