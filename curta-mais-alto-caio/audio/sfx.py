# foley sintetizado + ambientes
import numpy as np, soundfile as sf, librosa, glob
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; N=SR*122; rng=np.random.default_rng(3); B={k:np.zeros((N,2)) for k in ('fx','amb','arg','crowd','toc')}
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2): return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def hp(x,a,o=2): return sosfilt(butter(o,a,'high',fs=SR,output='sos'),x)
def add(b,t,y,g=1,pan=0): 
    s=int(t*SR); n=min(len(y),N-s); l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414; B[b][s:s+n,0]+=y[:n]*g*l; B[b][s:s+n,1]+=y[:n]*g*r
nz=lambda d: rng.normal(0,1,int(d*SR)); T=lambda d: np.arange(int(d*SR))/SR; dec=lambda d,k: np.exp(-T(d)*k)
def modal(d,fs,ks,gs): return sum(g*np.sin(2*np.pi*f*T(d)+rng.random()*6)*dec(d,k) for f,k,g in zip(fs,ks,gs))
def toc(): y=modal(.35,[172,318,521,905],[26,34,48,70],[1,.7,.45,.25])+bp(nz(.35),700,3200)*dec(.35,130)*.5; return y/np.abs(y).max()
def thud(d=.4,f=90): y=modal(d,[f,f*1.9,f*3.1],[14,22,36],[1,.5,.3])+lp(nz(d),900)*dec(d,40)*.8; return y/np.abs(y).max()
def click(f=2400,d=.05): y=np.sin(2*np.pi*f*T(d))*dec(d,140)+hp(nz(d),2500)*dec(d,260)*.4; return y/np.abs(y).max()
def whoosh(d,a,b,pk=.5): x=nz(d); n=len(x); u=np.arange(n)/n; e=np.where(u<pk,u/pk,(1-u)/(1-pk))**1.6; out=np.zeros(n); m=24
def whoosh(d,a,b,pk=.5):
    x=nz(d); n=len(x); u=np.arange(n)/n; e=np.where(u<pk,u/pk,(1-u)/(1-pk))**1.6; y=np.zeros(n); K=12
    for i in range(K):
        f=a*(b/a)**(i/(K-1)); w=np.exp(-((u*(K-1)-i)/1.4)**2); y+=bp(x,f*.75,f*1.35)*w
    y*=e; return y/np.abs(y).max()
def step(): y=modal(.18,[230,410,980],[40,60,90],[1,.5,.35])+bp(nz(.18),900,4200)*dec(.18,70)*.5; return y/np.abs(y).max()
# parte 1
for t in (2.95,3.10): add('fx',t,thud(.18,210),.16,.4)                       # batidinha no ampli
for t,p in ((14.2,-.5),(14.8,.4),(15.4,-.4)): add('fx',t-.16,whoosh(.17,900,2600,.8),.10,p); add('fx',t,thud(.3,140),.34,p); add('fx',t+.005,click(1500,.08),.10,p)
add('fx',16.3,whoosh(.7,1400,4200,.4),.13,.1)
for i in range(8): add('fx',17.36+i*.122,step(),.16-.004*i,.5-i*.08)
add('fx',18.3,whoosh(.34,500,1500,.6),.09); add('fx',18.66,thud(.35,110),.34); 
add('fx',9.65,whoosh(1.1,300,900,.5),.10,.2); add('fx',19.05,thud(.25,150),.10,-.2); add('fx',20.42,thud(.3,120),.2,.3); add('fx',20.45,whoosh(.25,400,900,.3),.05,.3)
for t in (23.2,23.8,24.4): add('toc',t,toc(),.62,.12)
def kiss(): y=bp(nz(.09),1200,5200)*np.sin(np.pi*np.arange(int(.09*SR))/int(.09*SR))**2; y=y/np.abs(y).max(); c=click(1700,.05); y[int(.05*SR):int(.05*SR)+len(c)][:len(y)-int(.05*SR)]+=c[:len(y)-int(.05*SR)]*.8; return y
add('fx',37.52,kiss(),.26,.1); r=sum(np.sin(2*np.pi*np.cumsum(f0*(1+1.6*T(.62)/.62))/SR) for f0 in (180,271,360))*np.linspace(0,1,int(.62*SR))**2; add('fx',37.58,lp(r/3,1800),.10)
add('fx',57.73,kiss(),.15)
# parte 2
for i in range(9): add('fx',68.15+i*.155,step(),.20,.5-i*.08)
add('fx',70.95,thud(.3,120),.2,.3)
for t in (74.2,74.8,75.4): add('toc',t,toc(),.50,.12)
add('fx',66.9,whoosh(.25,900,2400,.4),.06); add('fx',67.45,whoosh(.2,900,2600,.3),.07)
add('fx',81.15,click(980,.07),.12); add('fx',88.95,click(700,.05),.06); add('fx',89.55,click(1500,.05),.14); y=np.sin(2*np.pi*np.cumsum(np.linspace(520,1500,int(.24*SR)))/SR)*np.hanning(int(.24*SR)); add('fx',89.6,y,.10); add('fx',89.6,whoosh(.3,900,4200,.3),.07)
add('fx',90.70,thud(.6,62),.62); add('fx',90.70,bp(nz(.12),400,1800)*dec(.12,60),.06)
e=T(4.2); f=38+16*np.clip(e/3.2,0,1); eng=sum(np.sin(2*np.pi*np.cumsum(f*k)/SR+k)*(.8**k) for k in range(1,9)); eng=lp(eng,420)*(1+.15*np.sin(2*np.pi*11*e)); env=np.clip(e/.5,0,1)*np.clip((4.2-e)/1.6,0,1); add('fx',91.1,eng*env/3,.16)
for t in (101.8,102.4,103.0): add('toc',t,toc(),.75,.0)
for t in (116,117,118): add('fx',t-.012,click(1900,.045),.17,.2); add('fx',t-.012,thud(.08,260),.05,.2)
# ambientes
ro=lp(nz(121),240); ro/=np.abs(ro).max()
def seg(b,t0,t1,y,g,fi=.3,fo=.3):
    n=int((t1-t0)*SR); y=y[:n].copy(); k=int(fi*SR); y[:k]*=np.linspace(0,1,k); k=int(fo*SR); y[-k:]*=np.linspace(1,0,k); add(b,t0,y,g)
