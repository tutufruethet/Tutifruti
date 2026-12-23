import json,struct,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
def load(p,fps=30):
    b=open(p+'.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[28+n:]
    def acc(i): a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,np.float32,a['count']*k,o).reshape(-1,k)
    N=J['nodes']; par={c:i for i,x in enumerate(N) for c in x.get('children',[])}; A=J['animations'][0]; ch={}
    for c in A['channels']: s=A['samplers'][c['sampler']]; ch[(c['target']['node'],c['target']['path'])]=(acc(s['input'])[:,0],acc(s['output']))
    T=max(v[0][-1] for v in ch.values()); t=np.arange(0,T,1/fps)
    def samp(i,k,d):
        if (i,k) not in ch: return np.repeat(np.array(d,float)[None],len(t),0)
        x,y=ch[(i,k)]; y=y.astype(float).copy()
        if k=='rotation':
            for q in range(1,len(y)): 
                if (y[q]*y[q-1]).sum()<0: y[q]*=-1
        o=np.stack([np.interp(t,x,y[:,j]) for j in range(y.shape[1])],1); return o/np.linalg.norm(o,axis=1,keepdims=True) if k=='rotation' else o
    def qm(q): x,y,z,w=q.T; return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],1).reshape(-1,3,3)
    R={};P={}
    def go(i):
        if i in P: return
        r=qm(samp(i,'rotation',N[i].get('rotation',[0,0,0,1]))); p=samp(i,'translation',N[i].get('translation',[0,0,0]))
        if i in par: go(par[i]); R[i]=np.einsum('tij,tjk->tik',R[par[i]],r); P[i]=P[par[i]]+np.einsum('tij,tj->ti',R[par[i]],p)
        else: R[i]=r; P[i]=p
    for i in range(len(N)): go(i)
    return t,{N[i]['name']:P[i] for i in P}
def frame(J,smooth=20,fixed=False): # referencial do corpo: x=direita da pessoa, y=cima, z=frente
    h=J['rfemur']-J['lfemur'] if False else J['rhumerus']-J['lhumerus']; h=h.copy(); h[:,1]=0; h=gf(h,smooth,axis=0) if not fixed else np.repeat(h.mean(0)[None],len(h),0); h/=np.linalg.norm(h,axis=1,keepdims=True); up=np.array([0,1,0.]); f=np.cross(h,up)
    mv=J['root'][-1]-J['root'][0]; o=(J['lfemur']+J['rfemur'])/2; g=min(J['ltoes_end'][:,1].min(),J['rtoes_end'][:,1].min())
    base=o.copy(); base[:,1]=g
    if (np.einsum('ti,ti->t',f,J['ltoes_end']-J['lfoot'])).mean()<0: f=-f; h=-h
    return {k:np.stack([np.einsum('ti,ti->t',v-base,h),v[:,1]-g,np.einsum('ti,ti->t',v-base,f)],1) for k,v in J.items()}
def ang(a,b): d=b-a; return np.arctan2(d[:,2],-d[:,1])  # 0 = para baixo, + = para frente
out={}
def side(p,name,lo=.45,hi=1.6):
    t,J=load(p); F=frame(J); L={}
    for s in 'lr':
        L[s+'th']=ang(F[s+'femur'],F[s+'tibia']); L[s+'sh']=ang(F[s+'tibia'],F[s+'foot']); L[s+'ft']=np.arctan2((F[s+'toes_end']-F[s+'foot'])[:,1],(F[s+'toes_end']-F[s+'foot'])[:,2]); L[s+'ua']=ang(F[s+'humerus'],F[s+'radius']); L[s+'fa']=ang(F[s+'radius'],F[s+'wrist'])
    c=(F['lhumerus']+F['rhumerus'])/2; h=(F['lfemur']+F['rfemur'])/2; L['lean']=np.arctan2(c[:,2]-h[:,2],c[:,1]-h[:,1]); L['head']=np.arctan2(F['head_end'][:,2]-F['lowerneck'][:,2],F['head_end'][:,1]-F['lowerneck'][:,1]); leg=np.linalg.norm(F['lfemur']-F['ltibia'],axis=1).mean()+np.linalg.norm(F['ltibia']-F['lfoot'],axis=1).mean(); L['hip']=h[:,1]/leg
    v=np.linalg.norm(np.diff(J['root'][:,[0,2]],axis=0),axis=1); X=np.stack([L['lth'],L['rth'],L['lsh'],L['rsh']],1); best=None
    n=len(t)
    for P in range(int(lo*30),int(hi*30)+1):
        for s in range(0,n-P-1): 
            e=np.abs(X[s]-X[s+P]).sum()+np.abs((X[s+1]-X[s])-(X[s+P]-X[s+P-1])).sum()*2
            if v[s:s+P].mean()<.5*v.max(): e+=1
            if X[s:s+P,0].max()-X[s:s+P,0].min()<.45: e+=2
            if best is None or e<best[0]: best=(e,s,P)
    e,s,P=best; K=32; o={}
    for k,x in L.items(): 
        seg=x[s:s+P+1]; seg=seg-np.linspace(0,1,P+1)*(seg[-1]-seg[0]); o[k]=[round(float(q),4) for q in np.interp(np.arange(K)/K*P,np.arange(P+1),seg)]
    o['T']=round(P/30,3); o['step']=round(float(v[s:s+P].sum()/leg),3); out[name]=o; print(name,'ciclo %.2fs erro %.2f passada %.2f pernas'%(P/30,e,o['step']))
