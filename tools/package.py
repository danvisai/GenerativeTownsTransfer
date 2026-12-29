"""Bundle offline exhibit, captioned player and the editable review package."""
import json
import base64
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
def standalone():
    """Inline the local files. External links still require a deliberate click."""
    directory = root / 'demo'
    page = (directory/'index.html').read_text(encoding='utf-8-sig')
    sheet = (directory/'style.css').read_text(encoding='utf-8-sig')
    page = page.replace('<link rel="stylesheet" href="style.css">', '<style>'+sheet+'</style>')
    frames = {file.stem:'data:image/webp;base64,'+base64.b64encode(file.read_bytes()).decode('ascii')
              for file in sorted((directory/'records').glob('*.webp'))}
    assert len(frames) == 98
    license = (directory/'vendor/THREE-LICENSE.txt').read_text(encoding='utf8')
    page = page.replace('</head>','<!--'+license+'--><script>const archiveFrames='+json.dumps(frames)+';</script></head>')
    def script(m):
        source=(directory/m[1]).read_text(encoding='utf-8-sig')
        source=source.replace('</script',r'<\/script')
        return '<script>\n'+source+'\n</script>'
    page = re.sub(r'<script src="([^"]+)"></script>',script,page)
    (root/'Riverside.html').write_text(page,encoding='utf8')
standalone()
srt = (root/'submission/Walkthrough.srt').read_text(encoding='utf8')
def seconds(t):
    h,m,s = t.replace(',','.').split(':')
    return int(h)*3600+int(m)*60+float(s)
cues = []
for block in re.split(r'\r?\n\r?\n',srt.strip()):
    n,interval,*lines = block.splitlines()
    start,end = map(seconds,interval.split(' --> '))
    assert start<end and (not cues or start>=cues[-1][1])
    cues.append([start,end,'\n'.join(lines)])
assert len(cues)==17 and 74<cues[-1][1]<=75
html = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Generative Towns · CHI 2027</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f6ef;color:#153d37;font:17px/1.5 'Segoe UI',sans-serif}
main{max-width:1180px;margin:0 auto;padding:48px 30px}header{font-weight:700;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ccd6ce;padding-bottom:20px}
header span{color:#9b421f;font-size:13px;letter-spacing:1.6px}h1{font-size:clamp(38px,4.6vw,64px);line-height:1.02;letter-spacing:-.052em;margin:0}h2{letter-spacing:-.7px;line-height:1.15;margin:0 0 16px}
section{display:grid;grid-template-columns:2fr 3fr;gap:36px;align-items:center;padding:44px 0;border-bottom:1px solid #ccd6ce}
section+section{align-items:start}video{width:100%;border-radius:16px;background:#133d39;box-shadow:0 10px 42px #1a302925}
p{color:#426059}a{color:#18574e;font-weight:600;text-underline-offset:4px}
.launch{display:inline-block;background:#174f44;color:white;border-radius:10px;padding:13px 20px;text-decoration:none}
a:hover{color:#a44720}.launch:hover{color:white;background:#287262}
small{display:block;padding-top:8px;color:#4a6860;font-size:14px}
ul{padding-left:20px;margin:0}li{margin-bottom:10px}footer{padding-top:22px;font-size:15px}
@media(max-width:850px){section{display:block}main{padding:20px}video,ul{margin-top:24px}}
</style></head><body><main>
<header>Generative Towns <span>CHI 2027 &nbsp; / &nbsp; INTERACTIVE DEMOS</span></header>
<section><div><h1>Can two roofs earn the same score?</h1><p>Explore Riverside, compare seven recorded methods and redesign one wing without disturbing its neighbors.</p>
<a href="Riverside.html" class="launch">Open the exhibit &nbsp; →</a>
<small>Offline · Use Chrome or Edge with WebGL 2</small></div>
<div><video controls playsinline preload="metadata" poster="submission/Riverside.png" src="submission/Walkthrough.mp4" aria-label="Silent walkthrough of Generative Towns"></video>
<small>75-second walkthrough &nbsp; · &nbsp; <a href="submission/Transcript.txt">Transcript</a> &nbsp; · &nbsp; <a href="submission/Walkthrough.srt" download>Closed captions</a></small></div></section>
<section><div><h2>Try it in two minutes</h2>
<p>Open <b>Model lab</b>, choose <b>U · 26 m</b> and start the one-wing challenge. Lower the west wall to 13 m. Then try a gable with a 12 m wall and a 2 m rise.</p>
<p>Both designs score 0.786. Which would you keep?</p>
<small>The 3D editor computes geometry locally. Neural predictions come from project recordings. No private weights are included.</small></div>
<div><h2>Review package</h2>
<ul><li><a href="SUBMISSION.md">Submission checklist and PCS copy</a> · <a href="https://chi2027.acm.org/authors/interactive-demos/">Official call</a></li>
<li><a href="output/pdf/Proposal-preview.pdf">Proposal preview</a> · <a href="submission/ACM-source.zip" download>ACM LaTeX source</a> · <a href="submission/Abstract.txt">Abstract</a></li>
<li><a href="submission/Riverside.png">Promotional still</a> · <a href="output/pdf/Floor-plan.pdf">Floor plan</a> · <a href="submission/Walkthrough.mp4" download>Walkthrough MP4</a></li>
<li><a href="README.md">Booth guide, optional model setup and evidence notes</a></li></ul>
<p>Submit by January 21, 2027, Anywhere on Earth. Verify the authors and publication history, compile the ACM source and check accessibility before upload.</p></div></section>
<footer>Working draft &nbsp; / &nbsp; No material has been submitted to PCS.</footer>
</main><script>const track=document.querySelector('video').addTextTrack('captions','English','en');
for(const cue of __CUES__)track.addCue(new VTTCue(...cue));track.mode='showing';</script></body></html>"""
(root/'START.html').write_text(html.replace('__CUES__',json.dumps(cues).replace('<','\\u003c')),encoding='utf8')
def make(target,files,base):
    with ZipFile(root/target,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for f in sorted(files):
            if f.is_file() and '__pycache__' not in f.parts:
                z.write(f,f.relative_to(base).as_posix())
    with ZipFile(root/target) as z:
        assert z.testzip() is None
        print(target,len(z.namelist()),(root/target).stat().st_size)
make('submission/ACM-source.zip',(root/'submission/ACM-source').glob('*'),root/'submission/ACM-source')
make('Riverside-offline.zip',(root/'demo').rglob('*'),root/'demo')
files=[root/k for k in ['README.md','SUBMISSION.md','START.html','Riverside.html']]
for n in ['demo','tools','output/pdf','submission']:
    files.extend((root/n).rglob('*'))
make('Generative-Towns-CHI-2027.zip',files,root)
