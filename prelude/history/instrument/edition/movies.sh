set -eu
for i in 0 1 2; do
 ffmpeg -loglevel error -y -framerate 15 -i /tmp/score$i/%d.jpg -c:v libx264 -threads 4 -pix_fmt yuv420p -preset medium -crf 24 -g 15 -movflags +faststart public/movement$i.mp4
done
