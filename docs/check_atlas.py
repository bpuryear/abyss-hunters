"""Check the research snapshot and optionally reconcile the reviewed crossing scorecard."""
import csv
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

def load(path):
    with path.open(encoding='utf-8',newline='') as source:
        return list(csv.DictReader(source))

here=Path(__file__).parent
register=load(here/'FLEET_REGISTER.csv')
atlas=load(here/'FLEET_ATLAS.csv')
assert len(atlas)==len(register)==279
for original,row in zip(register,atlas):
    assert all(row[k]==value for k,value in original.items()),original['family']
    assert row['example'] and row['cue'] and row['confidence']
    for link in (row['source'],row['date_url']):
        if link:
            url=urlsplit(link)
            assert url.scheme=='https' and url.hostname
    assert bool(row['date_lead'])==bool(row['date_url'])
    assert bool(row['model'])==row['stage'].endswith('crossing')
    if row['model']:
        assert row['selection']=='transit-'+row['model']
        assert float(row['length_m'])>0
        assert (row['source_PR']=='203')==(row['stage']=='Main crossing')
    elif row['batch']!='Audit':
        assert row['batch'].startswith(row['wave'].zfill(2))
assert Counter(r['stage'] for r in atlas)=={
    'Main crossing':12,'Review crossing':76,'Earlier art':8,'Proposed':175,'Roster study':8}
assert sum(bool(r['date_url']) for r in atlas)==129
models={r['model']:r for r in atlas if r['model']}
assert len(models)==88
assert sum(r['scheduled_actor']!='-' for r in models.values())==10
assert models['flower']['family']=='Flower corvette' and models['sloop']['family']=='Flower sloop'
batches=Counter(r['batch'] for r in atlas if r['batch'][0].isdigit())
assert max(batches.values())<=5 and sum(batches.values())==183
if len(sys.argv)>1:
    scores=load(Path(sys.argv[1]))
    assert len(scores)==len(models) and {r['model'] for r in scores}==models.keys()
    for score in scores:
        row=models[score['model']]
        for field in ('selection','name','year','length_m','scheduled_actor','scheduled_name'):
            assert row[field]==score[field],(score['model'],field)
        assert row['source_PR']==('228' if score['source_PR']=='yard' else score['source_PR'])
print(len(atlas),'families,',len(models),'crossings,',len(batches),'candidate batches')
