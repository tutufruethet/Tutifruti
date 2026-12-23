import torch, soundfile as sf, time, sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.bfloat16)
G={"l11":"Porque quando tu toca, eu não ouço mais nada.","l13":"Eu também te amo, Caio.","l14a":"De tudo que eu disse pro Caio naquela noite,","l14b":"só a última frase era mentira.","l15a":"Na primeira sexta, eu desci porque meus pais tavam brigando.","l15b":"Dava pra ouvir até lá embaixo.","l16":"Aí ele tocou aquele acorde bem forte...","l17":"e ficou tudo quieto.","l18":"Caio, eu menti.","l19":"Eu nunca te amei.","l20":"Eu fiquei com medo de tu não me querer mais lá na sexta.","l21":"Quando meus pais se separaram, eu fui morar com a minha mãe em outra cidade.","d6":"Só mais um pouco!","d7":"Só mais um pouco.","h1a":"Na feira, eu não queria pastel.","h1b":"Eu queria demorar.","h2a":"No ônibus, eu não tava dormindo.","h2b":"Eu vi o nosso ponto passar três vezes.","h3":"Eu só não queria chegar em casa.","h4a":"E ele nunca perguntou nada.","h4b":"Ele só ficava."}
L={"c02a":"Eu tinha quinze anos e tocava piano na Fita Zero.","c02b":"Toda sexta, a banda ensaiava na garagem.","c04":"Ela também tinha quinze, e toda sexta...","c07a":"A gente inventou um jogo.","c07b":"Eu tocava duas notas, ela terminava.","d1":"Depois disso, sexta ficou pouco.","d2a":"Sábado, a gente foi na feira.","d2b":"Ela riu de mim até chorar.","d3":"No cinema, eu não vi um minuto do filme.","d4a":"No ônibus, ela dormiu no meu ombro.","d4b":"Eu perdi o ponto três vezes.","d5":"E sempre que eu falava bora pra casa, ela dizia...","c22":"No nosso primeiro show, eu comecei a tocar baixinho."}
T="Um ano depois, eu estava no metrô. Eu vi ele primeiro. Escondi a bochecha e fingi que estava rindo."
pf=m.create_voice_clone_prompt(ref_audio="audio/user/fem.wav",ref_text=T); pc=m.create_voice_clone_prompt(ref_audio="audio/user/masc.wav",ref_text="Um ano depois, eu estava no metrô. Do outro lado dos trilhos... ela. Toda rosa, rindo de alguma coisa.")
G["l05"]="MAIS ALTO, CAIO!!!"; Z={f"z{i}":"Ela só queria me usar..." for i in range(5)}
import os,gc
def run(D,p,tag,s):
    K=[k for k in D if not os.path.exists(f"audio/v4/{k}_{tag}{s}.wav")]; K.sort(key=lambda k:len(D[k]))
    for i in range(0,len(K),7):
        ks=K[i:i+7]; t=time.time(); torch.manual_seed(s+i); mx=int(max(len(D[k]) for k in ks)/9*12.5)+30
        w,sr=m.generate_voice_clone(text=[D[k] for k in ks],language=["Portuguese"]*len(ks),voice_clone_prompt=p,non_streaming_mode=True,max_new_tokens=mx)
        for k,x in zip(ks,w): sf.write(f"audio/v4/{k}_{tag}{s}.wav",x,sr)
        print("lote",tag,s,i,round(time.time()-t),flush=True); gc.collect()

run(G,pf,"f",31); run(Z,pc,"m",31); run(G,pf,"f",32); run(Z,pc,"m",32); run(G,pf,"f",33); run(Z,pc,"m",33); print("FIM",flush=True)
