"""Conform licensed live-action selects into short, seekable review masters."""
import subprocess as sp,sys
from pathlib import Path
src=Path(sys.argv[1]).resolve()
out=Path('art/film')
out.mkdir(exist_ok=True,parents=True)
fps=24
def conform(name,edits,grade):
    args=[];graph=[];end=''
    for i,(clip,start,secs,speed,crop) in enumerate(edits):
        args+=['-threads','2','-ss',str(start),'-t',str(secs),'-i',str(src/f'{clip}.mp4')]
        graph.append(f'[{i}:v]setpts=(PTS-STARTPTS)/{speed},fps=24,{crop},scale=1280:720:flags=lanczos,setsar=1,format=yuv420p[v{i}]')
        end+=f'[v{i}]'
    graph.append(end+f'concat=n={len(edits)}:v=1:a=0,{grade},format=yuv420p[video]')
    sp.run(['ffmpeg','-nostdin','-v','error','-y',*args,'-filter_complex_threads','1','-filter_complex',';'.join(graph),'-map','[video]','-an','-vcodec','libx264','-preset','veryfast','-threads','2','-crf','17','-g','6','-bf','0','-movflags','+faststart',str(out/f'{name}.mp4')],check=True)
if 'apex' in sys.argv:
    # Preserve the trackside pan and tire contact. Derive slow motion from the 120 fps acquisition.
    conform('apex',[(36224046,2.4,1.52,1.12,'crop=1536:864:192:136'),(36224046,3.92,1.43,.62,'crop=1920:1080'),(36224046,5.35,.86,.54,'crop=1728:972:96:42'),(36224046,6.21,2.65,1.32,'crop=1920:1080')],"eq=contrast=1.056:brightness=-.021:saturation=.87,colorbalance=rs=-.025:gs=.003:bs=.025:rh=.041:gh=.013:bh=-.023,vignette=PI/6")
if 'ember' in sys.argv:
    conform('ember',[(8862078,22.2,1.18,1,'crop=2160:1216'),(37296040,3.65,1.45,1,'crop=1920:1080'),(32092904,.92,2.42,1,'crop=1296:730:380:312'),(8879537,.18,1.46,1,'crop=2560:1440'),(8879530,20.7,2.25,1,'crop=2560:1440')],"eq=contrast=1.042:brightness=-.01:saturation=.96,colorbalance=rs=.018:gs=-.004:bs=-.01:rh=.024:gh=.009:bh=-.023,vignette=PI/5")
