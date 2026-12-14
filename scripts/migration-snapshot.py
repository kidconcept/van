"""Read-only, reproducible cutover from the pre-Supabase Git snapshot.
Run with python3 scripts/migration-snapshot.py <commit> from its root.
Print a JSON document to stdout. No credentials and no network calls.
"""
import csv
import json
import re
import subprocess
import sys
import uuid
from pathlib import Path

revision = sys.argv[1]
assert re.fullmatch('[0-9a-f]{40}', revision)
def key(section, label):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, 'https://kidconcept.github.io/van/' + section + '/' + label))

def read(path):
    return json.loads(Path(path + '.json').read_text())

def config(name):
    return read("config/" + name)

db = read("findings/database")
# Use the same canonical grouping and exact keys as the deployed browser.
groups = json.loads(subprocess.check_output(['node', '-e', """
const v=require('./vans.js'), d=require('./findings/database.json');
const rows=['review','pinned','trash'].flatMap(folder=>[
 ...v.groups(d,folder),
 ...d[folder].filter(r=>!v.qualifies(r)).map(row=>({
    folder,row,urls:[row.url],key:v.groupKey(row),keys:[v.groupKey(row)]
 }))
]);
console.log(JSON.stringify(rows));
"""]))
original = [r for bucket in ('review','pinned','trash') for r in db[bucket]]
by_url = {r['url']:r for r in original}
assert len(original) == len(by_url)
reports, galleries, fees, miles = [config(n) for n in
    ('vehicle-reports','vehicle-galleries','dealer-fees','driving-distances')]
vehicles = []
for g in groups:
    r = g['row']
    sources = [r] + [by_url[u] for u in g['urls'] if u != r['url']]
    vins = {s.get('vin') for s in sources if s.get('vin')}
    assert len(vins) <= 1
    research = {}
    for kind, data in [('report',reports),('gallery',galleries),('fees',fees)]:
        for alias in g['keys']:
            info = data['records'].get(alias) or data.get('unpriced',{}).get(alias)
            if info:
                assert kind not in research or research[kind] == {'checked_on':data['checked_on'],**info}
                research[kind] = {'checked_on':data['checked_on'],**info}
    place = r['location'].lower()
    if place in miles['distances']:
        research['route'] = {k:v for k,v in miles.items() if k!='distances'}
        research['route'].update(location=place, miles=miles['distances'][place])
    vehicles.append(dict(id=key('vehicles',g['key']),title=r['title'],year=int(r['year']),
        mileage=int(r['mileage']),location=r['location'],price=None if r['price'] in ('',None) else float(r['price']),
        vin=next(iter(vins),None),status=g['folder'],listings=sources,legacy_keys=g['keys'],research=research))
assert sorted(x['url'] for v in vehicles for x in v['listings']) == sorted(by_url)
assert len({v['vin'] for v in vehicles if v['vin']})==sum(bool(v['vin']) for v in vehicles)
for kind,data in [('report',reports),('gallery',galleries),('fees',fees)]:
    assert sum(kind in v['research'] for v in vehicles)==len(data['records'])+len(data.get('unpriced',{}))
assert {v['research']['route']['location'] for v in vehicles if 'route' in v['research']}==set(miles['distances'])
with open('trackers/sources.csv',newline='') as f:
    trackers=list(csv.DictReader(f))
assert len({r['id'] for r in trackers})==len(trackers)
# Preserve the legacy research logs as evidence, not duplicate vehicle listings.
for owner,docs in {'govplanet':['trackers/pending-auctions.md'], 'craigslist-radius-sacramento':['trackers/craigslist.md','findings/leads.md'],
                   'autotrader':['findings/README.md']}.items():
    entry=next(r for r in trackers if r['id']==owner)
    entry['archive']={p:Path(p).read_text() for p in docs}
suppliers=read('trackers/suppliers')
directory={s['name']:s for s in suppliers}
assert len(directory)==len(suppliers)
for s in suppliers:
    s['id']=key('metal-suppliers',s['name'])
findings=[]
for record in read('trackers/materials'):
    s=directory[record['name']]
    assert 'storefront' not in s
    s['storefront']={k:v for k,v in record.items() if k not in ('name','products')}
    for i,product in enumerate(record['products']):
        findings.append(dict(id=key('metal-findings',s['id']+'/'+str(i)),supplier_id=s['id'],
                             position=i,product=product))
assert len({f['id'] for f in findings})==len(findings)
print(json.dumps(dict(commit=revision,vehicles=vehicles,trackers=trackers,suppliers=suppliers,findings=findings),
    ensure_ascii=False,separators=(',',':')))
