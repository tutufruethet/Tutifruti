import numpy as np, soundfile as sf, pyworld as pw, librosa, parselmouth
def vt(x,sr): # comprimento do trato vocal estimado pelos formantes
    s=parselmouth.Sound(x.astype(float),sr); f=s.to_formant_burg(max_number_of_formants=5,maximum_formant=5500); p=s.to_pitch(); T=[t for t in p.xs() if p.get_value_at_time(t)>0]; F=[np.nanmedian([f.get_value_at_time(k,t) for t in T]) for k in (1,2,3,4)]; return round(float(np.mean([(2*k-1)*35000/4/F[k-1] for k in (2,3,4)])),2),[int(q) for q in F]
x,sr=librosa.load('audio/user/fem.wav',sr=24000,mono=True); x=x.astype(np.float64); f0,t=pw.harvest(x,sr,f0_floor=90,f0_ceil=500); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr); v=f0[f0>0]; print('original f0 %.0f trato %s'%(np.median(v),vt(x,sr)))
for n,a,b in (('A',.88,.93),('B',.83,.90),('C',.79,.88)):
    k=np.arange(sp.shape[1]); w=np.stack([np.interp(k/b,k,s) for s in sp]); wa=np.stack([np.interp(k/b,k,s) for s in ap]); m=np.median(v); g=np.where(f0>0,m*a*(np.maximum(f0,1)/m)**.92,0); y=pw.synthesize(g,w,wa,sr); y=y/np.abs(y).max()*.8; sf.write(f'audio/v3/ref{n}.wav',y,sr); print(n,'f0 %.0f trato %s'%(m*a,vt(y,sr)))
x,sr=librosa.load('audio/user/masc.wav',sr=24000); print('masc trato',vt(x,sr))
