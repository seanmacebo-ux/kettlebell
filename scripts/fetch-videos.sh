#!/usr/bin/env bash
# Download form videos for the kettlebell app.
#
# One-time setup:
#   brew install yt-dlp ffmpeg
#
# Usage:
#   ./scripts/fetch-videos.sh           # download everything listed below
#   ./scripts/fetch-videos.sh --retry   # re-try previously failed downloads
#
# Re-runnable: files that already exist are skipped.
# To add a new exercise source, append to the SOURCES block below.

set -euo pipefail

PROJ_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJ_DIR"

# --- source list: id|url -----------------------------------------------------
# Keep this in sync with exercises.js. Empty-URL exercises live at the bottom
# as a reminder to source them when you have time.
SOURCES=$(cat <<'EOF'
two-hand-swing|https://www.tiktok.com/@squatuniversity/video/7172939297124027694
single-arm-swing|https://www.tiktok.com/@janekvandervoort/video/7288092426735177006
high-pull|https://www.tiktok.com/@livfitkarl/video/7046604550505008390
floor-press|https://www.tiktok.com/@brandonspfit/video/7257933014921907499
pushup-on-kbs|https://www.tiktok.com/@trevorsinstinct/video/7257625137661480238
squeeze-press|https://www.tiktok.com/@billmaeda/video/7154607224659217707
single-arm-row|https://www.tiktok.com/@workoutwithroxanne/video/7420537132189601032
gorilla-row|https://www.tiktok.com/@kettlebellwarrior/video/7336576957380840746
goblet-squat|https://www.tiktok.com/@brandonspfit/video/7470246059458006302
single-leg-rdl|https://www.tiktok.com/@squatuniversity/video/7128451542306262314
double-rdl|https://www.tiktok.com/@tylerenglishfitness/video/7236869409476857131
staggered-rdl|https://www.tiktok.com/@whitelionathletics/video/7384944652245273862
push-press|https://www.tiktok.com/@patdamiano_/video/7223519201628278062
kb-curl|https://www.tiktok.com/@gino.boom/video/7234061015304981765
hammer-curl|https://www.tiktok.com/@kettlebellkings/video/7083483611692829998
skull-crusher|https://www.tiktok.com/@kettlebellkings/video/7145508579062140206
close-grip-press|https://www.tiktok.com/@brandonspfit/video/7257933014921907499
tricep-kickback|https://www.tiktok.com/@cameronharn/video/7520652455470812446
dead-bugs|https://www.tiktok.com/@blakesteller/video/7233800815545175339
halo|https://www.tiktok.com/@thebioneer/video/7340406047414308128
snatch|https://www.youtube.com/watch?v=6l2Iu26oWW8
clean|https://www.youtube.com/watch?v=fGKMchSmj7c
reverse-lunge|https://www.youtube.com/watch?v=gWN9epxFqX8
clean-and-press|https://www.youtube.com/watch?v=sAtZ4yAsQnI
renegade-row|https://www.youtube.com/watch?v=w2GNGfMk7Nc
chest-supported-row|https://www.youtube.com/watch?v=FMvURXFqAx8
high-row|https://www.youtube.com/watch?v=aYNuXNT2iT0
sumo-deadlift|https://www.youtube.com/watch?v=FpeXq8U6KdA
jump-squat|https://www.youtube.com/watch?v=tZSYZdtbONc
overhead-tricep-extension|https://www.youtube.com/watch?v=qS5q6FgddTI
pallof-press|https://www.youtube.com/watch?v=nFspBRHke4w
wood-chop|https://www.youtube.com/watch?v=XENe6OJHbY4
farmer-carry|https://www.youtube.com/watch?v=lLAw6fUccKA
suitcase-carry|https://www.youtube.com/watch?v=3RKKnZhhelE
thrusters|https://www.youtube.com/watch?v=jeWG8rvDdkQ
tgu|https://www.youtube.com/watch?v=sgd8n917Zv0
windmill|https://www.youtube.com/watch?v=ITSmgn_BQgY
goblet-hold|https://www.youtube.com/watch?v=ShvTpCsgTiw
thoracic-rotation|https://www.youtube.com/watch?v=QWwiOHexU8I
EOF
)

# All 39 exercises now sourced. Keep this array for when new exercises are
# added without URLs — they'll be flagged at the end of the run.
NO_SOURCE=()

# -----------------------------------------------------------------------------

# Dep check
command -v yt-dlp >/dev/null 2>&1 || { echo "yt-dlp not found. Install with: brew install yt-dlp"; exit 1; }
command -v ffmpeg >/dev/null 2>&1 || { echo "ffmpeg not found. Install with: brew install ffmpeg"; exit 1; }

mkdir -p videos

TOTAL=0
FETCHED=0
SKIPPED=0
FAILED=0
FAILED_IDS=()

echo "=== Kettlebell video fetch ==="
echo "Target dir: $PROJ_DIR/videos"
echo ""

while IFS='|' read -r id url; do
  [ -z "${id:-}" ] && continue
  TOTAL=$((TOTAL+1))
  OUT="videos/${id}.mp4"

  if [ -f "$OUT" ]; then
    echo "  [skip] $id  (already exists)"
    SKIPPED=$((SKIPPED+1))
    continue
  fi

  echo "  [get]  $id"
  if yt-dlp \
        --quiet \
        --no-warnings \
        --no-playlist \
        --format "mp4/best[ext=mp4]/best" \
        --output "$OUT" \
        "$url" 2>/dev/null; then
    FETCHED=$((FETCHED+1))
    echo "         ok -> $OUT"
  else
    FAILED=$((FAILED+1))
    FAILED_IDS+=("$id")
    echo "         FAILED"
    rm -f "$OUT"
  fi
done <<< "$SOURCES"

echo ""
echo "=== Summary ==="
echo "  Sources in list:    $TOTAL"
echo "  Downloaded:         $FETCHED"
echo "  Skipped (exist):    $SKIPPED"
echo "  Failed:             $FAILED"

if [ "$FAILED" -gt 0 ]; then
  echo ""
  echo "Failed downloads:"
  for id in "${FAILED_IDS[@]}"; do echo "  - $id"; done
  echo ""
  echo "TikTok blocks scraping fairly often. Options:"
  echo "  1) Re-run the script (sometimes works on second try)"
  echo "  2) Update yt-dlp:  brew upgrade yt-dlp"
  echo "  3) Replace the URL in this script with a YouTube Short equivalent"
fi

if [ "${#NO_SOURCE[@]}" -gt 0 ]; then
  echo ""
  echo "Exercises still without a source URL (${#NO_SOURCE[@]}):"
  for id in "${NO_SOURCE[@]}"; do echo "  - $id"; done
  echo ""
  echo "Find good form clips (YouTube Shorts work best) and add them"
  echo "to the SOURCES block at the top of this script, then re-run."
fi
