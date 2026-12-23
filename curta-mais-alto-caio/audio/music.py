# Trilha original "Fita Zero" — partitura em código -> bus de áudio + score.json p/ animar as teclas
import numpy as np, soundfile as sf, json, glob, os, re
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
import sys; sys.path.insert(0,'audio'); from edl import R as RT,Rs,TOTAL
SR=48000; N=int(SR*(TOTAL+2)); rng=np.random.default_rng(7)
NM={'C':0,'Cs':1,'C#':1,'D':2,'Ds':3,'D#':3,'E':4,'F':5,'Fs':6,'F#':6,'G':7,'Gs':8,'A':9,'As':10,'A#':10,'B':11}
def load(pat):
    out={}
    for p in glob.glob(pat):
        m=re.match(r'([A-G][s#]?)(\d)(v\d+)?\.',os.path.basename(p))
        if m: out[NM[m[1]]+12*(int(m[2])+1)]=p
    return out
PV={v:load(f'node_modules/@audio-samples/piano-velocity{v}/audio/*.ogg') for v in (4,8,12,15)}
BS=load('node_modules/tonejs-instrument-bass-electric-mp3/*.mp3'); GT=load('node_modules/tonejs-instrument-guitar-electric-mp3/*.mp3')
cache={}
def samp(bank,key,midi):
    k=(key,midi)
    if k in cache: return cache[k]
    r=min(bank,key=lambda q:abs(q-midi)); x,sr=sf.read(bank[r],always_2d=True); x=x[:sr*14]
    if x.shape[1]==1: x=np.repeat(x,2,1)
    ratio=2**((midi-r)/12)*sr/SR; n=int(len(x)/ratio); idx=np.arange(n)*ratio; i=np.clip(idx.astype(int),0,len(x)-2); f=(idx-i)[:,None]
    y=x[i]*(1-f)+x[i+1]*f
    e=np.abs(y).max(1); st=int(np.argmax(e>e.max()*.02)); y=y[max(0,st-40):]; cache[k]=y.astype(np.float32); return cache[k]
bus={b:np.zeros((N,2),np.float32) for b in ('caio','lia','bass','gtr','solo','c2')}
score=[]
def put(b,t,y,g): 
    s=int(Rs(t)*SR); 
    if s<0: y=y[-s:]; s=0
    n=min(len(y),N-s)
    if n>0: bus[b][s:s+n]+=y[:n]*g
def piano(t,m,v,d,who='C',b=None,log=True,rel=.18):
    v=min(1,max(.02,v)); lay=[4,8,12,15]; pos=min(2.999,v*3.0); i=int(pos); f=pos-i
    L=d+rel+.05; n=int(L*SR); y=np.zeros((n,2),np.float32)
    for q,w in ((lay[i],1-f),(lay[min(3,i+1)],f)):
        s=samp(PV[q],q,m)[:n]; y[:len(s)]+=s*w*{4:3.2,8:1.9,12:1.2,15:.85}[q]
    e=np.ones(n); k=int(d*SR); e[k:]=np.exp(-np.arange(n-k)/SR/(rel/3)); y*=e[:,None]
    put(b or ('lia' if who=='L' else 'caio'),t+rng.normal(0,.002),y,(.06+.94*v**1.25))
    if log: score.append(dict(t=round(t,3),m=m,v=round(v,3),d=round(d,3),w=who))
def bassn(t,m,v,d):
    y=samp(BS,'b',m)[:int((d+.08)*SR)].copy(); k=int(d*SR); 
    if len(y)>k: y[k:]*=np.linspace(1,0,len(y)-k)[:,None]
    put('bass',t,y,v)
def gtr(t,notes,v,d,strum=.011,mute=False):
    for i,m in enumerate(notes):
        y=samp(GT,'g',m)[:int((d+.1)*SR)].copy(); k=int(d*SR)
        if mute: y*=np.exp(-np.arange(len(y))/SR/.07)[:,None]
        elif len(y)>k: y[k:]*=np.linspace(1,0,len(y)-k)[:,None]
        put('gtr',t+i*strum,y,v*(.8+.2*rng.random()))
