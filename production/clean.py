import os
os.environ['OMP_NUM_THREADS']='2'
import oidn,numpy as np,subprocess as sp
from pathlib import Path
import sys,time
d=oidn.NewDevice()
oidn.CommitDevice(d)
def denoise(file):
 w,h=map(int,sp.check_output(['ffprobe','-loglevel','error','-select_streams','v','-of','csv=p=0','-show_entries','stream=width,height',file]).split(b','))
 raw=sp.check_output(['ffmpeg','-loglevel','error','-i',file,'-f','rawvideo','-pix_fmt','rgb24','-'])
 x=(np.frombuffer(raw,dtype=np.uint8).reshape(h,w,3).astype('float32')/255)**2.2
 out=np.empty_like(x)
 f=oidn.NewFilter(d,'RT')
 for n,data in [('color',x),('output',out)]:oidn.SetSharedFilterImage(f,n,data,oidn.FORMAT_FLOAT3,w,h)
 oidn.CommitFilter(f);oidn.ExecuteFilter(f);oidn.ReleaseFilter(f)
 assert np.isfinite(out).all()
 rgb=(np.clip(out,0,1)**(1/2.2)*255).astype('uint8')
 sp.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-i','-',str(Path('clean')/file.name)],input=rgb.tobytes(),check=True)
Path('clean').mkdir(exist_ok=True)
for i in range(72):
 file=Path('frames')/('%03d.png'%i)
 while not file.exists():time.sleep(2)
 if not (Path('clean')/file.name).exists():
  time.sleep(.15);denoise(file)
oidn.ReleaseDevice(d)
