"""Summarize the public Question 1 table. The counts refer only to this file."""
import csv
import hashlib
import io
import json
import sys
import urllib.request
from pathlib import Path

URL = ('https://raw.githubusercontent.com/znhoughton/Modeling/'
       '23b3d2c933d9b72ca7f57cbe66ef247551d0b9fd/Methods/Button%20Combinations/Data/question1_data.csv')
raw = Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(URL).read()
assert hashlib.sha256(raw).hexdigest() == '17e6f7fd76601ee61a54f1e449b77224be97371c43c63ab0b3d43aacee54b8cd'
rows = list(csv.DictReader(io.StringIO(raw.decode())))
assert len(rows) == 2577 and len({r['household_id'] for r in rows}) == 88
# These are concept-level crosswalks, including synonyms. Never infer exactly
# which string was recorded, the number of dogs, or how many knew a word.
concepts = {
    'play':'PLAY-ALL','outside':'GO OUTSIDE','bed':'GO TO BED','toy':'TOY-OTHER',
    'ball':'TOY-BALL','fetch':'PLAY-FETCH','tug':'PLAY-TUG','done':'ALL DONE',
    'treat':'TREAT-ALL','scratches':'SCRITCHES','okay':'OK','inside':'GO INSIDE',
    'park':'PLACE-PARK','letsgo':"LET'S GO",'puzzle':'TOY-PUZZLE','teddy':'TOY-STUFFED ANIMAL',
    'hide':'PLAY-HIDE & SEEK','hello':'HI','love':'LOVE YOU','paw':'TRICK-GIVE PAW',
    'train':'BEGIN TRAINING SESSION'
}
for key in 'walk water potty more food help cuddle settle later come yes wait ride home find brush bye look'.split():
    concepts[key] = key.upper()
result = {}
for key, concept in concepts.items():
    selected = [r for r in rows if r['concept'] == concept]
    assert selected
    result[key] = [concept,len({r['household_id'] for r in selected}),
                   sum(int(r['num_spont_button_press']) for r in selected)]
Path('dist/buttons.js').write_text('const BUTTONS = '+json.dumps(result,indent=2,sort_keys=True)+';\n')
print(len(result),'concepts')
