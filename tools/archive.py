"""Build synchronized offline views from the research team's own screen recording."""
from pathlib import Path
import sys, cv2
src = Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads/Generative towns/pipeline_demos_side_by_side.mp4'
out=Path(__file__).resolve().parents[1]/'demo'/'records'
out.mkdir(exist_ok=True)
v=cv2.VideoCapture(str(src))
assert v.get(3)==2880 and v.get(4)==664 and v.get(5)==25
for key,start,end in [('L',30,51),('U',60,83)]:
    v.set(1,start*25)
    for n in range(49):
        target=round(25*(start+n*(end-start)/48))
        while v.get(1)<target: assert v.grab()
        ok,frame=v.read()
        assert ok
        assert cv2.imwrite(str(out/f'{key}{n}.webp'),frame[88:660,1140:1920],[cv2.IMWRITE_WEBP_QUALITY,89])
