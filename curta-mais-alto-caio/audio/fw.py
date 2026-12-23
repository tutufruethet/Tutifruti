# despedida: recorta a atuação triste convertida na voz nova, por palavra
import sys; sys.path.insert(0,'audio'); from ev import *; torch.set_num_threads(3); import soundfile as sf
for p in ('sad_0','sad_3'):
    f=f'audio/v3/vc_{p}.wav'; y,sr=librosa.load(f,sr=None); r=librosa.feature.rms(y=y,frame_length=1024,hop_length=240)[0]; v=r>r.max()*.05; s=[];st=None
    for i,q in enumerate(list(v)+[False]*1):
        if q and st is None: st=i
        if not q and st is not None: s.append([st*240/sr,i*240/sr]); st=None
    m=[]; 
    for a,b in s:
        if m and a-m[-1][1]<.30: m[-1][1]=b
        elif b-a>.12: m.append([a,b])
    for i,(a,b) in enumerate(m): z=y[int(max(0,a-.03)*sr):int((b+.10)*sr)]; o=f'audio/v3/fw_{p}_{i}.wav'; sf.write(o,z,sr); print(p,i,'%.2f-%.2f'%(a,b),trans(o))
