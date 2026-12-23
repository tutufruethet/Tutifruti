import torch, soundfile as sf, json, time, numpy as np, gc
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
L={"c02":"Eu tinha quinze anos. Tocava piano na Fita Zero. Toda sexta a banda ensaiava na garagem.",
"c03":"O prédio inteiro pedia pra gente baixar o volume. Menos a Lia, do duzentos e um.",
"c04":"Ela também tinha quinze. E toda sexta...",
"c06":"Aí eu tocava com tudo!",
"c07":"A gente inventou um jogo. Eu tocava duas notas. Ela terminava.",
"c08":"Um dia, ela errou a tecla.",
"c09":"De propósito.",
"c10":"Por que tu gosta tanto que eu toque alto?",
"c12":"Lia... eu te amo.",
"c22":"No nosso primeiro show... eu comecei a tocar baixinho.",
"c01":"Eu tocava baixinho de propósito. Só pra ouvir uma garota gritar meu nome."}
G={"l11":"Porque quando tu toca... eu não ouço mais nada.",
"l13":"Eu também te amo, Caio.",
"l14":"De tudo que eu disse pro Caio naquela noite... só a última frase era mentira.",
"l15":"Na primeira sexta, eu desci porque meus pais tavam brigando. Dava pra ouvir até lá embaixo.",
"l16":"Aí ele tocou aquele acorde bem forte...",
"l17":"E ficou tudo quieto.",
"l18":"Caio, eu menti.",
"l19":"Eu nunca te amei.",
"l20":"Eu fiquei com medo de tu não me querer mais lá na sexta.",
"l05a":"Mais alto, Caio!",
"l05b":"MAIS ALTO, CAIO!!!",
"l05c":"Mais aaalto, Caio!!",
"l21":"Quando meus pais se separaram, eu fui morar com a minha mãe em outra cidade."}
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.bfloat16)
pc=m.create_voice_clone_prompt(ref_audio="audio/user/masc.wav",ref_text="Um ano depois, eu estava no metrô. Do outro lado dos trilhos... ela. Toda rosa, rindo de alguma coisa.")
pl=m.create_voice_clone_prompt(ref_audio="audio/user/fem.wav",ref_text="Um ano depois, eu estava no metrô. Eu vi ele primeiro. Escondi a bochecha e fingi que estava rindo.")
np.save("audio/emb_c.npy",pc[0].ref_spk_embedding.float().numpy()); np.save("audio/emb_l.npy",pl[0].ref_spk_embedding.float().numpy())
for s in (1,2,3):
  for D,p in ((L,pc),(G,pl)):
    torch.manual_seed(s*101); t=time.time(); ks=list(D)
    w,sr=m.generate_voice_clone(text=[D[k] for k in ks],language=["Portuguese"]*len(ks),voice_clone_prompt=p,non_streaming_mode=True)
    for k,x in zip(ks,w): sf.write(f"audio/tk/{k}_{s}.wav",x,sr)
    print("lote",s,ks[0][0],time.time()-t,flush=True)
print("FIM",flush=True)
