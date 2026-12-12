#!/usr/bin/env bash
# Usage: scripts/blog-shot.sh <slug> <name>
# Grabs the emulator's screen and saves public/blog/<slug>/<name>.webp:
# status bar and gesture bar cropped, 540 px wide, WebP.
set -euo pipefail
slug="$1"; name="$2"
adb="${ADB:-$HOME/Library/Android/sdk/platform-tools/adb}"
out="public/blog/$slug"; mkdir -p "$out"
tmp="$(mktemp -t vitsshot).png"
"$adb" exec-out screencap -p > "$tmp"
read -r w h < <(sips -g pixelWidth -g pixelHeight "$tmp" | awk '/pixel/{print $2}' | paste -sd' ' -)
top=$(( h * 110 / 2400 )); bottom=$(( h * 60 / 2400 ))
cwebp -quiet -q 82 -crop 0 "$top" "$w" $(( h - top - bottom )) -resize 540 0 "$tmp" -o "$out/$name.webp"
rm -f "$tmp"
sips -g pixelWidth -g pixelHeight "$out/$name.webp" | awk '/pixel/{printf "%s ", $2} END{print ""}'
