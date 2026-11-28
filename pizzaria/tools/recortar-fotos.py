import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src={'nonna':'e66611f3-image.png','salame':'0939d191-image.png','rustica':'b92c8725-image.png','margherita':'e1ac5b5e-image.png','pepperoni':'5d6d58f3-image.png'}
up='/root/.claude/uploads/b14d33b0-2e0c-59fe-9c45-14880fd9bb60/'
out='/home/user/Tutifruti/pizzaria/public/img/'
for k,f in src.items():
    im=Image.open(up+f).convert('RGB'); a=np.asarray(im).astype(float)
    mx=a.max(2); mn=a.min(2); sat=(mx-mn)/np.maximum(mx,1)
    hh=mx.shape[0]//2; border=np.concatenate([mx[:4].ravel(),mx[:hh,:4].ravel(),mx[:hh,-4:].ravel()])
    T=np.percentile(border,5)-55
    cand=(mx>T)&(sat<0.20)
    lab,_=nd.label(cand)
    edge=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); edge=edge[edge>0]
    bg=np.isin(lab,edge)
    fg=nd.binary_fill_holes(~bg)
    fg=nd.binary_opening(fg,iterations=3)
    lab2,n=nd.label(fg); 
    if n>1:
        sizes=nd.sum(fg,lab2,range(1,n+1)); fg=lab2==(np.argmax(sizes)+1)
    alpha=Image.fromarray((fg*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))
    rgba=im.copy(); rgba.putalpha(alpha)
    bbox=alpha.getbbox(); rgba=rgba.crop(bbox)
    w,h=rgba.size
    for W in (1200,640):
        rgba.resize((W,round(h*W/w)),Image.LANCZOS).save(f'{out}{k}-{W}.webp','WEBP',quality=82)
    # preview on colored bg
    prev=Image.new('RGB',rgba.size,(26,20,16)); prev.paste(rgba,(0,0),rgba)
    prev.resize((600,round(h*600/w))).save(f'/tmp/claude-0/-home-user-Tutifruti/b14d33b0-2e0c-59fe-9c45-14880fd9bb60/scratchpad/prev-{k}.png')
    print(k,T,bbox)
