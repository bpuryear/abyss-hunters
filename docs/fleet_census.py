"""Usage: python3 fleet_census.py [Unit-Inventory.csv catalogo_completo_1985.json "French text files.zip"]"""
import csv
import json
import re
import sys
import zipfile
from collections import Counter
from pathlib import Path

def register():
    with Path(__file__).with_name('FLEET_REGISTER.csv').open(encoding='utf-8') as file:
        rows = list(csv.DictReader(file))
    names = {r['family'].strip().casefold() for r in rows}
    assert len(names) == len(rows) == 279
    assert Counter(r['status'] for r in rows) == {
        'New family': 250, 'Existing art': 8, 'Player art': 3, 'Roster only': 18}
    waves = Counter(int(r['wave']) for r in rows)
    assert [waves[w] for w in range(11)] == [8,12,25,21,30,41,29,16,29,45,23]
    assert Counter(r['role'] for r in rows if r['wave']=='1') == {'Submarine':6,'Escort':6}
    print('Abyss research families by wave', sorted(waves.items()))
    print('New families by role', Counter(r['role'] for r in rows if r['status']=='New family'))

def sea_power(inventory, atlas):
    with open(inventory, encoding='utf-8-sig') as file:
        entries = [r for r in csv.DictReader(file)
                   if r['category']=='vessels' and r['variant_provider']=='original']
    types = {r['unit_id']:r['unit_type'] for r in entries}
    assert all(types[r['unit_id']]==r['unit_type'] for r in entries)
    with open(atlas, encoding='utf-8-sig') as file:
        crosscheck = {r[0] for r in json.load(file)['units'] if r[2]=='v'}
    skip = {'all_assault_raft','sea_mine','usn_septar_qst-35','usn_septar_qst-35_small'}
    ships = {k:t for k,t in types.items() if t and k not in skip}
    assert set(ships) <= crosscheck
    assert (len(entries),len(types),len(ships)) == (3885,291,283)
    print('Sea Power shared IDs', Counter('civ_' if k.startswith('civ_') else t
                                          for k,t in ships.items()))
    stems = {(t,re.sub(r'(_\d{2}|_batch\d|_early|_late)+$','',k))
             for k,t in ships.items() if not k.startswith('civ_')}
    print('Non-civ_ stems by type', Counter(t for t,k in stems))
    assert len(stems)==215

def cold_waters(archive):
    with zipfile.ZipFile(archive) as z:
        files = [n for n in z.namelist() if n.startswith('override/language_en/vessel/')
                 and n.endswith('_description.txt')
                 and not re.search(r'/(biologic_|civ_oilrig_|civ_spar_rig_)',n)]
        labels = [('_ss' in n, re.search(rb'ShipClass=([^\r\n]+)',z.read(n))[1].strip())
                  for n in files]
    print('Cold Waters submarine / surface records', Counter(t for t,k in labels))
    print('Distinct labels within each group', Counter(t for t,k in set(labels)))
    assert (len(files), len(set(k for t,k in labels))) == (110,84)

if __name__=='__main__':
    register()
    if len(sys.argv)==4:
        sea_power(*sys.argv[1:3])
        cold_waters(sys.argv[3])
    elif len(sys.argv)!=1:
        raise SystemExit(__doc__)
