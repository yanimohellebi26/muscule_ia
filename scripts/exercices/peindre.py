"""Peint les muscles sur les photos : chaque muscle est défini une fois sur la surface du corps
(partie, U, V de DensePose), puis reporté sur toutes les photos."""
import os
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as flou
B = os.environ.get('EXERCICES', 'travail') + '/'   # contient ex/ (photos), iuv/ (sorties de densepose.py), fedb.json
sg=lambda x:1/(1+np.exp(-np.clip(x,-30,30)))
def plage(x,a,b,d=.025): return sg((x-a)/d*2)*sg((b-x)/d*2)
def lobe(u,v,u0,v0,a,b,k=7): return sg((1-((u-u0)/a)**2-((v-v0)/b)**2)*k)
def muscle(m,I,U,V):
    c=np.abs(V-.5); z=np.zeros_like(U)
    P=lambda *l:np.isin(I,l)
    def sur(p,a): z[p]=np.maximum(z[p],a[p])
    if m=='pectoraux':
        sur(P(2),lobe(U,c,.27,.165,.125,.16)); st=np.sin((U*1.0+c*.35)*210)
    elif m=='abdos':
        a=plage(U,.42,.80)*sg((.135-c)/.012)
        for l in(.505,.585,.665): a=a*(1-.75*np.exp(-((U-l)/.008)**2))
        sur(P(2),a*(1-.75*np.exp(-(c/.010)**2))); st=0*U
    elif m=='obliques':
        sur(P(2),plage(U,.46,.80)*sg((c-.155)/.012)); sur(P(1),plage(U,.52,.76)*sg((c-.24)/.012)); st=np.sin((U-c)*200)
    elif m=='dos':
        lim=np.interp(U,[.28,.36,.55,.72],[.33,.33,.23,.10])
        sur(P(1),plage(U,.30,.72)*sg((lim-c)/.012)*sg((c-.018)/.006)); sur(P(1),plage(U,.10,.46)*sg((np.interp(U,[.1,.22,.46],[.12,.20,.03])-c)/.012)*sg((c-.012)/.005))
        sur(P(2),plage(U,.32,.56)*sg((c-.30)/.012)); st=np.sin((U-c*.8)*190)
    elif m=='fessiers':
        sur(P(1),sg((U-.80)/.012)*sg((c-.014)/.005)); sur(P(7,8),sg((.31-U)/.016)); sur(P(9,10),sg((U-.70)/.014)*sg((.36-V)/.02)); st=np.sin((U+c)*150)
    elif m=='epaules':
        sur(P(15,16),sg((np.interp(V,[.4,.6,.9],[0,.22,.40])-U)/.018)); sur(P(17,18),sg((np.interp(V,[.0,.3,.6,.9],[.18,.26,.40,.42])-U)/.018))
        sur(P(2),sg((.20-U)/.014)*sg((c-.27)/.014)); sur(P(1),sg((.24-U)/.014)*sg((c-.26)/.014)); st=np.sin(V*110)
    elif m=='biceps':
        sur(P(15,16),plage(U,.32,.95,.05)*sg((V-.44)/.02)); st=np.sin(V*120)
    elif m=='triceps':
        sur(P(17,18),plage(U,.26,.88,.05)*sg((.64-V)/.02)); sur(P(15,16),plage(U,.22,.85,.05)*sg((.36-V)/.02)); st=np.sin(V*120)
    elif m=='quadriceps':
        sur(P(9,10),plage(U,.17,.86,.05)); st=np.sin(V*120)
    elif m=='ischios':
        sur(P(7,8),plage(U,.22,.92,.05)*(1-.6*np.exp(-((V-.60)/.012)**2))); st=np.sin(V*120)
    elif m=='mollets':
        sur(P(11,12),plage(U,.40,.94,.05)*(1-.6*np.exp(-((V-.42)/.014)**2))); st=np.sin(V*120)
    return z*(.9+.1*st)
def calque(nom,prim,sec):
    im=Image.open(f'{B}ex/{nom}.jpg').convert('RGB'); A=np.asarray(im).astype(float)/255
    I,U,V=np.load(f'{B}iuv/{nom}.npz')['iuv'].astype(float); H=I.shape[0]; s=H/567
    corps=flou((I>0).astype(float),1.2*s)
    f=lambda l:np.max([muscle(m,I,U,V) for m in l],0) if l else np.zeros_like(U)
    p=flou(f(prim),1.6*s); q=flou(f(sec),1.6*s)*(1-p)
    L=A@[.3,.59,.11]; det=L-flou(L,26*s); base=flou(L,26*s)
    omb=np.clip(.80+.25*base+1.15*det,.38,1.25)[...,None]
    C1=np.array([1,.33,.16]); C2=np.array([1,.74,.24])
    al=np.clip(p*.86+q*.72,0,1)*sg((corps-.5)*14)
    rgb=np.clip((C1*p[...,None]+C2*q[...,None])/np.maximum(p+q,1e-4)[...,None]*omb,0,1)
    return im,Image.fromarray(np.dstack([rgb*255,al*255]).round().astype(np.uint8),'RGBA')
def rendu(nom,prim,sec,cadre=None,taille=(720,480)):
    im,c=calque(nom,prim,sec); A=np.asarray(im).astype(float)/255; I=np.load(f'{B}iuv/{nom}.npz')['iuv'][0].astype(float); s=I.shape[0]/567
    L=A@[.3,.59,.11]; L=np.clip((L-.5)*1.06+.52,0,1)
    pres=np.clip(flou((I>0).astype(float),34*s)*2.2,0,1); corps=flou((I>0).astype(float),1.4*s)
    k=.36+.20*pres; k=k*(1-corps)+1.0*corps; G=L*k
    N=np.array([13,26,21])/255; W=np.array([236,242,236])/255
    out=N+(W-N)*G[...,None]
    r=Image.fromarray((out*255).astype(np.uint8)); r.paste(c,(0,0),c)
    if cadre: r=r.crop(cadre).resize(taille,Image.LANCZOS)
    return r
def cadre(noms,ratio=1.5,marge=1.16):
    B4=[]
    for n in noms:
        I=np.load(f'{B}iuv/{n}.npz')['iuv'][0]; y,x=np.where(I>0); B4.append((x.min(),y.min(),x.max(),y.max())); H,W=I.shape
    x0,y0=min(b[0] for b in B4),min(b[1] for b in B4); x1,y1=max(b[2] for b in B4),max(b[3] for b in B4)
    h=max((y1-y0)*marge,(x1-x0)*marge/ratio); h=min(h,H,W/ratio); w=h*ratio
    cx,cy=(x0+x1)/2,(y0+y1)/2; X=min(max(cx-w/2,0),W-w); Y=min(max(cy-h/2,0),H-h)
    return tuple(int(v) for v in(X,Y,X+w,Y+h))