B=.6; BAR=2.4; T0=25.6-BAR*11   # compassos: T0=-0.8
bar=lambda n:T0+BAR*n
# acordes sem sol4 (67) no piano do Caio
CH={'F':dict(b=29,lh=[41,48],rh=[57,60,64],arp=[53,60,64,60,57,60,65,64],g=[53,57,60,64]),
    'C':dict(b=36-12+0,lh=[36,43],rh=[60,64,72],arp=[52,60,64,62,55,60,64,60],g=[52,55,60,64]),
    'Am':dict(b=33,lh=[45,52],rh=[60,64,69],arp=[57,60,64,60,52,60,62,64],g=[52,57,60,64]),
    'G':dict(b=31,lh=[43,50],rh=[59,62,69],arp=[55,59,62,69,62,59,57,59],g=[50,55,59,62])}
CH['C']['b']=28+8 # C2=36
def soft(n,ch,v=.10,t0=0,t1=999,lh=True):
    c=CH[ch]; t=bar(n)
    
    for i,m in enumerate(c['arp']):
        q=t+i*.3
        if t0<=q<t1: piano(q,m,v*(1.15 if i%4==0 else .9),.5)
def groove(n,ch,pv=.42,bv=.5,gv=.16,t0=0,t1=999,pat='full'):
    c=CH[ch]; t=bar(n); ok=lambda q:t0<=q<t1
    for i,(q,m) in enumerate([(0,0),(.6,0),(.9,12),(1.2,0),(1.8,0),(2.1,7)]):
        if ok(t+q): bassn(t+q,c['b']+m,bv*(1 if i in(0,3) else .8),.26 if q!=0 else .5)
    for q in (.3,.9,1.5,2.1):
        if ok(t+q) and gv>0: gtr(t+q,c['g'],gv,.16)
    if pv>0:
        for q,v in ((0,1),(.9,.75),(1.5,.85),(2.1,.6)):
            if ok(t+q):
                for m in c['rh']: piano(t+q,m,pv*v,.42)
        if ok(t): [piano(t,m,pv*.9,1.1) for m in c['lh']]
        if ok(t+1.2): piano(t+1.2,c['lh'][0],pv*.8,.9)
# ---- PARTE 1
soft(0,'F',.085,t0=.05); soft(1,'C',.085); soft(2,'Am',.085)
for n,ch in ((3,'F'),(4,'C'),(5,'Am'),(6,'G'),(7,'F'),(8,'C')): groove(n,ch,.40,.5,.16)
soft(9,'Am',.075,t1=23.0); # 20.8 baixinho
bassn(20.8,33,.22,1.0); bassn(22.0,33,.2,.8)
def BIG(t,log=True):   # o acorde: dó aberto, sem o sol de cima
    for m in (24,36,43): piano(t,m,.95,2.35,log=False)
    for m in (48,52,55,64,72): piano(t,m,.98,2.35,log=log)
    for m in (60,76): piano(t,m,.7,2.35,log=False)
BIG(25.6); bassn(25.6,36,.85,1.2); bassn(26.8,36,.7,.5); bassn(27.4,35,.7,.5); gtr(25.6,[48,52,55,60,64],.42,1.1,.014)
for q in (26.5,26.8,27.1,27.4,27.7): gtr(q,[52,55,60,64],.24,.2)
for q,ms in ((26.5,(60,64,72)),(26.8,(62,65,74)),(27.1,(64,69,76)),(27.4,(62,65,74)),(27.7,(60,64,72))):
    for m in ms: piano(q,m,.82,.28)
for q in (26.5,27.1,27.7): piano(q,36,.7,.3); piano(q+.0,48,.7,.3)
# jogo: dó mi (Caio) sol (Lia)
def game(t,v=.55,vl=.5): piano(t,60,v,.75); piano(t+.6,64,v,.75); piano(t+1.2,67,vl,1.1,'L')
for i,(n,ch) in enumerate(((12,'Am'),(13,'F'),(14,'C'))):
    groove(n,ch,0,.36,.0); game(bar(n)+.6); c=CH[ch]; piano(bar(n),c['lh'][0],.25,2.2); gtr(bar(n),c['g'],.10+.02*i,.9,.03); gtr(bar(n)+1.2,c['g'],.08+.02*i,.9,.03)
