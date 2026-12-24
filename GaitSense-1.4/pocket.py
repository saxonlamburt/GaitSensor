"""Offline replay of MotionSense public data. Pass data/A_DeviceMotion_data.zip."""
import io,json,sys,subprocess,zipfile
import numpy as np
import pandas as pd
from pathlib import Path
src=Path(__file__).parent
child=subprocess.Popen(['node',str(src/'replay.cjs'),'-'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
with zipfile.ZipFile(sys.argv[1]) as z:
 for a in ('sit_13','std_14','wlk_15','jog_16'):
  parts=[]
  for subject in range(1,25):
   data=pd.read_csv(io.BytesIO(z.read(f'A_DeviceMotion_data/{a}/sub_{subject}.csv'))).values
   samples=np.c_[np.arange(len(data))*.02,9.80665*(data[:,4:7]+data[:,10:13]),data[:,7:10]]
   print(json.dumps([a,subject,samples.round(7).tolist()],allow_nan=False),file=child.stdin,flush=True)
   _,_,info=json.loads(child.stdout.readline());parts.append(info)
  t=pd.DataFrame(parts)
  print(a,len(t),'segments | seconds', t.total.sum()*.02, '1.1 steps',t.old.sum() if t.old.notna().any() else '-', '1.2 steps',t.steps.sum(), 'moving time fraction',round(t.moving.sum()/t.total.sum(),4),flush=True)
child.stdin.close()
assert child.wait()==0
