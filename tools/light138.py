"""Compare lossless game captures. The two rectangles exclude the hull and UI."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

def measure(path,speed):
    frames=[]
    for i in range(9):
        with Image.open(path/f'{speed}-{i:02d}.png') as im:
            assert im.size==(630,450)
            frames.append(np.asarray(im.convert('L'),dtype=float))
    # Ignore the hull, sky opening and top 70 pixels of surface reflections.
    water=np.concatenate([np.stack(frames)[:,70:166],np.stack(frames)[:,340:435]],axis=1)
    delta=np.abs(np.diff(water,axis=0))
    return dict(meanAbsChange=float(delta.mean()),aboveTenPerFrame=float((delta>10).sum()/8),
                oneSecondChange=float(np.abs(water[4:]-water[:-4]).mean()))

if __name__=='__main__':
    result={}
    for name in ['before','after']:
        base=Path('docs/evidence/core138')/name
        manifest=json.loads((base/'drift.json').read_text())
        assert manifest['pass'] and not manifest['errors']
        result[name]={str(s):measure(base,s) for s in [0,9]}
    print(json.dumps(result,indent=2))