# beijo 1: dó, mi, ... silêncio ... desastre
piano(35.8,60,.42,1.6); piano(36.4,64,.42,3.0)
for m in (47,48,49,50,52,53,54,60,61,62,63,65,66,71,72,73,74): piano(38.2+rng.random()*.03,m,.93,2.0,rel=.5)
# fim de ensaio: quase nada
piano(42.4,45,.05,4.0,log=False,rel=1.5); piano(42.7,64,.045,3.6,log=False,rel=1.5); piano(47.2,41,.045,3.0,log=False,rel=1.5)
# beijo 2
def solo(t,m,v,d,who): piano(t,m,v,d,who,b='solo',rel=1.2)
solo(54.4,60,.34,6.0,'C'); solo(55.0,64,.34,5.6,'C'); solo(55.6,67,.20,5.4,'L')
# ---- saídas: 10 compassos (210 -> 234)
D=lambda k:210+2.4*k
def arp(t,ch,v,n=8,st=.3,up=0):
    for i,m in enumerate(CH[ch]['arp'][:n]): piano(t+i*st,m+up,v*(1.15 if i%4==0 else .9),.55)
def comp(t,ch,pv,bv,gv,n=4):
    c=CH[ch]
    for q,m in ((0,0),(.9,12),(1.2,0),(2.1,7)): 
        if q<n*.6: bassn(t+q,c['b']+m,bv*(1 if q==0 else .8),.34)
    for q in (.3,.9,1.5,2.1):
        if gv>0 and q<n*.6: gtr(t+q,c['g'],gv,.15)
    for q,v in ((0,1),(.9,.75),(1.5,.85),(2.1,.6)):
        if pv>0 and q<n*.6: [piano(t+q,m,pv*v,.40) for m in c['rh']]
    if pv>0: [piano(t,m,pv*.85,1.1) for m in c['lh']]
arp(D(0),'F',.13); bassn(D(0),29,.30,1.1); bassn(D(0)+1.2,29,.26,1.0)            # andando
comp(D(1),'C',.17,.34,.07); comp(D(2),'Am',.24,.40,.11); arp(D(2),'Am',.12,up=12); comp(D(3),'G',.20,.36,.09,n=1)   # feira
arp(217.8,'F',.09,up=12); arp(D(4)+.0,'C',.085,n=4,st=.3,up=12); [piano(217.8,m,.10,2.6) for m in (41,48)]; [piano(D(4),m,.09,1.4) for m in (48,55)]   # cinema
for t,ms in ((221.4,(45,52,60)),(222.6,(64,)),(223.8,(41,48,60)),(225.0,(64,))): [piano(t,m,.11,1.5) for m in ms]   # ônibus
for t,ch,n in ((225.6,'F',4),(228.0,'Am',3)): comp(t,ch,.38,.52,.17,n)               # chuva
arp(225.6,'F',.26,up=12); arp(228.0,'Am',.26,n=6,up=12)
[piano(229.8,m,.20,2.2) for m in (36,48,55)]; piano(231.2,60,.30,3.0); piano(231.8,64,.30,2.6); piano(232.4,67,.34,2.0,'L')   # laje: dó, mi e o beijo é o sol
for m in (41,48,57): piano(232.4,m,.22,1.9)
# beijo do piano: o acorde inteiro abre no toque
solo(240.4,41,.12,3.0,'C'); solo(241.6,60,.10,2.6,'C'); solo(242.2,64,.09,2.2,'C')
for m,v in ((29,.30),(41,.30),(48,.26),(57,.24),(60,.24),(64,.26),(72,.16)): solo(243.3,m,v,4.4,'C')
solo(243.3,67,.34,4.4,'L'); solo(244.5,76,.10,2.6,'C'); solo(245.1,79,.12,2.4,'L')
# ---- lado da Lia: o mesmo tema, oco
for t,ms in ((300.0,(41,60)),(301.2,(64,)),(302.4,(48,60)),(304.2,(45,60)),(305.4,(64,)),(306.6,(43,59)),(307.8,(62,)),(309.0,(41,57)),(311.4,(45,60)),(312.6,(64,)),(313.2,(48,55,60)),(313.8,(64,))):
    for m in ms: solo(t,m,.15 if m<50 else .13,2.8,'C')
