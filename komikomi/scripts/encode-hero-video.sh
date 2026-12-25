#!/usr/bin/env bash
#
# Encodes the home page's hero video for the web, and its poster frame.
#
#   scripts/encode-hero-video.sh path/to/source.mp4
#
# Writes:
#   public/videos/hero.webm                 AV1 + Opus: Chrome, Edge, Firefox, Android (about 1.2 MB)
#   public/videos/hero.mp4                  H.264 + AAC: Safari and every other browser (about 1.8 MB)
#   src/assets/images/hero-video-poster.webp   the first frame, shown until the video plays
#
# Needs ffmpeg and ffprobe built with libsvtav1, libopus, libx264 and libwebp.
# H.264 is held to level 3.1 (as filmed), which every phone decodes.
# The AV1 encode takes a few minutes.
#
# After replacing the video, check the hero at every width: the faces must stay
# clear of the copy (see the object-position values in HeroVideo.module.css).
set -euo pipefail

src=${1:?usage: scripts/encode-hero-video.sh <source video>}
root=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$root/public/videos"

# The length of the picture; the sound may run a few milliseconds longer.
duration=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$src")
fade_out_at=$(awk -v d="$duration" 'BEGIN { printf "%.3f", d - 0.01 }')
# 10 ms fades at both ends of the sound: the loop restarts without a click.
fade="afade=t=in:st=0:d=0.01,afade=t=out:st=${fade_out_at}:d=0.01"

ffmpeg -v error -y -i "$src" -map 0:v:0 -map 0:a:0 -t "$duration" \
  -c:v libsvtav1 -preset 4 -crf 30 -g 240 -pix_fmt yuv420p -svtav1-params tune=0 \
  -af "$fade" -c:a libopus -b:a 128k \
  -cues_to_front 1 \
  "$root/public/videos/hero.webm"

ffmpeg -v error -y -i "$src" -map 0:v:0 -map 0:a:0 -t "$duration" \
  -c:v libx264 -preset veryslow -crf 21 -profile:v high -level:v 3.1 -pix_fmt yuv420p \
  -af "$fade" -c:a aac -b:a 160k \
  -movflags +faststart \
  "$root/public/videos/hero.mp4"

ffmpeg -v error -y -i "$src" -frames:v 1 -c:v libwebp -quality 90 \
  "$root/src/assets/images/hero-video-poster.webp"

ls -l "$root/public/videos/hero.webm" "$root/public/videos/hero.mp4" "$root/src/assets/images/hero-video-poster.webp"
