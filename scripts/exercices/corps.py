"""Carte du corps, de face et de dos : une photo et un calque par muscle."""
from peindre import *
import os,shutil
from scipy.ndimage import grey_closing
D='public/corps/'; os.makedirs(D,exist_ok=True)
GR=['quadriceps','ischios','fessiers','mollets','pectoraux','dos','epaules','biceps','triceps','abdos']
o=Image.new('RGB',(560,560),'white')
for j,(src,face,z) in enumerate((('Side_Lateral_Raise_0','face',(162,132,200,148)),('Standing_Dumbbell_Calf_Raise_0','dos',(104,115,186,152)))):
    nom='corps_'+face; shutil.copy(f'{B}iuv/{src}.npz',f'{B}iuv/{nom}.npz'); c=cadre([src],.5,1.06); k=(c[2]-c[0])/320
    A=np.asarray(Image.open(f'{B}ex/{src}.jpg').convert('RGB')).copy(); x0,y0,x1,y1=[int(v) for v in(c[0]+z[0]*k,c[1]+z[1]*k,c[0]+z[2]*k,c[1]+z[3]*k)]
    for i in range(3): A[y0:y1,x0:x1,i]=grey_closing(A[y0:y1,x0:x1,i],size=(15,15))   # efface le logo du maillot
    Image.fromarray(A).save(f'{B}ex/{nom}.jpg',quality=96)
    T=(320,640); b=rendu(nom,[],[],c,T); b.save(f'{D}{face}.webp',quality=84,method=6); tot=b.resize((280,560))
    for g in GR:
        _,q=calque(nom,[g],[]); q=q.crop(c).resize(T,Image.LANCZOS)
        if np.asarray(q)[...,3].astype(float).sum()/255<900: continue
        q.save(f'{D}{face}-{g}.webp',quality=80,method=6); q=q.resize((280,560)); tot.paste(q,(0,0),q)
    o.paste(tot,(j*280,0))
o.save(B+'corps.png')
