# trava a câmera: homografia de cada quadro para o quadro de referência, ignorando as mãos
import cv2, numpy as np
z=np.load('v41667.npz'); c=cv2.VideoCapture('v41667.mp4'); F=[]
while True:
    ok,im=c.read()
    if not ok: break
    F.append(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY))
n=len(F); REF=120; H=[None]*n; H[REF]=np.eye(3)
def mask(i):
    m=np.full(F[0].shape,255,np.uint8)
    for k in np.where(z['i']==i)[0]:
        p=z['px'][k].astype(np.int32); h=cv2.convexHull(p); cv2.fillConvexPoly(m,h,0); m=cv2.erode(m,np.ones((3,3),np.uint8)); cv2.polylines(m,[h],True,0,130); w=p[0]; d=p[0]-p[9]; cv2.line(m,tuple(int(q) for q in w),tuple(int(q) for q in w+d*4),0,320)
    return m
def step(a,b):
    p=cv2.goodFeaturesToTrack(F[a],500,.01,14,mask=mask(a)); q,s,_=cv2.calcOpticalFlowPyrLK(F[a],F[b],p,None,winSize=(31,31),maxLevel=4); r,s2,_=cv2.calcOpticalFlowPyrLK(F[b],F[a],q,None,winSize=(31,31),maxLevel=4); g=(s[:,0]==1)&(s2[:,0]==1)&(np.linalg.norm((r-p)[:,0],axis=1)<.8); M,i=cv2.findHomography(q[g],p[g],cv2.RANSAC,1.5); return M
for i in range(REF+1,n): H[i]=H[i-1]@step(i-1,i)
for i in range(REF-1,-1,-1): H[i]=H[i+1]@step(i+1,i)
np.save('H.npy',np.array(H)); 
c.set(1,REF); _,im=c.read(); g=im.copy()
for x in range(0,1920,100): cv2.line(g,(x,0),(x,1080),(255,255,0),1); cv2.putText(g,str(x),(x+3,14),0,.5,(0,255,255),1)
for y in range(0,1080,100): cv2.line(g,(0,y),(1920,y),(255,255,0),1); cv2.putText(g,str(y),(3,y-3),0,.5,(0,255,255),1)
cv2.imwrite('ref.png',g)
# teste: quadros extremos estabilizados sobre a referência
t=[]
for i in (0,60,220,n-1): c.set(1,i); _,q=c.read(); t.append(cv2.resize(cv2.addWeighted(cv2.warpPerspective(q,H[i],(1920,1080)),.5,im,.5,0),(960,540)))
cv2.imwrite('stab.png',np.vstack([np.hstack(t[:2]),np.hstack(t[2:])])); print(n)
