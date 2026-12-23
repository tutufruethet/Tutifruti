import numpy as np, soundfile as sf, pyloudnorm as pyln, json
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import sys; sys.path.insert(0,'audio'); from edl import R as RT,Rs,TOTAL
SR=48000; N=int(SR*TOTAL); T=np.arange(N)/SR; rng=np.random.default_rng(5)
def st(x): x=np.asarray(x,dtype=np.float64)[:N]; return np.stack([x,x],1) if x.ndim==1 else x
def F(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x,axis=0)
def kfR(*p): return np.interp(T,[a for a,_ in p],[b for _,b in p])[:,None]
def kf(*p): p=sorted((Rs(a),i,b) for i,(a,b) in enumerate(p)); return np.interp(T,[a for a,_,_ in p],[b for _,_,b in p])[:,None]
def ir(d,br): n=int(d*SR); x=rng.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*6.9/d)[:,None]; x=F(F(x,br,'low'),220,'high'); return x/np.sqrt((x**2).sum(0))
def rev(x,d,w,br=5000): h=ir(d,br); return np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in (0,1)],1)*w
def shift(x,a,b,to): y=np.zeros_like(x); s,e,q=int(RT(a)*SR),int(RT(b)*SR),int(RT(to)*SR); n=min(e-s,N-q); y[q:q+n]=x[s:s+n]; return y
Z=np.load('audio/buses.npz'); V=np.load('audio/voz.npz'); X=np.load('audio/sfx.npz')
P,Bd,So,C2=[st(Z[k]) for k in ('piano','band','solo','c2')]; vC,vL,vM,vS=[st(V[k]) for k in ('C','L','msg','shout')]
gate=lambda x,a,b,fi=.02,fo=.05: x*kf((a-fi,0),(a,1),(b,1),(b+fo,0)) if a>0 else x*kf((0,1),(b,1),(b+fo,0))
# --- música parte 1
gP=kf((0,1.5),(6.2,1.5),(6.4,.46),(20.6,.46),(20.8,1.3),(23.15,1.3),(25.5,1.0),(25.6,.74),(28.0,.70),(28.2,.80),(35.1,.85),(35.3,1.05),(36.9,1.05),(202.4,1.0),(202.58,.62),(40.4,.55),(41.9,.7),(210,1.35),(225.4,1.35),(225.6,.95),(229.8,.95),(230,1.5),(233.9,1.5),(42.05,1.3),(59.9,1.3))
gB=kf((0,.5),(20.6,.5),(20.8,.55),(25.5,.9),(28.0,.8),(28.2,.72),(59.9,.7))
m1=P*gP*(T<90)[:,None]+Bd*gB*(T<90)[:,None]
ext=F(m1,700,'low'); a=kf((12.98,0),(13.02,1),(17.3,1),(18.8,0)); m1=m1*(1-a)+ext*a*.95
# --- parte 2: a mesma sexta, ouvida por ela (deslocamento exato de 51 s)
raw=shift(P*1.0+Bd*.62,15.0,23.2,66.0); w1=F(raw,260,'low',4); w2=F(raw,700,'low'); w3=F(raw,2200,'low')
m2=w1*kf((65.9,0),(66.2,.75),(68.0,.8),(68.2,0))+w2*kf((68.0,0),(68.2,.5),(69.8,.6),(70.0,0))+w3*kf((69.8,0),(70.0,.55),(74.1,1.0),(74.3,0))
c2=C2+Bd*((T>RT(76.5))&(T<RT(82)))[:,None]*.5; m2+=c2*kf((76.5,0),(76.59,.80),(79,.80),(81.0,.42),(82.4,0))
m2+=So*kf((90,0),(90.2,1.5),(96,1.2),(96.3,0))
ls=So*((T>110.9)&(T<127))[:,None]; m2+=F(ls,1500,'low')*kfR((110.95,0),(111.2,1.7),(123.5,1.7),(125.8,1.5),(127,0))
show=(P*2.0+Bd*.62)*((T>RT(95.9))&(T<RT(104)))[:,None]; show=show+rev(show,1.7,.35); shl=F(show,320,'low',4); a=kf((101.15,0),(101.45,1)); m2+=(show*(1-a)+shl*a*.8)*kf((95.9,0),(96.05,1),(101.8,1),(103.8,0))
s1=So*(T<92)[:,None]*1.75*kfR((0,1),(89.8,1),(91.3,0)); m1=m1+s1
# --- in the pool: posição exata 105,500–114,000
c,_=sf.read('audio/pool_full.wav',always_2d=True,start=int(150.35*SR),stop=int(188.2*SR)); assert _==SR; cl=np.zeros((N,2)); q=int(150.5*SR); k=int(.012*SR); c=c.copy(); c[:k]*=np.linspace(0,1,k)[:,None]; cl[q:q+len(c)]=c; cl*=kfR((187.05,1),(187.5,0))
def tiny(x): m=x.mean(1,keepdims=True); y=F(F(m,520,'high',4),3300,'low',4); y=np.tanh(y*3)/3; return np.repeat(y,2,1)
a=kfR((186.48,0),(186.85,1)); clip=cl*(1-a)*.92+tiny(cl)*a*1.0
e=So*((T>RT(114))&(T<RT(117.99)))[:,None]; tin=tiny(e*2.2)*kf((114,1.15),(115.98,1.15),(116.02,1.6),(116.98,1.6),(117.02,2.2),(117.9,2.2),(118,0))
last=np.zeros((N,2)); k=T>=RT(117.985); last[k]=So[k]; e2=So*((T>RT(117.98))&(T<999))[:,None]; full=e2*2.3
# --- vozes
vc=vC+vL; on=np.zeros(N); 
for v in json.load(open('audio/voice.json')): 
    if v['cam'] and v['id'] not in('l05','l23'): on[int((RT(v['t0'])-.05)*SR):int((RT(v['t0'])+v['t1']-v['t0']+.2)*SR)]=1
