"""Rendu des photos de tous les exercices, cadrées et coloriées, dans travail/rendus. Lancer depuis la racine du dépôt."""
import sys,json,os,re,unicodedata; sys.path.insert(0,os.path.dirname(__file__)); from peindre import *
from concurrent.futures import ProcessPoolExecutor
ex=json.load(open('src/data/exercices.json'))['exercices']; db={x['id']:x for x in json.load(open(B+'fedb.json'))}
M="""Bodyweight_Squat ~Goblet_Squat Goblet_Squat Barbell_Squat Leg_Press Split_Squats ~One_Leg_Barbell_Squat Dumbbell_Lunges ~Single_Leg_Glute_Bridge ~Stiff-Legged_Dumbbell_Deadlift Stiff-Legged_Dumbbell_Deadlift Stiff-Legged_Barbell_Deadlift ~Ball_Leg_Curl Lying_Leg_Curls ~Standing_Dumbbell_Calf_Raise Standing_Calf_Raises Incline_Push-Up Pushups Push-Ups_With_Feet_Elevated Dumbbell_Floor_Press Dumbbell_Bench_Press Barbell_Bench_Press_-_Medium_Grip ~Handstand_Push-Ups Dumbbell_Shoulder_Press Standing_Military_Press ~Side_Lateral_Raise Side_Lateral_Raise ~Bent_Over_Two-Dumbbell_Row ~Suspended_Row One-Arm_Dumbbell_Row Seated_Cable_Rows ~Bent_Over_Two-Arm_Long_Bar_Row Superman ~Straight-Arm_Pulldown ~Wide-Grip_Lat_Pulldown Wide-Grip_Lat_Pulldown Pullups ~Dumbbell_Bicep_Curl Dumbbell_Bicep_Curl Push-Ups_-_Close_Triceps_Position Standing_Dumbbell_Triceps_Extension Triceps_Pushdown Plank Side_Bridge Dead_Bug""".split()
G={'quadriceps':'quadriceps','shoulders':'epaules','abdominals':'abdos','chest':'pectoraux','hamstrings':'ischios','triceps':'triceps','biceps':'biceps','lats':'dos','middle back':'dos','lower back':'dos','traps':'dos','calves':'mollets','glutes':'fessiers'}
EQ={'body only':'aucun','dumbbell':'halteres','barbell':'barre','e-z curl bar':'barre','cable':'poulie','machine':'machine','bands':'elastique','kettlebells':'kettlebell','other':'aucun'}
L=[dict(id=e['id'],src=m.lstrip('~'),proche=m[0]=='~',p=e['groupes'],s=e['secondaires']) for e,m in zip(ex,M)]
slug=lambda t:re.sub(r'[^a-z0-9]+','_',unicodedata.normalize('NFD',t).encode('ascii','ignore').decode().lower()).strip('_')
for t in open(os.path.dirname(__file__)+'/bibliotheque.txt').read().strip().split('\n'):
    i,n,c=t.split('|'); x=db[i]; p=list(dict.fromkeys(G[m] for m in x['primaryMuscles'] if m in G)); s=[m for m in dict.fromkeys(G[m] for m in x['secondaryMuscles'] if m in G) if m not in p]
    L.append(dict(id=slug(n),src=i,nom=n,consigne=c,p=p,s=s,materiel=EQ[x['equipment']],niveau={'beginner':1,'intermediate':2,'expert':3}[x['level']]))
assert len({e['id'] for e in L})==len(L)
O=B+'rendus/'; os.makedirs(O,exist_ok=True)
def un(e):
    n=[e['src']+'_0',e['src']+'_1']; b=[]; vus=[]
    for x in n:
        if not os.path.exists(f'{B}iuv/{x}.npz'): return e['id'],None
        I,U,V=np.load(f'{B}iuv/{x}.npz')['iuv'].astype(float); y,q=np.where(I>0); b.append((q.min(),y.min(),q.max(),y.max())); H,W=I.shape
        vus.append(float(np.max([muscle(m,I,U,V) for m in e['p']],0).sum()/max((I>0).sum(),1)))
    w=max(t[2] for t in b)-min(t[0] for t in b); h=max(t[3] for t in b)-min(t[1] for t in b)
    sens='h' if w/h>1.45 else 'u' if w>.75*min(H,h*1.12)+12 else 'v'
    if e['id'] in('planche',): sens='u'
    k0=1 if vus[1]>=vus[0]*.5 or e['id']=='planche' else 0
    for k,x in enumerate(n):
        if sens=='u' and k!=k0: continue
        c,t=(cadre([x],3.0,1.16),(780,260)) if sens=='h' else (cadre([x],1.5,1.12),(780,520)) if sens=='u' else (cadre(n,.75,1.12),(390,520))
        rendu(x,e['p'],e['s'],c,t).save(f"{O}{e['id']}-{k if sens!='u' else 0}.webp",quality=80,method=6)
    return e['id'],sens,round(max(vus),3)
if __name__=='__main__':
    import glob
    for f in glob.glob(O+'*'): os.remove(f)
    with ProcessPoolExecutor(5) as p: R={r[0]:r[1:] for r in p.map(un,L)}
    print('manquants',[i for i,r in R.items() if r[0] is None]); print('muscle peu visible',[(i,r[1]) for i,r in R.items() if r[0] and r[1]<.035])
    for e in L: e['sens']=R[e['id']][0]
    json.dump(L,open(B+'liste.json','w'),ensure_ascii=False,indent=1)
    W,H=236,157
    for pg in range(0,len(L),56):
        l=L[pg:pg+56]; o=Image.new('RGB',(8*(W+4),7*(H+15)),'white'); d=ImageDraw.Draw(o)
        for j,e in enumerate(l):
            x,y=(j%8)*(W+4),(j//8)*(H+15); d.text((x,y+1),e['id'][:38],fill='black'); g=lambda k:Image.open(f"{O}{e['id']}-{k}.webp")
            if e['sens']=='u': o.paste(g(0).resize((W,H)),(x,y+13))
            elif e['sens']: [o.paste(g(k).resize((W,78) if e['sens']=='h' else (117,H)),(x,y+13+k*79) if e['sens']=='h' else (x+k*119,y+13)) for k in(0,1)]
        o.save(f'{B}bib_{pg//56}.png')
