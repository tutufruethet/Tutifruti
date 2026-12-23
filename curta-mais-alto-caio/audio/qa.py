import sys; sys.path.insert(0,'audio'); from ev import *; from edl import R; import json; torch.set_num_threads(int(sys.argv[1])); part=int(sys.argv[2]); L={q['id']:q for q in json.load(open('audio/lines.json'))}
y,_=librosa.load('out/mix.wav',sr=16000,mono=True); V=json.load(open('audio/voice.json')); import soundfile as sf
for v in [q for q in V if len(sys.argv)<4 or q['id'] in sys.argv[3].split(',')][part::2]:
    a=R(v['t0']); b=a+v['t1']-v['t0']; f=f'audio/_q{part}.wav'; sf.write(f,y[int(max(0,a-.15)*16000):int((b+.2)*16000)],16000); q=L[v['id']]; w=q.get('say',q['cap'].replace('*','')); t=trans(f); c=cer(w,t); print(('ok ' if c<.25 else '?? ')+v['id'],'%.2f'%c,t,flush=True)