side('105_29','walk'); side('104_19','walk2'); side('09_01','run'); side('16_35','run2')
# pianista visto de trás: inclinação, cabeça, ombros, mãos
def back(p,name,a=0,b=None):
    t,J=load(p); F=frame(J,fixed=True); m=slice(int(a*30),None if b is None else int(b*30)); c=(F['lhumerus']+F['rhumerus'])/2; h=(F['lfemur']+F['rfemur'])/2; nk=F['lowerneck']; hd=F['head_end']; w=np.linalg.norm((F['rhumerus']-F['lhumerus'])[m],axis=1).mean()
    d=dict(lean=np.arctan2(c[:,0]-h[:,0],c[:,1]-h[:,1]),fwd=np.arctan2(c[:,2]-h[:,2],c[:,1]-h[:,1]),tilt=np.arctan2(hd[:,0]-nk[:,0],hd[:,1]-nk[:,1]),nod=np.arctan2(hd[:,2]-nk[:,2],hd[:,1]-nk[:,1]),shl=(F['lhumerus'][:,1]-nk[:,1])/w,shr=(F['rhumerus'][:,1]-nk[:,1])/w,twist=np.arctan2(F['rhumerus'][:,2]-F['lhumerus'][:,2],F['rhumerus'][:,0]-F['lhumerus'][:,0]),lx=(F['lwrist'][:,0]-c[:,0])/w,ly=(F['lwrist'][:,1]-c[:,1])/w,rx=(F['rwrist'][:,0]-c[:,0])/w,ry=(F['rwrist'][:,1]-c[:,1])/w,bob=(c[:,1]-c[m][:,1].mean())/w)
    o={k:[round(float(q),4) for q in gf(v[m],.8)-(np.median(v[m]) if k not in('lx','rx','ly','ry') else 0)] for k,v in d.items()}; out[name]=o; print(name,len(o['lean']),{k:(round(min(v),3),round(max(v),3)) for k,v in o.items()})
back('79_19','piano',1,10.5); back('80_70','piano2',3,26); back('79_70','laugh',2,11); back('13_14','laugh2',3,17); back('40_10','wait',5,30)
# casal de mãos dadas: juntas em vista de trás (x,y) + profundidade
for p,n in (('22_08','coupA'),('23_08','coupB')):
    t,J=load(p); out[n]={'J':J,'t':t}
A,B=out['coupA']['J'],out['coupB']['J']; mv=(A['root'][-1]-A['root'][0]); mv[1]=0; f=mv/np.linalg.norm(mv); r=np.cross(f,[0,1,0]); O=(A['root']+B['root'])/2; O=np.stack([np.linspace(O[0][k],O[-1][k],len(O)) for k in range(3)],1); g=min(A['ltoes_end'][:,1].min(),B['ltoes_end'][:,1].min()); O[:,1]=g; leg=np.linalg.norm(A['lfemur']-A['ltibia'],axis=1).mean()+np.linalg.norm(A['ltibia']-A['lfoot'],axis=1).mean()
for n,X in (('coupA',A),('coupB',B)): out[n]={k:[[round(float(np.dot(q-o,r)/leg),3),round(float((q[1]-o[1])/leg),3),round(float(np.dot(q-o,f)/leg),3)] for q,o in zip(X[k],O)] for k in ('head_end','lowerneck','lhumerus','lradius','lwrist','lhand','rhumerus','rradius','rwrist','rhand','lfemur','ltibia','lfoot','ltoes_end','rfemur','rtibia','rfoot','rtoes_end')}
dA=np.array(out['coupA']['lhand']); dB=np.array(out['coupB']['rhand']); eA=np.array(out['coupA']['rhand']); eB=np.array(out['coupB']['lhand']); print('casal: dist mãos A.l-B.r %.2f  A.r-B.l %.2f'%(np.linalg.norm(dA-dB,axis=1).mean(),np.linalg.norm(eA-eB,axis=1).mean()),'quadros',len(dA),'x A',np.mean([q[0] for q in out['coupA']['lowerneck']]),'x B',np.mean([q[0] for q in out['coupB']['lowerneck']]))
json.dump(out,open('../engine/motion.json','w')); import os; print(os.path.getsize('../engine/motion.json')//1024,'KB')
