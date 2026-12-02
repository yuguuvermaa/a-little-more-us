#!/usr/bin/env bash
# Turns the original photos in the parent folder (../) into small WebP files for the site.
# macOS only (uses sips, cwebp and ffmpeg: `brew install webp ffmpeg`).
# Run from the project folder:  bash scripts/prepare-photos.sh
# Writes public/photos/*.webp, public/clips/*.mp4 and src/data/photo-meta.json
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=".."
OUT="public/photos"
CLIPS="public/clips"
TMP="$(mktemp -d)"
mkdir -p "$OUT" "$CLIPS"

# id | source file (in ../)
PHOTOS=(
  "first-photo|1st photo ever october 2024.jpeg"
  "bday-2025|1st birthday 15th march 2025.jpeg"
  "sep8-selfie|1. 8th september 2025.JPG"
  "sep8-kiss|8th september 2025.JPG"
  "sep22-kids|22 september 2025.JPG"
  "oct5-flower|5th october 2025.JPG"
  "nov24-selfie|24th november 2025.jpeg"
  "jan2-lift|2nd january 2026.HEIC"
  "feb22-laugh|1. 22nd feburuary 2026 .jpeg"
  "mar15-cafe|15th march 2026.jpeg"
  "mar15-her|1. 15th march 2026.jpeg"
  "apr11-night|11th april 2026.jpeg"
  "may31-flowers|31st may 2026.jpeg"
  "jun19-her|19th june 2026.jpg"
  "jul22-selfie|22nd july 2026.jpg"
  "aug20-green|20th august 2026.jpg"
  "sep6-cafe|6th september 2026.jpg"
  "sep15-ganpati|15th september 2026.PNG"
  "oct15-green|15th october 2026.JPG"
  "nov8-saree|8th november 2026.JPG"
  "nov8-saree2|1. 8th november 2026.JPG"
  "car-hands|d.jpeg"
)

echo "{" > "$TMP/meta.json"
first=1
for row in "${PHOTOS[@]}"; do
  id="${row%%|*}"; file="${row#*|}"
  # decode: sips reads HEIC/PNG/JPEG, then ffmpeg applies the EXIF rotation and caps the long edge at 1800px
  sips -s format jpeg -s formatOptions 95 "$SRC/$file" --out "$TMP/$id-src.jpg" >/dev/null
  ffmpeg -loglevel error -y -i "$TMP/$id-src.jpg" -vf "scale='if(gt(iw,ih),min(1800,iw),-2)':'if(gt(iw,ih),-2,min(1800,ih))'" "$TMP/$id.png"
  w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$TMP/$id.png")
  h=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$TMP/$id.png")
  # large (lightbox, backgrounds) and small (cards, fans)
  cwebp -quiet -q 80 -m 6 "$TMP/$id.png" -o "$OUT/$id-lg.webp"
  if [ "$w" -ge "$h" ]; then cwebp -quiet -q 78 -m 6 -resize 900 0 "$TMP/$id.png" -o "$OUT/$id-sm.webp";
  else cwebp -quiet -q 78 -m 6 -resize 0 900 "$TMP/$id.png" -o "$OUT/$id-sm.webp"; fi
  # tiny blurred placeholder, inlined as base64
  if [ "$w" -ge "$h" ]; then cwebp -quiet -q 30 -resize 24 0 "$TMP/$id.png" -o "$TMP/$id-lqip.webp";
  else cwebp -quiet -q 30 -resize 0 24 "$TMP/$id.png" -o "$TMP/$id-lqip.webp"; fi
  lqip="data:image/webp;base64,$(base64 -i "$TMP/$id-lqip.webp" | tr -d '\n')"
  [ $first -eq 1 ] || echo "," >> "$TMP/meta.json"; first=0
  printf '  "%s": { "w": %s, "h": %s, "lqip": "%s" }' "$id" "$w" "$h" "$lqip" >> "$TMP/meta.json"
  echo "photo  $id  ${w}x${h}"
done
echo "" >> "$TMP/meta.json"; echo "}" >> "$TMP/meta.json"
cp "$TMP/meta.json" src/data/photo-meta.json

# short live-photo clips: silent, small, loop-friendly, with a poster frame
CLIPLIST=(
  "jun4-car|4th june 2025.MOV"
  "jun26-selfie|26th june 2025.MP4"
)
for row in "${CLIPLIST[@]}"; do
  id="${row%%|*}"; file="${row#*|}"
  ffmpeg -loglevel error -y -i "$SRC/$file" -an -vf "scale=-2:800" -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 29 -preset slow -movflags +faststart "$CLIPS/$id.mp4"
  ffmpeg -loglevel error -y -ss 0.4 -i "$SRC/$file" -frames:v 1 -vf "scale=-2:800" "$TMP/$id.png"
  cwebp -quiet -q 78 "$TMP/$id.png" -o "$CLIPS/$id.webp"
  echo "clip   $id"
done

# link-preview image for WhatsApp / iMessage
sips -s format jpeg -s formatOptions 80 -Z 800 "$SRC/31st may 2026.jpeg" --out public/og.jpg >/dev/null
rm -rf "$TMP"
echo "done"
