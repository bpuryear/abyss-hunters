"""Summarize paired28 timing logs with one vote per synchronized pair."""
from statistics import median
from pathlib import Path
import sys
pairs=[]
for log in sys.argv[1:]:
    samples=[]
    for line in Path(log).read_text().splitlines():
        fields=line.split()
        if len(fields)==4 and fields[1] in ('base','current'):
            samples.append(tuple(map(float,fields[2:])))
    if len(samples)!=16:
        raise ValueError(f'{log} contains {len(samples)} pairs')
    pairs.extend(samples)
    print(Path(log).name,'median paired change',round(median(b-a for a,b in samples),3))
print(len(pairs),'pairs,',sum(b<a for a,b in pairs),'faster')
print('Baseline median, candidate median, median paired change in ms per frame')
print(*(round(median(v),3) for v in ([a for a,b in pairs],[b for a,b in pairs],[b-a for a,b in pairs])))
