# the species portraits: the pictures themselves, and small pixel versions of them for the tiles
# python3 pix.py <finished pictures> <renders> <where to>
import sys,os
import numpy as np
from PIL import Image,ImageEnhance
T,R,O=sys.argv[1:];os.makedirs(O,exist_ok=True)
SRC=dict(Orc=62,Dragonborn=63,Tiefling=64,Aasimar=65,Gnome=71,**{'Goliath-Hill':75})
CROP={n:(92,y,840) for n,y in dict(Orc=70,Human=110,Elf=100,Dwarf=110,Halfling=100,Goliath=120).items()};CROP.update(Dragonborn=(8,20,820),Tiefling=(47,55,930),Aasimar=(47,55,930),Gnome=(47,55,930)) # big hair, horns and halo: further out, a little cut off at the top
def pixel(n,N=64):
    x,y,s=CROP[n];im=Image.open(f'{R}/{n}_cut.png').convert('RGBA').crop((x,y,x+s,y+s))
    a=np.asarray(im).astype(float);p=a[...,:3]*a[...,3:]/255
    f=lambda z:np.asarray(Image.fromarray(z.astype(np.float32)).resize((N,N),Image.BOX))
    al=f(a[...,3]);c=np.stack([f(p[...,i]) for i in range(3)],-1)/np.maximum(al,1)[...,None]*255
    im=Image.fromarray(c.clip(0,255).astype(np.uint8));im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.35)).enhance(1.25)
    on=al>115;im=np.asarray(im.quantize(28,Image.MEDIANCUT,dither=Image.NONE).convert('RGB')) if 0 else np.asarray(im)
    px=Image.fromarray(im[on][None]);q=px.quantize(96 if 'Bronze' in n or 'Hill' in n else 28,Image.MEDIANCUT,dither=Image.NONE).convert('RGB');out=np.zeros((N,N,4),np.uint8);out[on]=np.c_[np.asarray(q)[0],np.full(on.sum(),255)]
    pad=np.pad(on,1);near=pad[:-2,1:-1]|pad[2:,1:-1]|pad[1:-1,:-2]|pad[1:-1,2:];out[near&~on]=(26,14,18,255)
    Image.fromarray(out).save(f'{O}/{n.lower()}-pixel.png',optimize=True)
CROP.update({'Elf-Wood':CROP['Elf'],'Elf-Drow':CROP['Elf'],'Elf':(47,55,930),'Tiefling-Abyssal':(47,30,930),'Tiefling-Chthonic':(47,30,930),'Goliath-Fire':(47,0,930),'Gnome-Forest':(47,60,930),'Half-Elf':(47,60,930),'Half-Orc':(47,60,930),'Dwarf-Mountain':(47,60,930),'Halfling-Stout':(47,60,930),**{'Dragonborn-'+c:(20,50,940) for c in('Black','Copper','Gold','Green','Silver')}})
for f in os.listdir(R):
    if f.endswith('_cut.png'): n=f[:-8];CROP.setdefault(n,CROP.get(n.split('-')[0]));pixel(n)
for f in os.listdir(R):
    if f.endswith('_cut.png'): continue
    n=f[:-4];im=Image.open(f'{T}/t{SRC[n]}.webp' if n in SRC else f'{R}/{f}').convert('RGB').resize((900,900),Image.LANCZOS);im.save(f'{O}/{n.lower()}.webp',quality=84,method=6)
