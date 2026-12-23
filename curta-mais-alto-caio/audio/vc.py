import torch, sys, glob, soundfile as sf
torch.set_num_threads(4)
import perth
class _W:
    def apply_watermark(self,w,sample_rate=None,**k): return w
if getattr(perth,'PerthImplicitWatermarker',None) is None: perth.PerthImplicitWatermarker=_W
from chatterbox.vc import ChatterboxVC
m=ChatterboxVC.from_local('audio/cbw','cpu'); print('carregado',flush=True)
m.set_target_voice('audio/user/fem.wav')
for p in sorted(glob.glob('audio/sh/s[56]_*.wav'))+sorted(glob.glob('audio/sh/sad_*.wav')):
    w=m.generate(p); sf.write('audio/vc/'+p.split('/')[-1],w.squeeze(0).numpy(),m.sr); print(p,w.shape[-1]/m.sr,flush=True)
print('FIM',flush=True)
