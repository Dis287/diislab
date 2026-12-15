#!/bin/sh
set -eu
ffmpeg -v error -y -framerate 24 -i "$1/clean/%03d.png" -frames:v 72 -c:v libx264 -pix_fmt yuv420p -crf 15 -preset veryfast -threads 2 -g 6 -bf 0 -movflags +faststart art/film/pulse.mp4
test "$(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 art/film/pulse.mp4)" = 72
