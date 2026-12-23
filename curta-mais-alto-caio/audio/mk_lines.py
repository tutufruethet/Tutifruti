import json,re,subprocess
def segs(p,db=-36,d=.18):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af',f'silencedetect=noise={db}dB:d={d}','-f','null','-'],capture_output=True,text=True).stderr
    s=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)]; e=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]; return s,e
K='audio/tk/'
L=[('c01','C',K+'c01_2.wav',.40,'Eu tocava *BAIXINHO* de propósito. Só pra ouvir uma garota gritar meu *NOME.*',{}),
('c02','C',K+'c02_3.wav',6.35,'Eu tinha *QUINZE* anos. Tocava *PIANO* na Fita Zero. Toda *SEXTA* a banda ensaiava na garagem.',{}),
('c03','C',K+'c03_2.wav',13.2,'O prédio *INTEIRO* pedia pra gente baixar o volume. Menos a *LIA,* do 201.',dict(say='o prédio inteiro pedia pra gente baixar o volume menos a lia do duzentos e um',map=[1]*13+[3])),
('c04','C',K+'c04_1.wav',20.15,'Ela também tinha quinze. E toda sexta…',{}),
('l05','L','audio/vc/grito.wav',24.45,'*MAIS* *ALTO,* *CAIO!*',dict(cam=True,bus='shout',lufs=-14.0)),
('c06','C',K+'c06_1.wav',26.95,'Aí eu tocava com *TUDO.*',dict(lufs=-17)),
('c07','C',K+'c07_1.wav',28.55,'A gente inventou um *JOGO.* Eu tocava *DUAS* notas. Ela *TERMINAVA.*',{}),
('c08','C',K+'c08_2.wav',35.25,'Um dia, ela *ERROU* a tecla.',{}),
('c09','C',K+'c09_2.wav',40.55,'De *PROPÓSITO.*',{}),
('c10','C',K+'c10_1.wav',44.05,'Por que tu gosta tanto que eu toque *ALTO?*',dict(cam=True)),
('l11','L',K+'l11_1.wav',46.35,'Porque quando *TU* toca… eu não ouço *MAIS* *NADA.*',dict(cam=True)),
('c12','C',K+'c12_3.wav',50.45,'Lia… eu te *AMO.*',dict(cam=True,lufs=-20)),
('l13','L',K+'l13_1.wav',52.72,'Eu também te *AMO,* Caio.',dict(cam=True,lufs=-20)),
('l14','L',K+'l14_2.wav',61.0,'De tudo que eu disse pro Caio naquela noite… só a *ÚLTIMA* frase era *MENTIRA.*',{}),
('l15','L',K+'l15_1.wav',66.25,'Na *PRIMEIRA* sexta, eu desci porque meus pais tavam *BRIGANDO.* Dava pra ouvir até lá *EMBAIXO.*',{}),
('l16','L',K+'l16_2.wav',74.1,'Aí ele tocou aquele acorde bem *FORTE…*',{}),
('l17','L',K+'l17_2.wav',78.55,'e ficou tudo *QUIETO.*',{}),
('l18','L','audio/vc/d1.wav',81.35,'*CAIO,* eu menti.',dict(cam=True,lufs=-21,bus='msg')),
('l19','L','audio/vc/d2.wav',83.42,'Eu *NUNCA* te amei.',dict(cam=True,lufs=-21,bus='msg')),
('l20','L','audio/vc/d3.wav',85.66,'Eu fiquei com *MEDO* de tu não me querer mais lá na *SEXTA.*',dict(cam=True,lufs=-21,bus='msg',rate=1.12)),
('l21','L',K+'l21_1.wav',90.95,'Quando meus pais se *SEPARARAM,* eu fui morar com a minha mãe em *OUTRA* cidade.',{}),
('c22','C',K+'c22_2.wav',96.35,'No nosso *PRIMEIRO* show… eu comecei a tocar *BAIXINHO.*',{}),
('l23','L','audio/vc/grito.wav',None,'*MAIS* *ALTO,* *CAIO!*',dict(cam=True,bus='shout',lufs=-14.0,end=105.333))]
R=[]
for i,w,t,a,c,x in L: R.append(dict(id=i,who=w,take=t,cap=c,**({'t':a} if a is not None else {}),**x))
json.dump(R,open('audio/lines.json','w'),ensure_ascii=False,indent=0)
