"""Makes glitch-sound.js from nothing (numpy + ffmpeg). Run from the repo root: python3 tools/make_glitch.py"""
import numpy as np, subprocess, base64, sys
SR=44100; rng=np.random.default_rng(7); out=sys.argv[1] if len(sys.argv)>1 else '.'
def lp(x,f):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(q/f)**4)**.5,len(x))
def write(x,p,br):
    x=np.atleast_2d(x); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac',str(len(x)),'-i','-','-b:a',br,'-map_metadata','-1',p],input=x.T.astype(np.float32).tobytes(),check=True)
# glitch strip: blast 0-1.24, chop 1.24-1.74, hum 1.76-3.12, die 3.15-4.14
n=int(4.14*SR); t=np.arange(n)/SR; g=np.zeros(n); a=int(1.24*SR)
hold=lambda m,lo,hi:np.concatenate([np.full(rng.integers(lo,hi),rng.uniform(-1,1)*(rng.random()>.25)) for _ in range(m)])
s=np.sign(np.sin(2*np.pi*55*t[:a]))*.45+hold(9000,4,120)[:a]*.55; s*=np.repeat(rng.uniform(.6,1,a//1100+1),1100)[:a]; g[:a]=s
i0,i1=int(1.24*SR),int(1.74*SR); g[i0:i1]=g[3000:3000+i1-i0]*(np.sin(2*np.pi*13*t[:i1-i0])>.1)
i0,i1=int(1.76*SR),int(3.13*SR); u=t[:i1-i0]; g[i0:i1]=.5*np.sign(np.sin(2*np.pi*60*u))+.2*np.sin(2*np.pi*1860*u)+.3*(rng.random(len(u))>.9985)
i0=int(3.15*SR); u=t[:n-i0]; g[i0:]=np.sign(np.sin(2*np.pi*(210*u-88*u**2)))*np.exp(-u*1.9)*.8
write(np.tanh(lp(g,9500)*1.1)*.8,'/tmp/gs.mp3','96k')
open(out+'/glitch-sound.js','w').write('// Glitch strip made by tools/make_glitch.py\nconst GLITCH_SND="'+base64.b64encode(open('/tmp/gs.mp3','rb').read()).decode()+'";\n')
