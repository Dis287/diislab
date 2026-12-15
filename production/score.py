"""Synthesize and mux the original score for the 18-second film."""
from pathlib import Path
import wave, subprocess
import numpy as np
from scipy.signal import butter,sosfilt
rate=48000
duration=18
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
# Trackside pass, rising harmonics and peak air displacement
for i in range(4):
    note(0,2.65,56*(i+1),95*(i+1),.18/(1+i),1.9,.05,-.35)
    note(2.62,2.38,88*(i+1),49*(i+1),.18/(1+i),.04,.94,.46)
note(.4,4.6,0,level=.34,attack=2.35,decay=.19,band=[90,2300])
for i in range(24):
    start=i*.75
    note(start,1.35,[55,55,82.4,73.4][(i//2)%4],level=.19,decay=1.94)
    note(start,.19,124,39,.2,.005,11)
for j in range(8):
    note(5+j*.35,.49,880*2**(j/12),level=.048,attack=.004,decay=10,pan=(-1)**j*.45)
for start in [5,6,7.21,8,9.12,10.54,12.96,14.42,16.5]:
    note(start,.48,158,47,.23,.004,9)
    note(start,.28,0,level=.18,attack=.012,decay=15,band=[440,3700])
note(9.1,2.28,0,level=.13,attack=.26,decay=.59,band=[3600,11000])
for j in range(94):
    note(9.12+rng.random()*1.63,.045,0,level=.115,attack=.002,decay=76,pan=rng.uniform(-.8,.8),band=[2700,9500])
for i,f in enumerate([220,329.63,440,493.88,659.25]):
    note(16.48+.056*i,1.56,f,level=.092,attack=.15,decay=.96,pan=(i-2)*.29)
audio[-24000:]*=np.linspace(1,0,24000)[:,None]
with wave.open('proofs/score.wav','wb') as out:
    out.setparams((2,2,rate,0,'NONE','NONE'))
    out.writeframes((np.tanh(audio*1.53)*31000).astype('<i2').tobytes())
