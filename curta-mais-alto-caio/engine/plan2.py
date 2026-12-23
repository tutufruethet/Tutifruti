# decide que blocos mudaram desde a v2: falas diferentes + tudo depois de 169,5 s
import json,sys; sys.path.insert(0,'audio'); from edl import R,TOTAL; import shutil,os
o={v['id']:v for v in json.load(open('audio/voice_anterior.json'))}; n={v['id']:v for v in json.load(open('audio/voice.json'))}; S=set()
for k in set(o)|set(n):
    if o.get(k)==n.get(k): continue
    for v in (o.get(k),n.get(k)):
        if v: a=R(v['t0'])-.4; b=R(v['t0'])+v['t1']-v['t0']+.6; S|=set(range(int(a*30)//150,int(b*30)//150+1))
T=round(TOTAL*30); L=[i for i in range(0,(T+149)//150) if i in S or (i+1)*150>5085]; K=[i for i in range(0,(T+149)//150) if i not in L]
for i in K: shutil.copy(f'seg_v2/{i*150:04d}.mp4',f'seg/{i*150:04d}.mp4')
open('seg/todo','w').write('\n'.join(str(i*150) for i in L)+'\n'); print('reaproveita',K,'\nrenderiza',L,'quadros',T)
