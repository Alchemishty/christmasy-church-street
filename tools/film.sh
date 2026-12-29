#!/usr/bin/env bash
set -euo pipefail
encode=(-r 30 -c:v libx264 -crf 14 -preset veryfast -threads 6 -g 60 -maxrate 32M -bufsize 64M
 -pix_fmt yuv420p -profile:v high -level 4.1 -colorspace bt709 -color_primaries bt709 -color_trc bt709
 -ac 2 -c:a aac -b:a 256k -movflags +faststart)
mode=${1:-cinematic}
if [[ "$mode" == cinematic || "$mode" == sample || "$mode" == reel ]]; then
 node tools/record.mjs "$mode"
 size=1920:1080
 if [[ "$mode" == reel ]]; then
  size=1080:1920
  python3 src/reel-cover.py artifacts/reel
 fi
 cd "artifacts/$mode"
 ffmpeg -v error -y -framerate 30 -i frames/%04d.png -f f32le -ar 48000 -ac 1 -i theme.f32 \
  -frames:v "$(cat count.txt)" -vf "scale=$size:flags=neighbor:out_color_matrix=bt709,setsar=1" -af volume=13dB -shortest "${encode[@]}" "$mode.mp4"
 exit
fi
if [[ $1 != comparison || ! -f media/crossing-at-the-pavilion.mp4 ]]; then
 echo 'Expected comparison and media/crossing-at-the-pavilion.mp4 from the films release.' >&2
 exit 1
fi
node tools/record.mjs comparison
node tools/carol.cjs
# The original landscape master supplies the opening. Align both walkers at frame 72.
ffmpeg -v error -y -filter_complex_threads 5 -i media/crossing-at-the-pavilion.mp4 \
 -framerate 30 -i artifacts/comparison/frames/%04d.png -f f32le -ar 48000 -ac 2 -i artifacts/comparison/carol.f32 -filter_complex "
[0:v]scale=640:360:flags=neighbor,trim=start_frame=17:end_frame=104,setpts=PTS-STARTPTS,format=gbrp[old];
[1:v]trim=start_frame=40:end_frame=127,setpts=PTS-STARTPTS,format=gbrp[new];
nullsrc=size=640x360:rate=30,format=gray,trim=end_frame=87,geq=lum='st(0,clip((N-58)/28,0,1));st(1,clip(((W+18)*ld(0)*ld(0)*(3-2*ld(0))-X)/18,0,1));255*ld(1)*ld(1)*(3-2*ld(1))',split=3[r][g][b];
[g][b][r]mergeplanes=0x001020:gbrp[mask];
[old][new][mask]maskedmerge[head];
[1:v]trim=start_frame=127:end_frame=202,setpts=PTS-STARTPTS,format=gbrp[follow];
[1:v]trim=start_frame=320:end_frame=998,setpts=PTS-STARTPTS,format=gbrp[tail];
[head][follow][tail]concat=n=3:v=1:a=0,scale=1920:1080:flags=neighbor:out_color_matrix=bt709,setsar=1,format=yuv420p[out]" \
-map "[out]" -map 2:a "${encode[@]}" artifacts/comparison/pavilion-christmas.mp4