seg('amb',0,60,ro,.030); seg('amb',60,119.6,ro,.035)
def crickets(d): y=np.zeros(int(d*SR)); 
def crickets(d):
    t=T(d); y=np.zeros(len(t))
    for f,r,p in ((4150,2.3,0),(4620,1.9,.4),(3900,2.7,.7)): y+=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*r*t+p*6),0,1)**6*(.6+.4*np.sin(2*np.pi*38*t))
    return y/3
seg('amb',42,60.6,crickets(18.6),.020,1.2,1.0); seg('amb',94.1,96.05,crickets(1.95),.016,.2,.15)
bird=np.zeros(int(8*SR)); 
seg('amb',13,18.9,bp(nz(5.9),300,1200),.006,.2,.3)
# briga: fala adulta embaralhada em pedaços invertidos -> tom de discussão sem palavras
A=[]
for k in ('h1','m1','h2','m2'):
    y,_=librosa.load(f'audio/arg/{k}.wav',sr=SR,mono=True); y=y[np.abs(y)>-1]; c=int(.17*SR); P=[y[i:i+c][::-1]*np.hanning(len(y[i:i+c]))**.35 for i in range(0,len(y)-c,int(c*.93))]; o=np.zeros(len(y)+c)
    for i,p in enumerate(P): o[i*int(c*.93):i*int(c*.93)+len(p)]+=p
    A.append(o/np.abs(o).max())
mix=np.zeros(int(18*SR))
for k,(t,i,g) in enumerate(((0,0,1),(2.7,1,.95),(5.2,2,1),(6.6,3,.9),(9.0,0,1),(10.3,1,1),(12.4,3,.95),(13.6,2,1))): s=int(t*SR); n=min(len(A[i]),len(mix)-s); mix[s:s+n]+=A[i][:n]*g
def door(x,f): return lp(hp(x,120),f,4)
near=door(mix,620); near/=np.abs(near).max()
seg('arg',60.7,66.0,near,.34,.9,.05); seg('arg',66.0,68.1,near[int(5.3*SR):],.44,.05,.05); far=door(mix[int(7.4*SR):],480); far/=np.abs(far).max(); seg('arg',68.1,69.95,far,.38,.05,.1); seg('arg',69.95,74.2,far[int(1.8*SR):],.25,.05,.1); n0=far[int(1.0*SR):]; seg('arg',74.2,77.9,n0,.34,.1,1.25)
# plateia: burburinho feito de falas embaralhadas sobrepostas
src=[librosa.load(p,sr=SR,mono=True)[0] for p in sorted(glob.glob('audio/takes/*_[12].wav'))]; pool=np.concatenate([s/np.abs(s).max() for s in src]); w=np.zeros((int(8*SR),2))
for i in range(46): s=rng.integers(0,len(pool)-w.shape[0]); x=pool[s:s+w.shape[0]][::-1 if i%2 else 1]; p=rng.uniform(-1,1); w[:,0]+=x*(1-p)*.5; w[:,1]+=x*(1+p)*.5
w=np.stack([bp(w[:,c],220,2600) for c in (0,1)],1); w/=np.abs(w).max(); hs=np.stack([bp(nz(8),500,3500) for _ in (0,1)],1); hs/=np.abs(hs).max(); cr=w*.8+hs*.22
n=int(5.6*SR); y=cr[:n].copy(); y[:int(.3*SR)]*=np.linspace(0,1,int(.3*SR))[:,None]; k=int((101.45-95.95)*SR); y[k:]*=0; B['crowd'][int(95.95*SR):int(95.95*SR)+n]+=y*.24
m=np.stack([lp(cr[:,c],330,4) for c in (0,1)],1); n=int(3.0*SR); y=m[:n].copy(); y[:int(.25*SR)]*=np.linspace(0,1,int(.25*SR))[:,None]; y[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))[:,None]; B['crowd'][int(101.3*SR):int(101.3*SR)+n]+=y*.30
np.savez('audio/sfx.npz',**{k:v.astype(np.float32) for k,v in B.items()}); print({k:round(float(20*np.log10(np.abs(v).max()+1e-9)),1) for k,v in B.items()})
