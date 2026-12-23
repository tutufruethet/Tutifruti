import numpy as np, json
KW=.0235; S=[]
def local(P,s): # P 21x3 metros -> referencial da palma: x= para o mindinho (mão direita), y=cima (dorso), z=frente
    o=P[0]; f=P[9]-P[0]; f/=np.linalg.norm(f); x=P[17]-P[5]; x-=f*(x@f); x/=np.linalg.norm(x); y=np.cross(f,x) if s==1 else np.cross(x,f); 
    q=P-o; return np.stack([q@x,q@y,q@f],1)
for v in ('41667','41683','43774'):
    z=np.load(f'v{v}.npz'); 
    for k in range(len(z['i'])):
        if z['q'][k]<.85: continue
        S.append(local(z['w'][k].astype(float),int(z['s'][k])))
S=np.array(S); 
if np.median(S[:,[8,12,16],1])>0: S[:,:,1]*=-1  # pontas ficam abaixo do dorso
med=np.median(S,0)/KW; ch=[[0,1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]]
ln=[[float(np.median(np.linalg.norm(S[:,c[i+1]]-S[:,c[i]],axis=1))/KW) for i in range(4)] for c in ch]
print(len(S),'amostras'); 
for n,j in (('punho',0),('CMC',1),('polegar MCP',2),('ind MCP',5),('med MCP',9),('ane MCP',13),('min MCP',17),('ponta pol',4),('ponta ind',8),('ponta med',12),('ponta min',20)): print(n,np.round(med[j],2))
print('ossos (em teclas):',[[round(q,2) for q in l] for l in ln]); 
# flexão típica da DIP tocando
def ang(a,b,c): u=a-b; w=c-b; return np.degrees(np.arccos((u*w).sum(1)/np.linalg.norm(u,axis=1)/np.linalg.norm(w,axis=1)))
print('PIP',[round(float(np.median(180-ang(S[:,c[1]],S[:,c[2]],S[:,c[3]])))) for c in ch],'DIP',[round(float(np.median(180-ang(S[:,c[2]],S[:,c[3]],S[:,c[4]])))) for c in ch])
json.dump(dict(palm={str(j):[round(float(q),3) for q in med[j]] for j in (0,1,2,5,9,13,17)},len=[[round(q,3) for q in l] for l in ln]),open('../engine/skel.json','w'))
# câmera do vídeo: decompõe a homografia
M=np.load('kb.npz')['M']; c=np.array([960,540.]); T=np.array([[1,0,-c[0]],[0,1,-c[1]],[0,0,1]]); H=T@M; h1,h2=H[:,0],H[:,1]
f2=-(h1[0]*h2[0]+h1[1]*h2[1])/(h1[2]*h2[2]); print('f² ortogonal',f2); n1=(h1[0]**2+h1[1]**2); n2=(h2[0]**2+h2[1]**2); f2b=(n1-n2)/(h2[2]**2-h1[2]**2); print('f² norma igual',f2b)
