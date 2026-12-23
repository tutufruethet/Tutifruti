import json, numpy as np, soundfile as sf, librosa
S0=150.35; R=json.load(open('engine/roto.json')); TIP=[4,8,12,16,20]; MCP=[2,5,9,13,17]; n=R['n']; pr=[]
for h in 'ab':
    U=np.array(R[h]['uv'])
    for f in range(5):
        s=-(U[:,TIP[f],1]-U[:,MCP[f],1]); o=np.zeros(n)
        for i in range(n): w=s[max(0,i-14):i+15]; lo,hi=w.min(),w.max(); o[i]=np.clip(((s[i]-lo)/(hi-lo)-.55)/.3,0,1) if hi-lo>.22 else 0
        on=np.where((o[1:]>.5)&(o[:-1]<=.5))[0]; pr+=[i/30 for i in on]
pr=np.array(sorted(pr)); act=np.array([np.exp(-((pr-t)/.045)**2).sum() for t in np.arange(0,n/30,1/60)]); g=lambda t: np.interp(t,np.arange(len(act))/60,act)
# visibilidade: as duas mãos na tela
y,sr=librosa.load('audio/pool_full.wav',sr=22050,mono=True,offset=S0-.5,duration=39); o=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256); t=librosa.onset.onset_detect(onset_envelope=o,sr=sr,hop_length=256,units='time',delta=.10); st=np.interp(t,np.arange(len(o))*256/sr,o); on=t-.5; k=(on>-.1)&(on<37); on,st=on[k],st[k]/np.median(st[k]); on[np.argmin(abs(on-.02))]=0.0
def warp(a,b,lo,hi): # DP: nó de roto p/ cada ataque
    T=on[(on>=a-.01)&(on<=b)]; W=np.clip(st[(on>=a-.01)&(on<=b)],.4,2.5); G=np.arange(lo,hi,1/60); D=np.full((len(T),len(G)),-1e9); B=np.zeros((len(T),len(G)),int); D[0]=g(G)*W[0]
    for i in range(1,len(T)):
        dt=T[i]-T[i-1]
        for j,x in enumerate(G):
            q0=np.searchsorted(G,x-dt*1.35); q1=np.searchsorted(G,x-dt*.68)
            if q1<=q0: continue
            p=G[q0:q1]; r=(x-p)/dt; s=D[i-1,q0:q1]-1.1*(r-1)**2*4*dt; m=int(np.argmax(s)); D[i,j]=s[m]+g(x)*W[i]; B[i,j]=q0+m
    j=int(np.argmax(D[-1])); P=[j]
    for i in range(len(T)-1,0,-1): j=B[i,j]; P.append(j)
    P=P[::-1]; r=G[P]; print('trecho %.1f-%.1f roto %.2f-%.2f ritmo %.2f-%.2f'%(a,b,r[0],r[-1],(np.diff(r)/np.diff(T)).min(),(np.diff(r)/np.diff(T)).max()),'ataques com dedo descendo: %d/%d'%((g(r)>.45).sum(),len(r))); return [[round(float(u),3),round(float(v),3)] for u,v in zip(T,r)]
W=dict(m0=warp(0,6.45,.4,13.6),m1=warp(19.2,23.6,.4,13.6),m3=warp(29.6,31.3,.4,13.6))
# notas tocadas: 3 alturas mais fortes por ataque
C=np.abs(librosa.cqt(y,sr=sr,hop_length=256,fmin=librosa.note_to_hz('A1'),n_bins=72)); cl=[]
for i,(a,s) in enumerate(zip(on,st)):
    f=int((a+.5)*sr/256); d=C[:,f+3:f+10].mean(1)-.8*C[:,max(0,f-5):max(1,f-1)].mean(1); k=[q for q in np.argsort(-d)[:4] if d[q]>.35*d.max()]; nx=on[i+1] if i+1<len(on) else a+2
    for q in k: m=33+int(q); m=69 if m==67 else m; v=float(np.clip(.45+.28*s,.3,1)); cl.append(dict(t=round((400+a) if a<36 else 113+a-36,3),m=m,v=round(v,2),d=round(float(min(1.6,(nx-a)*.95)),2),w='C',lead=1))
json.dump(sorted(cl,key=lambda q:q['t']),open('audio/clip.json','w')); json.dump(dict(warp=W,on=[round(float(q),3) for q in on]),open('engine/warp.json','w')); print(len(cl),'notas;',[q['m'] for q in cl if q['t']>429])
