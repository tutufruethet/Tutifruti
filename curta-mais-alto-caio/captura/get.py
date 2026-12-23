import json,subprocess,concurrent.futures as cf,struct,numpy as np,os
M={m['id']:m for m in map(json.loads,open('meta.jsonl'))}; pre=['79_19','80_70','22_08','23_08','13_14','13_15','79_70','113_19','104_19','105_29','09_01','40_10','22_04','23_04','13_09','35_17','16_35','13_04']
ids=[next((i for i in M if i.startswith(p+'-')),None) for p in pre]; ids=[i for i in ids if i]
def g(i):
    u='https://huggingface.co/datasets/codepawl/cmu-mocap-glb/resolve/main/'+(M[i]['files'].get('skeleton') or f'skeleton/{i}/{i}.glb'); subprocess.run(['curl','-sL','-m','60','-o',i.split('-')[0]+'.glb',u]); return i,M[i]['seconds'],os.path.getsize(i.split('-')[0]+'.glb')
with cf.ThreadPoolExecutor(6) as ex: 
    for r in ex.map(g,ids): print(r)
