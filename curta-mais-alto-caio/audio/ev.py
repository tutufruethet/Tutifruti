import sys, glob, numpy as np, torch, librosa, re, unicodedata, soundfile as sf
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
P='audio/w2v'
_m=None
def asr():
    global _m
    if _m is None: 
        from transformers import Wav2Vec2FeatureExtractor, Wav2Vec2CTCTokenizer
        _m=(Wav2Vec2Processor(Wav2Vec2FeatureExtractor.from_pretrained(P),Wav2Vec2CTCTokenizer.from_pretrained(P)),Wav2Vec2ForCTC.from_pretrained(P).eval())
    return _m
def emis(path):
    pr,m=asr(); y,_=librosa.load(path,sr=16000,mono=True); 
    with torch.no_grad(): l=m(pr(y,sampling_rate=16000,return_tensors='pt').input_values).logits[0]
    return y,torch.log_softmax(l,-1),pr
def trans(path): y,l,pr=emis(path); return pr.decode(l.argmax(-1))
def norm(s): return re.sub(r'\s+',' ',re.sub(r'[^\w\s]',' ',s.lower())).strip()
def cer(a,b):
    a,b=norm(a),norm(b); d=np.arange(len(b)+1)
    for i,x in enumerate(a):
        p=d.copy(); d[0]=i+1
        for j,z in enumerate(b): d[j+1]=min(p[j+1]+1,d[j]+1,p[j]+(x!=z))
    return d[-1]/max(1,len(a))
def f0(path):
    y,_=librosa.load(path,sr=16000,mono=True); f,v,_=librosa.pyin(y,fmin=70,fmax=600,sr=16000,hop_length=256); f=f[~np.isnan(f)]; return (np.median(f),np.percentile(f,10),np.percentile(f,90),len(y)/16000) if len(f) else (0,0,0,0)
if __name__=='__main__':
    for p in sorted(sys.argv[1:]):
        a=f0(p); print(p.split('/')[-1],'F0 med %.0f p10 %.0f p90 %.0f dur %.1f'%a,'|',trans(p),flush=True)
