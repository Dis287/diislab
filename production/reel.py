"""Conform the 18 second, 24 fps studio review edit."""
from pathlib import Path
import subprocess as sp
import sys
Path('proofs').mkdir(exist_ok=True)
sp.run([sys.executable,'production/score.py'],check=True)
sources=['art/film/apex.mp4','art/film/pulse.mp4','art/film/ember.mp4','production/film/ident.mp4']
args=[]; graph=[]
for i,(src,start,length) in enumerate(zip(sources,[29,0,2,0],[120,72,204,36])):
 args+=['-threads','1','-i',src]
 graph.append(f'[{i}:v]trim=start_frame={start}:end_frame={start+length},setpts=PTS-STARTPTS,scale=1280:720:flags=lanczos,setsar=1,format=yuv420p[v{i}]')
graph.append('[v0][v1][v2][v3]concat=n=4:v=1:a=0[v]')
sp.run(['ffmpeg','-y','-loglevel','error',*args,'-i','proofs/score.wav','-filter_complex_threads','1','-filter_complex',';'.join(graph),'-map','[v]','-map','4:a','-c:v','libx264','-threads','2','-crf','19','-preset','veryfast','-c:a','aac','-b:a','192k','-movflags','+faststart','art/film/reel.mp4'],check=True)