solo(314.1,67,.15,2.4,'L')
# ---- PARTE 2 (91-95 respiro grave; 96-101 show)
for t,m,v in ((90.4,45,.09),(91.0,60,.07),(91.6,64,.07),(93.4,41,.08),(94.0,60,.06),(94.6,64,.055)): piano(t,m,v,2.6,log=False,b='solo',rel=1.2)
for n,ch in ((40,'F'),(41,'C'),(42,'Am')): groove(n,ch,0,.52,.2,t0=95.9,t1=101.4)   # bar(40)=95.2
for n,ch in ((40,'F'),(41,'C'),(42,'Am')): soft(n,ch,.075,t0=95.9,t1=101.3,lh=False)
P2=[(114.1,60,.40,1.0),(114.7,64,.40,3.1)]
for t,m,v,d in P2: solo(t,m,v,d,'C')
solo(118.0,67,.52,3.6,'C')
# ---- encerramento no mar escuro
for t,m,v,d in ((500.5,29,.16,5.0),(500.5,41,.12,5.0),(501.9,60,.13,4.0),(502.7,64,.13,4.0),(503.6,57,.10,3.4),(505.0,33,.10,4.5),(505.0,45,.07,4.5)): solo(t,m,v,d,'C')
solo(509.4,67,.20,3.0,'L')   # ela responde
for m in (24,25,31,36): solo(511.0,m,.05,.5,'C')
# o mesmo acorde, por dentro da Lia: uma nota longa só
for m in (24,36,43,48,52,55,60,64,72,76): piano(76.6,m,.92,4.6,b='c2',log=False,rel=1.6)
bassn(76.6,36,.7,3.2); gtr(76.6,[48,52,55,60,64],.26,2.6,.02)
score+= [dict(t=76.6,m=m,v=.95,d=4.2,w='C') for m in (48,52,55,64,72)]
# ---- reverb (IR sintética) e mix de buses
def ir(d,br=5200,pre=.012):
    n=int(d*SR); x=rng.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*6.9/d)[:,None]; x=sosfilt(butter(1,br,'low',fs=SR,output='sos'),x,axis=0); x=sosfilt(butter(1,180,'high',fs=SR,output='sos'),x,axis=0); x=np.vstack([np.zeros((int(pre*SR),2)),x]); return x/np.sqrt((x**2).sum(0))
def rev(x,d,w,**k): 
    h=ir(d,**k); return np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in (0,1)],1)*w
def filt(x,f,kind): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x,axis=0)
P=bus['caio']+bus['lia']; P=P+rev(P,1.1,.16)
bassb=np.tanh(filt(bus['bass'],2600,'low')*1.6)*.55
g=bus['gtr']; g=np.tanh(filt(g,140,'high')*2.2)*.42; g=g*[.62,1.0]; g=g+rev(g,.9,.14)
so=bus['solo']; so=so+rev(so,3.4,.42,br=4200)
c2=bus['c2']; c2=c2+rev(c2,3.0,.34,br=4600)
np.savez('audio/buses.npz',c2=c2.astype(np.float32),piano=P.astype(np.float32),band=(bassb+g).astype(np.float32),solo=so.astype(np.float32))
json.dump(sorted(score,key=lambda n:n['t']),open('audio/score.json','w'))
print('notas',len(score),'sol4 do Caio antes do fim:',[n for n in score if n['m'] in (67,79) and n['w']=='C'])
m=P+bassb+g+so; print('pico',np.abs(m).max(), {k:float(np.abs(v).max()) for k,v in dict(P=P,b=bassb,g=g,s=so).items()}); 0 and sf.write('audio/music_test.wav',m/np.abs(m).max()*.9,SR)
