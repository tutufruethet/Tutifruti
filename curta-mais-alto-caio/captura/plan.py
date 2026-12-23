import cv2, numpy as np, json
from scipy.ndimage import gaussian_filter1d as gf, median_filter
z=np.load('v41667.npz'); H=np.load('H.npy'); K=np.load('kb.npz'); M=K['M']; ph=int(K['ph']); Mi=np.linalg.inv(M); n=len(H); c=cv2.VideoCapture('v41667.mp4'); fps=float(z['fps'])
# corrige a deriva ao longo do teclado, quadro a quadro
u=np.arange(-2,16,.1); v=np.arange(.5,6.1,.2); U,V=np.meshgrid(u,v); b=np.round(U).astype(int); L=((np.abs(U-b)<.27)&(V>2.35)&np.isin((b+ph)%7,(1,2,4,5,6))).ravel(); du=[]; ti=[]
for i in range(0,n,6):
    c.set(1,i); ok,im=c.read(); 
    if not ok: break
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(float); A=np.linalg.inv(H[i])@M; mk=np.ones(g.shape,np.uint8)
    for k in np.where(z['i']==i)[0]: h=cv2.convexHull(z['px'][k].astype(np.int32)); cv2.fillConvexPoly(mk,h,0); cv2.polylines(mk,[h],True,0,90)
    s=[]
    for d in np.arange(-.9,.91,.06):
        q=A@np.stack([U.ravel()+d,V.ravel(),np.ones(U.size)]); x=(q[0]/q[2]).astype(int); y=(q[1]/q[2]).astype(int); ok=(x>=0)&(y>=0)&(x<1920)&(y<1080); o2=ok.copy(); o2[ok]=mk[y[ok],x[ok]]>0; I=g[y.clip(0,1079),x.clip(0,1919)]; s.append(I[o2&L].mean()-I[o2&~L].mean() if (o2&L).sum()>40 else 0)
    s=np.array(s)+np.abs(np.arange(-.9,.91,.06))*6; du.append(np.arange(-.9,.91,.06)[int(np.argmin(s))]); ti.append(i)
du=np.interp(np.arange(n),ti,gf(median_filter(np.array(du),5),1.2)); print('deriva (teclas):',np.round(du[::30],2))
out={}
for s,nm in ((1,'a'),(0,'b')):
    T=np.full((n,21,2),np.nan)
    for k in np.where(z['s']==s)[0]:
        i=z['i'][k]; p=np.c_[z['px'][k],np.ones(21)]@H[i].T; p=p[:,:2]/p[:,2:]; T[i]=p
    for a in range(21):
        for d in range(2): x=T[:,a,d]; g=~np.isnan(x); T[:,a,d]=gf(np.interp(np.arange(n),np.where(g)[0],median_filter(x[g],3)),.7)
    q=np.concatenate([T,np.ones((n,21,1))],2)@Mi.T; q=q[...,:2]/q[...,2:]; q[...,0]-=du[:,None]
    # px estabilizado coerente com a correção
    r=np.concatenate([q,np.ones((n,21,1))],2)@M.T; r=r[...,:2]/r[...,2:]
    t=np.arange(0,(n-1)/fps,1/30); f=lambda A: np.stack([[np.interp(t,np.arange(n)/fps,A[:,a,d]) for d in range(2)] for a in range(21)],0).transpose(2,0,1)
    out[nm]=dict(uv=np.round(f(q),3).tolist(),px=np.round(f(r),1).tolist()); m=np.median(q[:,[4,8,12,16,20],0],0); print(nm,'dedos u mediana',np.round(m,1),'v',np.round(np.median(q[:,[4,8,12,16,20],1],0),1))
out.update(M=M.tolist(),ph=ph,n=len(out['a']['uv'])); json.dump(out,open('../engine/roto.json','w')); print('quadros 30fps',out['n'])
