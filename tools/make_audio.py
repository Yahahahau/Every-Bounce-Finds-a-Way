"""Makes the songs, covers and glitch sound of the public build from nothing (numpy + ffmpeg). Run from the repo root: python3 tools/make_audio.py"""
import numpy as np, subprocess, base64, os, sys
SR=44100; rng=np.random.default_rng(7); out=sys.argv[1] if len(sys.argv)>1 else '.'
os.makedirs(out+'/music',exist_ok=True)
hz=lambda n:440*2**(n/12)
def lp(x,f):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(q/f)**4)**.5,len(x))
def hp(x,f): return x-lp(x,f)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def ep(n,l,v):
    t=np.arange(int(l*SR))/SR; f=hz(n); return v*np.sin(2*np.pi*f*t+1.5*np.exp(-t*5)*np.sin(2*np.pi*f*t)+.25*np.exp(-t*14)*np.sin(2*np.pi*7*f*t))*env(len(t),.004,l*.42)
def pluck(n,l,v):
    t=np.arange(int(l*SR))/SR; f=hz(n); return v*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*16))*env(len(t),.003,.22)
def bass(n,l,v):
    t=np.arange(int(l*SR))/SR; f=hz(n); return v*np.tanh(1.6*np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.minimum(1,t/.008)*np.minimum(1,(l-t)/.03)
def kick(v):
    t=np.arange(int(.32*SR))/SR; return v*np.sin(2*np.pi*(46*t+7*(1-np.exp(-t*32))))*np.exp(-t*11)
def snare(v):
    n=int(.22*SR); t=np.arange(n)/SR; return v*(.75*hp(rng.standard_normal(n),1400)*np.exp(-t*20)*.4+.5*np.sin(2*np.pi*185*t)*np.exp(-t*26))
def hat(v):
    n=int(.06*SR); t=np.arange(n)/SR; return v*hp(rng.standard_normal(n),7000)*np.exp(-t*75)*.4
def song(name,bpm,chords,mel,swing,bars=32):
    B=60/bpm; N=int(bars*4*B*SR); L=np.zeros(N+SR*3); R=L.copy()
    def put(x,t,p=0):
        i=int(round(t*SR)); L[i:i+len(x)]+=x*(1-p)**.5; R[i:i+len(x)]+=x*(1+p)**.5
    for b in range(bars):
        t0=b*4*B; ch=chords[b%len(chords)]; full=b>=4 and not 16<=b<18
        for k,n in enumerate(ch[1:]): put(ep(n,B*3.4,.085),t0+k*.012,(k-1.5)*.25); put(ep(n,B*1.2,.05),t0+B*2.5+swing*B,(1.5-k)*.25)
        if b>=2:
            for q,l,v in((0,1.4,.3),(1.5,.45,.2),(2.5,1.2,.26)): put(bass(ch[0],l*B,v),t0+(q+(swing if q%1 else 0))*B)
        if full or b>=2:
            for q in((0,1.75,2.5) if b%2 else (0,2.5)): put(kick(.75 if q==0 else .55),t0+q*B)
        if full:
            put(snare(.5),t0+B); put(snare(.55),t0+3*B)
            for h in range(8): put(hat(.34 if h%2==0 else .2),t0+(h/2+(swing if h%2 else 0))*B,.3)
        if b>=8 and (b//4)%2==0 or b>=24 or 4<=b<8:
            for q,n in mel[(b%4)]: put(pluck(n,.7,.13),t0+(q+(swing if q%1==.5 else 0))*B,.35); put(pluck(n,.7,.045),t0+(q+.75)*B,-.6)
    L[:SR*3]+=L[N:N+SR*3]; R[:SR*3]+=R[N:N+SR*3]; x=np.stack([L[:N],R[:N]]) # tails fold back, so it loops without a seam
    x=np.stack([lp(c,9000) for c in x]); x+=.0025*rng.standard_normal(x.shape); x=np.tanh(x*1.35); x*=.65/abs(x).max(); write(x,f'{out}/music/{name}.mp3','128k')
def write(x,p,br):
    x=np.atleast_2d(x); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac',str(len(x)),'-i','-','-b:a',br,'-map_metadata','-1',p],input=x.T.astype(np.float32).tobytes(),check=True)
song('paper',88,[(-24,0,3,7,10),(-28,-4,0,3,7),(-21,-9,-5,-2,3),(-26,-2,2,5,10)],[[(0,12),(1.5,10),(2,7)],[(.5,7),(1.5,10),(3,3)],[(0,15),(1,12),(2.5,10)],[(.5,10),(2,5),(3,7)]],.1)
song('slingshot',104,[(-24,-5,0,3,7),(-31,-7,-4,0,8),(-28,-4,0,3,8),(-26,-2,2,5,10)],[[(0,7),(.5,10),(1.5,12),(2.5,10)],[(0,8),(1,7),(2,3),(3,0)],[(0,3),(.5,7),(1.5,12),(3,15)],[(0,14),(1,10),(2,5),(3,2)]],.04)
# covers, as SVG drawn by ImageMagick
for n,bg,sh in(('paper','#efe7d6',"fill '#2b2a4c' polygon 0,300 0,210 90,210 90,140 180,140 180,70 300,70 300,300 fill '#ff6b4a' circle 128,96 128,68"),('slingshot','#4b2fd6',"fill '#ffd23f' polygon 60,240 150,60 240,240 fill '#4b2fd6' circle 150,180 150,148 fill '#ff8fb0' circle 150,180 150,162")):
    subprocess.run(['convert','-size','300x300','xc:'+bg,'-draw',sh,'-quality','90',f'{out}/music/{n}.jpg'],check=True)
# glitch strip: blast 0-1.24, chop 1.24-1.74, hum 1.76-3.12, die 3.15-4.14
n=int(4.14*SR); t=np.arange(n)/SR; g=np.zeros(n); a=int(1.24*SR)
hold=lambda m,lo,hi:np.concatenate([np.full(rng.integers(lo,hi),rng.uniform(-1,1)*(rng.random()>.25)) for _ in range(m)])
s=np.sign(np.sin(2*np.pi*55*t[:a]))*.45+hold(9000,4,120)[:a]*.55; s*=np.repeat(rng.uniform(.6,1,a//1100+1),1100)[:a]; g[:a]=s
i0,i1=int(1.24*SR),int(1.74*SR); g[i0:i1]=g[3000:3000+i1-i0]*(np.sin(2*np.pi*13*t[:i1-i0])>.1)
i0,i1=int(1.76*SR),int(3.13*SR); u=t[:i1-i0]; g[i0:i1]=.5*np.sign(np.sin(2*np.pi*60*u))+.2*np.sin(2*np.pi*1860*u)+.3*(rng.random(len(u))>.9985)
i0=int(3.15*SR); u=t[:n-i0]; g[i0:]=np.sign(np.sin(2*np.pi*(210*u-88*u**2)))*np.exp(-u*1.9)*.8
write(np.tanh(lp(g,9500)*1.1)*.8,'/tmp/gs.mp3','96k')
open(out+'/glitch-sound.js','w').write('// Glitch strip made by tools/make_audio.py\nconst GLITCH_SND="'+base64.b64encode(open('/tmp/gs.mp3','rb').read()).decode()+'";\n')
