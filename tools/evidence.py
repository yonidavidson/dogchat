"""Count represented trials only, not missing rows or the authors' fitted model."""
import csv,io,json,hashlib,urllib.request,sys
from pathlib import Path
url='https://raw.githubusercontent.com/znhoughton/comprehension/dc31ba790b9528f809a1c13bfca08317ee494eb1/data/All_Observations_Combined.csv'
raw=Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(url).read()
assert hashlib.sha256(raw).hexdigest()=='c059654793f9b9fdfb8f781c40c1e40a52ff8fa5593cbf8477de2f10d8b2f499'
trials={}
for r in csv.DictReader(io.StringIO(raw.decode())):
    key=r['Source']
    info=[r['Experiment'],r['Dog'],r['Type'],r['Button']]
    row=trials.setdefault(key,(info,set()))
    assert row[0]==info
    row[1].add(r['Behavior'])
groups={}
for (_,_,kind,word),events in trials.values():
    counts=groups.setdefault(kind,{}).setdefault(word,[0,0,0,0])
    counts[0]+=1
    for i,target in enumerate(['Toy','Door','Food'],1):
        counts[i]+=int(target+'-Directed Behaviors' in events)
print(len(trials),groups)
Path('dist/study.js').write_text('const STUDY = '+json.dumps(groups,sort_keys=True,indent=2)+';\n')
