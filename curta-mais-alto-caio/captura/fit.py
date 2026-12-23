import cv2, numpy as np
from scipy.optimize import minimize
z=np.load('v41667.npz'); H=np.load('H.npy'); c=cv2.VideoCapture('v41667.mp4'); c.set(1,120); _,ref=c.read(); g=cv2.cvtColor(ref,cv2.COLOR_BGR2GRAY)
# mediana estabilizada remove as mãos
S=[]
for i in list(range(60,200,10))+list(range(290,338,12)): c.set(1,i); _,q=c.read(); S.append(cv2.warpPerspective(cv2.cvtColor(q,cv2.COLOR_BGR2GRAY),H[i],(1920,1080),borderValue=0).astype(float))
S=np.array(S); S[S==0]=np.nan; md=np.nanmedian(S,0); md=np.nan_to_num(md,nan=60).astype(np.uint8); cv2.imwrite('med.png',md); im=cv2.GaussianBlur(md,(0,0),2)[::2,::2].astype(float)
BL=lambda i,ph: (i+ph)%7 in (1,2,4,5,6)  # fronteira i tem preta? com i+ph=0 -> Dó à direita da fronteira
u=np.arange(1.5,13.5,.08); v=np.arange(.4,6.2,.12); U,V=np.meshgrid(u,v); P=np.stack([U.ravel(),V.ravel(),np.ones(U.size)])
def lab(ph): 
    b=np.round(U).astype(int); return ((np.abs(U-b)<.27)&(V>2.35)&(((b+ph)%7==1)|((b+ph)%7==2)|((b+ph)%7==4)|((b+ph)%7==5)|((b+ph)%7==6))).ravel()
def score(p,L):
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[14,0],[0,6.4],[14,6.4]]),np.float32(p.reshape(4,2)))
    q=M@P; x=(q[0]/q[2]/2).astype(int); y=(q[1]/q[2]/2).astype(int); ok=(x>=0)&(y>=0)&(x<960)&(y<540); I=im[y.clip(0,539),x.clip(0,959)]; 
    return I[ok&L].mean()-I[ok&~L].mean() if (ok&L).sum()>50 else 99
p0=np.array([590,358,1353,1045,912,132,1772,770.]); best=None
for ph in range(7):
    L=lab(ph); r=minimize(score,p0,args=(L,),method='Powell',options=dict(maxiter=6,xtol=.5,ftol=.01)); print(ph,round(r.fun,1),np.round(r.x).astype(int).tolist(),flush=True)
    if best is None or r.fun<best[0]: best=(r.fun,ph,r.x)
f,ph,p=best; r=minimize(score,p,args=(lab(ph),),method='Nelder-Mead',options=dict(maxiter=700,xatol=.3,fatol=.01)); p=r.x; M=cv2.getPerspectiveTransform(np.float32([[0,0],[14,0],[0,6.4],[14,6.4]]),np.float32(p.reshape(4,2))); np.savez('kb.npz',M=M,ph=ph); print('final',round(r.fun,1),'fase',ph)
o=cv2.cvtColor(md,cv2.COLOR_GRAY2BGR); W=lambda a,b: tuple(int(t) for t in (lambda q:(q[0]/q[2],q[1]/q[2]))(M@np.array([a,b,1.])))
for i in range(-3,18):
    cv2.line(o,W(i,0),W(i,6.4),(0,200,255),2)
    if (i+ph)%7 in (1,2,4,5,6):
        for a,b in (((i-.27,2.3),(i-.27,6.4)),((i+.27,2.3),(i+.27,6.4)),((i-.27,2.3),(i+.27,2.3))): cv2.line(o,W(*a),W(*b),(255,60,200),2)
    if (i+ph)%7==0: cv2.putText(o,'C',W(i+.4,1),0,1,(0,0,255),3)
cv2.imwrite('fit.png',cv2.resize(o,None,fx=.6,fy=.6))
