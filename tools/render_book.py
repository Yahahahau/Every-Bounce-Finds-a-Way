#!/usr/bin/env python3
"""Draws the films of the handbook anew from the scenes in clips.js: book/<name>.mp4 and the still book/<name>.jpg.

    python3 tools/render_book.py all                       every film
    python3 tools/render_book.py aim,brake                 only these
    python3 tools/render_book.py all --edits studio-edits.json     with what was changed in the cutting room (#studio, "save as a file")
    --out DIR   where to (book/)      --size 960   width      --fps 60      --crf 28      --jobs 2

Needs playwright with chromium, and ffmpeg."""
import argparse,functools,http.server,json,os,shutil,subprocess,sys,tempfile,threading,time
from concurrent.futures import ProcessPoolExecutor
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
LAP=.3
def film(a):
    name,o=a
    from playwright.sync_api import sync_playwright
    port=serve();tmp=tempfile.mkdtemp();t0=time.time();err=[]
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        big=name.startswith('fa_');bw,bh=(1080,720) if big else (720,480)
        q=b.new_context(viewport={'width':bw,'height':bh},device_scale_factor=o['size']/bw).new_page();q.on('pageerror',lambda e:err.append(str(e.stack)[:400]));q.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None)
        if os.environ.get('FONT_HOOK'):sys.path.insert(0,os.environ['FONT_HOOK']);import fonts;fonts.use(q)
        q.goto(f'http://127.0.0.1:{port}/index.html#render');q.wait_for_function('window.Film&&Film.ready');q.evaluate('Film.ready');q.evaluate('([k,d])=>{Film.load(k);CLIP.dpr=d;CLIP.css=1}',[o['edits'],o['size']/bw])
        q.evaluate('n=>{Film.begin(n)}',name);bad=q.evaluate('Film.F.err')
        if bad:b.close();shutil.rmtree(tmp);return name,'FAIL '+bad,err[:2]
        N=round(q.evaluate('Film.F.total')/60*o['fps']);per=round(60/o['fps']);N=min(N,o['max'] or N)
        for i in range(N):q.evaluate('n=>{for(let i=0;i<n;i++)Film.next()}',per);q.screenshot(path=f'{tmp}/{i:05d}.jpg',type='jpeg',quality=93)
        state=q.evaluate('({st:CLIP.G.st,deaths:CLIP.G.deaths,hand:Film.F.marks.length,at:[CLIP.G.ball.x|0,CLIP.G.ball.y|0]})');b.close()
    f,L=o['fps'],round(LAP*o['fps']);out=os.path.join(o['out'],name);crf=o['crf']
    subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-framerate',str(f),'-start_number',str(L),'-i',f'{tmp}/%05d.jpg','-framerate',str(f),'-i',f'{tmp}/%05d.jpg','-filter_complex',f'[1:v]trim=end_frame={L},setpts=PTS-STARTPTS+{N-2*L}/{f}/TB[b];[0:v][b]xfade=transition=fade:duration={LAP}:offset={(N-2*L)/f:.5f}','-c:v','libx264','-profile:v','high','-crf',str(crf),'-preset','slow','-pix_fmt','yuv420p','-an','-movflags','+faststart',out+'.mp4'],check=True)
    subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',out+'.mp4','-frames:v','1','-vf','scale=720:-2','-q:v','4',out+'.jpg'],check=True);shutil.rmtree(tmp)
    return name,state,err[:2],os.path.getsize(out+'.mp4')//1024,round(time.time()-t0)
if __name__=='__main__':
    P=argparse.ArgumentParser();P.add_argument('names');P.add_argument('--edits');P.add_argument('--out',default=os.path.join(ROOT,'book'));P.add_argument('--size',type=int,default=960);P.add_argument('--fps',type=int,default=60,choices=[30,60]);P.add_argument('--crf',type=int,default=28);P.add_argument('--jobs',type=int,default=2);P.add_argument('--max',type=int,default=0);a=P.parse_args();o=vars(a);o['edits']=json.load(open(a.edits)) if a.edits else {'all':{},'c':{}};os.makedirs(a.out,exist_ok=True)
    import re;ids=re.findall(r'(?<![\w.])([a-z]\w*):\{(?:\.\.\.)?(?:sec|ROAD)',open(os.path.join(ROOT,'clips.js')).read().split('CLIP.clips={')[1])+['spikes','pops','saw','rail','orbit','press','laser','spin','mines','flow','hole','flood','door','timer','lock','warp']
    names=ids if a.names=='all' else a.names.split(',');fail=0
    with ProcessPoolExecutor(a.jobs) as E:
        for r in E.map(film,[(n,o) for n in names]):print(*r,flush=True);fail+=isinstance(r[1],str)
    sys.exit(bool(fail))