on=on[:,None]; vc=vc+rev(vc*on,.55,.13); vm=vM+rev(vM,.4,.07)
sh=vS+rev(vS,1.1,.20); sh2=F(shift(vS,24.40,25.75,75.40),850,'low')*.85
tail=shift(vM,87.98,88.95,95.02); tail=tiny(tail*2.4)*.55
voice=vc+vm+sh
# ducking pela voz
en=np.abs(vc+vm).sum(1); en=uniform_filter1d(maximum_filter1d(en,int(.12*SR)),int(.18*SR)); d=np.clip(en/.10,0,1)[:,None]; duck=1-.42*d
fx,amb,arg,cr,toc=[st(X[k]) for k in ('fx','amb','arg','crowd','toc')]
hush=1-kfR((148.9,0),(149.05,1),(150.49,1),(150.5,0))*.97  # vácuo antes do acorde
bed=(m1+m2)*duck+arg*(1-.25*d)*.85+cr*.8*duck+amb+fx*.9
mixd=bed*hush+toc*.8+voice+sh2+tail+clip+tin+full
mixd=mixd+rev(toc,.5,.10); mixd*=kfR((0,0),(.02,1),(TOTAL-.5,1),(TOTAL-.02,0),(TOTAL,0))
# master
met=pyln.Meter(SR); L0=met.integrated_loudness(mixd); mixd=mixd*10**((-14.6-L0)/20)
def limit(x,ce=.84,la=.004,rl=.09):
    p=np.abs(x).max(1); g=np.minimum(1,ce/np.maximum(p,1e-9)); w=int(la*SR); g=-maximum_filter1d(-g,2*w+1); k=np.exp(-1/(rl*SR)); o=np.empty_like(g); s=1.0
    for i in range(len(g)): s=g[i] if g[i]<s else 1-(1-s)*k if (1-(1-s)*k)<g[i] else g[i]; o[i]=s
    return x*uniform_filter1d(o,w)[:,None]
y=limit(mixd); y=np.clip(y,-.89,.89); print('LUFS',round(met.integrated_loudness(y),2),'pico dBFS',round(20*np.log10(np.abs(y).max()),2),'amostras',len(y))
sf.write('out/mix.wav',y,SR,subtype='PCM_24')
S=lambda a,b: round(20*np.log10(np.sqrt((y[int(RT(a)*SR):int((RT(a)+b-a)*SR)]**2).mean())+1e-9),1)
for n,a,b in (('S1',0,6),('banda+voz',7,12),('taps',23,24.4),('grito',24.5,25.5),('acorde',25.6,26.8),('jogo',29,34),('desastre',38.2,39.5),('silêncio amor',50,55),('solnota',55.6,57),('briga',62,66),('acorde Lia',76.6,78),('pós-amei',84.9,85.6),('show',96.5,101),('toc',101.8,103.3),('vácuo',105.34,105.41),('saídas',210.5,213),('feira',213.5,217),('ônibus',221.5,225),('chuva',225.8,228.5),('laje',230,234),('beijo piano',243.3,246),('lado Lia',300.5,314),('pool mãos',400,406.4),('pool alto',406.5,424),('sem ela',425.8,429.5),('silêncio',432.2,434.3),('mini',113.1,113.5),('do mi',114.1,115.9),('sol',118,119),('mar',500.5,504.5),('fala',505.9,507.3),('tampa',511.0,511.4)): print(n,S(a,b),end=' | ')
print(); r=[round(20*np.log10(np.sqrt((y[i*SR:(i+1)*SR]**2).mean())+1e-9),1) for i in range(int(TOTAL))]; json.dump(r,open('out/rms.json','w'))
o=cl[int(150.6*SR):int(186.3*SR)].mean(1); m=y[int(150.6*SR):int(186.3*SR)].mean(1); print('correlação com in the pool',round(float(np.corrcoef(o,m)[0,1]),4))
