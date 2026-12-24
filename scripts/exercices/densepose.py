"""DensePose (modèle R101 en TorchScript, m.ts) sur les photos de ex/ : écrit out/<photo>.npz. Un argument : la part à traiter, de 0 à 3."""
import torch,torchvision,numpy as np,glob,os,sys,time
from torchvision.io import read_image,ImageReadMode
torch.set_num_threads(12); m=torch.jit.load('m.ts',map_location='cpu').eval()
fs=sorted(glob.glob('ex/*.jpg'))[int(sys.argv[1])::4]
import torch.nn.functional as F
for f in fs:
    o='out/'+os.path.basename(f)[:-4]+'.npz'
    if os.path.exists(o): continue
    x=read_image(f,ImageReadMode.RGB); H,W=x.shape[1:]
    with torch.no_grad(): b,c,s,u,v=m(x.flip(0).float())
    if len(b)==0: print('rien',f); continue
    a=(b[:,2]-b[:,0])*(b[:,3]-b[:,1]); k=int(a.argmax())
    x0,y0,x1,y1=[int(t) for t in b[k].round()]; w,h=max(x1-x0,1),max(y1-y0,1)
    up=lambda t:F.interpolate(t[k:k+1],(h,w),mode='bilinear',align_corners=False)[0]
    S=up(s).softmax(0); C=up(c).argmax(0)>0; I=S.argmax(0)*C
    U=up(u).gather(0,I[None])[0].clamp(0,1); V=up(v).gather(0,I[None])[0].clamp(0,1)
    R=np.zeros((3,H,W),np.float32); X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x1,W),min(y1,H)
    for j,t in enumerate((I,U,V)): R[j,Y0:Y1,X0:X1]=t.numpy()[Y0-y0:Y1-y0,X0-x0:X1-x0]
    np.savez_compressed(o,iuv=R.astype(np.float16),n=len(b))
print('fini',sys.argv[1],len(fs))
