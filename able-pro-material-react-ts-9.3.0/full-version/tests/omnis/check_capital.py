"""Explicit pinned consumer compatibility; no Capital source modifications."""
import json
import os
from pathlib import Path
import subprocess
import sys
from datetime import date
root = Path(os.environ['OMNIS_CAPITAL_CHECKOUT']).resolve()
assert subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip() == '827b4957ea9ff5ea3d88566600d1afa7a8ef1e4b'
subprocess.run(['git','-C',str(root),'diff','--exit-code','HEAD','--','src'],check=True,capture_output=True)
sys.path.insert(0,str(root/'src'))
from omnis_capital.governance_store import GovernanceStore
from omnis_capital.integrations_v2 import read_report
p=Path(__file__).resolve().parents[2]/'src/integrations/omnis/__fixtures__/viability-v2.synthetic.json'
store=GovernanceStore(); today=date(2026,11,29)
try:
    admin=store.bootstrap_admin('synthetic-admin',date(2027,1,1))
    token=store.create_actor(admin,'synthetic-dashboard',['viewer'],['synthetic-ol'],date(2027,1,1),today=today)
    result=read_report(json.loads(p.read_text()),store,token,today=today)
    assert str(result['payload']['minimum_dscr']) == '0.511'
    assert result['commercial_status']=='HOLD' and not result['operational_authority']
    print('PASS: independent Dashboard fixture admitted by unchanged Capital v2 validator; 0.511/HOLD retained')
finally: store.close()
