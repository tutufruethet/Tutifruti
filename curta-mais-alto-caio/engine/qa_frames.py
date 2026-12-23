# piscadas e quadros isolados no arquivo final (rodar por partes: ini fim)
import subprocess,sys,numpy as np; f,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); w,h=90,160
p=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-vf',f'scale={w}:{h}','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout; X=np.frombuffer(p,np.uint8).reshape(-1,h,w,3).astype(np.float32); d=np.abs(np.diff(X,axis=0)).mean((1,2,3)); iso=[]
for i in range(1,len(X)-1):
    k=np.abs(X[i+1]-X[i-1]).mean(); 
    if min(d[i-1],d[i])>9 and k<.45*min(d[i-1],d[i]): iso.append(round(a+i/30,2))
Y=X@np.array([.2126,.7152,.0722],np.float32); m=Y.mean((1,2))/255; ch=np.where(np.abs(np.diff(m))>.10)[0]; sg=np.sign(np.diff(m)[ch]); fl=0
for i in range(len(m)-30):
    q=(ch>=i)&(ch<i+30); s=sg[q]; fl=max(fl,int((s[1:]!=s[:-1]).sum()+ (len(s)>0))//2)
dead=[round(a+i/30,2) for i in range(len(d)) if i+30<len(d) and d[i:i+30].max()<.05]; print(f'{a:.0f}-{b:.0f}s quadros {len(X)} isolados {iso} flashes/s max {fl} parado>1s {dead[:1]}')
