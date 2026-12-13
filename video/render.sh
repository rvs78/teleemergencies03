#!/bin/sh
# Renderitza els vídeos (Remotion) i els codifica per a la web. Requereix Chrome i ffmpeg.
# Ús: sh video/render.sh   (des de l'arrel del repositori)
set -e
cd "$(dirname "$0")/remotion"
OUT=../../assets/video
mkdir -p "$OUT"
NARR=""; [ -f public/briefing-narracio.mp3 ] && NARR='{"narration":"briefing-narracio.mp3"}'
for id in Briefing inc1 inc2 inc3 inc4; do
  name=$(echo $id | tr 'B' 'b')
  props=""; [ "$id" = Briefing ] && [ -n "$NARR" ] && props="--props=$NARR"
  npx remotion render $id /tmp/$name.mp4 $props --browser-executable=/usr/bin/google-chrome --codec=h264 --crf=23 --log=error
  ffmpeg -y -loglevel error -i /tmp/$name.mp4 -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k "$OUT/$name.mp4"
  ffmpeg -y -loglevel error -ss 2.5 -i "$OUT/$name.mp4" -frames:v 1 -vf scale=960:-2 -c:v libwebp -quality 72 "$OUT/$name.webp"
done
node ../make-vtt.mjs
