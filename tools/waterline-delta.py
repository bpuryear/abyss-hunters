"""Compare matched crest or --sweep output. Requires Pillow and NumPy."""
from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image

def load(path):
    record = json.loads((path / 'report.json').read_text())
    assert record['passed'] and not record['errors']
    return record

a,b = map(Path,sys.argv[1:])
old,new = load(a),load(b)
for k in ['fixture','viewport','economy','browser']:
    assert old[k] == new[k], k

def pixels(root,frame):
    return np.asarray(Image.open(root / frame['file']).convert('RGB'),dtype=np.int16)

def delta(first,second):
    change = np.abs(first-second)
    return dict(meanRGB=round(float(change.mean()),3),
                changedPercent=round(100*float((change.max(axis=2)>24).mean()),2))

pairs = []
last = None
for x,y in zip(old['frames'],new['frames'],strict=True):
    assert {k:v for k,v in x.items() if k not in ['sha256','tanPixels']} == {
        k:v for k,v in y.items() if k not in ['sha256','tanPixels']}, y['file']
    before,after = pixels(a,x),pixels(b,y)
    if last is not None:
        name,prev,updated = last
        pairs.append(dict(start=name,end=y['file'],original=delta(prev,before),revised=delta(updated,after)))
    last = y['file'],before,after
    if abs(y.get('delta',0))>.2:
        assert np.array_equal(before,after), y['file']
if 'delta' not in new['frames'][0]:
    # The two frames bracketing the switch are less than 1 ms apart.
    edges = [p for p,i,j in zip(pairs,new['frames'],new['frames'][1:])
             if i['wet'] != j['wet'] and 0 < j['t']-i['t'] < .001]
    assert len(edges)==1
    assert edges[0]['revised']['changedPercent'] < 5, edges
print(json.dumps(pairs,indent=2))
