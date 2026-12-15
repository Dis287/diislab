"""Synthesize and mux the original score for the nine 30-frame shots."""
from pathlib import Path
import wave, subprocess
import numpy as np
from scipy.signal import butter,sosfilt
rate=48000
duration=11.25
audio=np.zeros((int(duration*rate),2))
rng=np.random.default_rng(750)
def note(start,length,f,finish=None,level=.2,attack=.018,decay=3,pan=0,band=None):
    ix=int(start*rate)
    dest=audio[ix:ix+int(rate*length)]
    t=np.arange(len(dest))/rate
    phase=2*np.pi*(f*t+((finish or f)-f)*t*t/(2*length))
    x=np.sin(phase)
    if band:
        x=sosfilt(butter(3,band,btype='bandpass',fs=rate,output='sos'),rng.normal(size=len(t)))
    envelope=np.minimum(1,t/attack)*np.exp(-t*decay)*np.clip((length-t)*95,0,1)
    dest+=np.outer(level*x*envelope,[1-pan,1+pan])
for i,f in enumerate([55,55,82.41,73.42,65.41,55,82.41,73.42,110]):
    start=i*1.25
    note(start,1.5,f,level=.34,decay=1.8)
    note(start,.13,118,36,.27,.004,13)
    note(start,1.85,4*f,level=.073,attack=.22,decay=1.5,pan=(-1)**i*.29)
    if i<8:
        note(start+.615,.28,74,43,.15,.005,8)
        note(start+.95,.43,1000,level=.21,attack=.266,decay=1,band=[350,1600])
note(0,1.24,76,230,.16,.25,.35)
note(.03,1.49,107,335,.08,.3,.42)
for j in range(4):
    note(1.25+j*.197,.33,1270+j*138,level=.051,attack=.003,decay=17,pan=(-1)**j*.6)
    note(2.5+j*.3125,.46,165,52,.21,.005,8)
for j in range(82):
    note(3.76+rng.random()*1.14,.055,0,level=.09,attack=.002,decay=80,pan=rng.uniform(-.8,.8),band=[2700,9500])
note(5.05,1.04,0,level=.33,attack=.32,decay=2,band=[850,6200])
for j in range(15):
    note(5.18+rng.random()*.85,.11,rng.uniform(290,810),1450,.05,.004,40,rng.uniform(-.76,.76))
for j in range(4):
    note(6.25+j*.3125,.17,0,level=.31,attack=.004,decay=21,band=[160,3200])
for j in range(8):
    note(7.5+j*.15625,.12,[2840,1830][j%2],820,.076,.002,58,(-1)**j*.4)
note(9.11,.88,0,level=.15,attack=.035,decay=4,band=[3100,11200])
for i,f in enumerate([220,329.63,440,493.88,659.25]):
    note(9.74+.054*i,1.6,f,level=.095,attack=.2,decay=.96,pan=(i-2)*.29)
audio[-24000:]*=np.linspace(1,0,24000)[:,None]
with wave.open('proofs/score.wav','wb') as out:
    out.setparams((2,2,rate,0,'NONE','NONE'))
    out.writeframes((np.tanh(audio*1.53)*31000).astype('<i2').tobytes())
if Path('dist/diislab-motion.mp4').exists():
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','dist/diislab-motion.mp4','-i','proofs/score.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','proofs/sound.mp4'],check=True)
    Path('proofs/sound.mp4').replace('dist/diislab-motion.mp4')
