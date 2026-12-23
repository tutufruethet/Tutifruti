# posiciona falas, alinha por caractere (CTC) -> palavras + visemas, e gera a trilha de voz
import sys, json, os; sys.path.insert(0,'audio'); from ev import *
import torchaudio.functional as AF, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
torch.set_num_threads(4); SR=48000
from edl import R as RT,TOTAL
def tighten(y,gap):
    h=480; r=librosa.feature.rms(y=y,frame_length=960,hop_length=h)[0]; q=r<np.percentile(r,92)*.075; o=[];i=0;cut=0;p=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            n=(j-i)*h
            if n>gap*SR and i>0 and j<len(q): a=i*h+int(gap*SR/2); b=j*h-int(gap*SR/2); o.append((p,a)); p=b; cut+=b-a
            i=j
        else: i+=1
    o.append((p,len(y))); f=int(.010*SR); z=y[o[0][0]:o[0][1]].copy()
    for a,b in o[1:]:
        s=y[a:b].copy(); u=np.linspace(0,1,f); z[-f:]=z[-f:]*(1-u)+s[:f]*u; z=np.concatenate([z,s[f:]])
    return z,cut/SR
# id, quem, tomada, inicio, legenda ('*palavra*' = destaque), na tela(lip sync), alvo LUFS, fim forçado
L=json.load(open('audio/lines.json'))
O={'a':(.85,.6,0),'á':(.95,.65,0),'â':(.6,.5,0),'ã':(.6,.5,0),'à':(.85,.6,0),'e':(.5,.75,0),'é':(.62,.8,0),'ê':(.42,.75,0),'i':(.26,.95,0),'í':(.3,1,0),'y':(.26,.9,0),'o':(.55,.2,.5),'ó':(.7,.3,.35),'ô':(.5,.18,.6),'õ':(.5,.2,.5),'u':(.26,.08,.85),'ú':(.3,.08,.85),'m':(0,.4,0),'b':(0,.4,0),'p':(0,.4,0),'f':(.1,.55,0),'v':(.1,.55,0)}
voz={'C':np.zeros((int(SR*(TOTAL+2)),)), 'L':np.zeros((int(SR*(TOTAL+2)),)), 'msg':np.zeros((int(SR*(TOTAL+2)),)), 'shout':np.zeros((int(SR*(TOTAL+2)),))}; out=[]; meter=pyln.Meter(SR)
_,V0,pr=emis(L[0]['take']); vocab=pr.tokenizer.get_vocab(); blank=vocab['<pad>']
for q in L:
    y,_=librosa.load(q['take'],sr=SR,mono=True); r=librosa.feature.rms(y=y,frame_length=960,hop_length=480)[0]; ix=np.where(r>r.max()*.022)[0]; a=max(0,ix[0]*480-int(.02*SR)); b=min(len(y),ix[-1]*480+int(.16*SR)); y=y[a:b]
    if q.get('cut'): y=y[int(q['cut'][0]*SR):int(q['cut'][1]*SR)]
    y,ct=tighten(y,q.get('gap',.16))
    if q.get('rate',1)!=1: y=librosa.effects.time_stretch(y,rate=q['rate'])
    y=sosfilt(butter(2,85,'high',fs=SR,output='sos'),y) if q['who']=='C' else y.copy(); n=int(.012*SR); y[:n]*=np.linspace(0,1,n); y[-int(.06*SR):]*=np.linspace(1,0,int(.06*SR))
    # compressor suave
    env=np.abs(y); k=np.exp(-1/(.012*SR)); from scipy.signal import lfilter; e=lfilter([1-k],[1,-k],env)+1e-6; th=np.percentile(e,75); g=np.where(e>th,(e/th)**(-.42),1) if q['who']=='C' else np.ones_like(e); # voz da Lia: sem nenhum tratamento
    y=y*lfilter([1-k],[1,-k],g)
    yy=np.pad(y,(0,max(0,int(.45*SR)-len(y)))); ld=meter.integrated_loudness(yy) if len(yy)>.41*SR else -23; ld=ld if np.isfinite(ld) else -23; y=y*10**((q.get('lufs',-19)-ld)/20)
    d=len(y)/SR; t0=q['t'] if 't' in q else q['end']-d
    sf.write('audio/_tmp.wav',y/np.abs(y).max()*.8,SR); w,em,_=emis('audio/_tmp.wav'); txt=norm(q.get('say',q['cap'].replace('*',''))); ids=[]; idx=[]
    for i,ch in enumerate(txt):
        c='|' if ch==' ' else ch
        if c in vocab: ids.append(vocab[c]); idx.append(i)
    al,sc=AF.forced_align(em[None],torch.tensor([ids]),blank=blank); sp=AF.merge_tokens(al[0],sc[0].exp(),blank=blank); fr=d/em.shape[0]
    ch=[(txt[idx[i]],s.start*fr,s.end*fr) for i,s in enumerate(sp)]
    N=int(np.ceil(d*30))+2; vis=np.zeros((N,3)); wt=np.zeros(N); vis[:,1]=.5
    for i,(c,s,e) in enumerate(ch):
        if c==' ': continue
        e2=max(e,min((ch[i+1][1] if i+1<len(ch) else e+.08), s+.16)); v=O.get(c,(.22,.55,0)); f0_,f1_=int(s*30),max(int(s*30)+1,int(np.ceil(e2*30)))
        for f in range(f0_,min(f1_,N)): vis[f]=v
    rr=librosa.feature.rms(y=y,frame_length=1600,hop_length=1600)[0]; rr=np.interp(np.arange(N)*1600,np.arange(len(rr))*1600,rr); en=np.clip(rr/(np.percentile(rr,85)+1e-6),0,1.25); vis[:,0]*=np.clip(en*1.25,0,1.15); ker=np.array([.25,.5,.25]); vis=np.stack([np.convolve(vis[:,j],ker,'same') for j in range(3)],1)
    # palavras p/ legenda
    caps=q['cap'].split(); says=txt.split(); words=[]; starts=[]; cur=0; ws=[]
    for i,(c,s,e) in enumerate(ch):
        if c==' ': 
            if ws: words.append((ws[0][1],ws[-1][2])); ws=[]
        else: ws.append((c,s,e))
    if ws: words.append((ws[0][1],ws[-1][2]))
    mp=q.get('map')  # quantas palavras faladas por palavra de legenda
    if mp: 
        w2=[]; k=0
        for m in mp: w2.append((words[k][0],words[k+m-1][1])); k+=m
        words=w2
    assert len(words)==len(caps),(q['id'],len(words),len(caps),says,caps)
    out.append(dict(id=q['id'],who=q['who'],t0=round(t0,3),t1=round(t0+d-.1,3),cam=q.get('cam',False),vis=[[round(float(x),3) for x in v] for v in vis],words=[dict(w=c,s=round(t0+a,3),e=round(t0+b,3)) for c,(a,b) in zip(caps,words)],nocap=q.get('nocap',False)))
    s=int(RT(t0)*SR); bus=voz[q.get('bus',q['who'])]; bus[s:s+len(y)]+=y; print(q['id'],'%.2f-%.2f'%(t0,t0+d),q['take'].split('/')[-1],'cortou %.2fs'%ct,flush=True)
json.dump(out,open('audio/voice.json','w')); np.savez('audio/voz.npz',**{k:v.astype(np.float32) for k,v in voz.items()})
