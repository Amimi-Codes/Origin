"""Dragonborn: painted busts (Canva), eight pictures on one sheet, split into scales, horns, eye, and light and shade.
drg/sheet.webp: heavy head with no horns, long, curled, crown; then the sleek head with the same four."""
import os,numpy as np,cv2
f=np.float32
HEADS=('Heavy','Sleek');HORNS=('Long','Curled','Crown')
CROP={'Heavy':(158,196),'Sleek':(139,163)};SIZE=758 # out of 1024
EYE={'Heavy':(578,481),'Sleek':(561,484)}
MUZZLE={'Heavy':(600,560,740,680),'Sleek':(420,540,730,670)}
def split(path,head,horn):
    im=cv2.imread(path)[...,::-1];K=im.shape[0]//3;i=HEADS.index(head)*4+horn;im=im[i//3*K:i//3*K+K,i%3*K:i%3*K+K];x0,y0=CROP[head];s=K/1024
    im=cv2.resize(im[int(y0*s):int((y0+SIZE)*s),int(x0*s):int((x0+SIZE)*s)],(1024,1024),interpolation=cv2.INTER_AREA).astype(f)
    at=lambda p:((p[0]-x0)*1024/SIZE,(p[1]-y0)*1024/SIZE)
    # the paper: white touching the edge of the page, and the gaps inside curled horns
    lo=im.min(-1);n,L,S,_=cv2.connectedComponentsWithStats((lo>236).astype(np.uint8),connectivity=4);edge=set(L[0])|set(L[:700,0])|set(L[:700,-1]);bg=np.isin(L,[k for k in range(1,n) if k in edge or S[k,4]>260])
    d=cv2.distanceTransform((~bg).astype(np.uint8),cv2.DIST_L2,5);lum=im@np.array([.3,.59,.11],f);al=np.where(d>3,1,np.clip((250-lum)/130,0,1))*(~bg)
    hi=im.max(-1);sat=(hi-lo)/np.maximum(hi,1);yy,xx=np.mgrid[0:1024,0:1024].astype(f)
    warm=(sat>.38)&(im[...,0]>im[...,2]+22);ex,ey=at(EYE[head]);near=np.hypot(xx-ex,(yy-ey)*1.3)<30
    # horns: every warm patch away from the eye, with the ink lines across them closed in
    h=cv2.morphologyEx((warm&~near).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));n,L,S,_=cv2.connectedComponentsWithStats(h);h=np.isin(L,[k for k in range(1,n) if S[k,4]>350]).astype(np.uint8) if horn else h*0
    h=cv2.GaussianBlur(h.astype(f),(0,0),1.1)*(al>0)
    e=cv2.morphologyEx((warm&near).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)).astype(f);e=cv2.GaussianBlur(e,(0,0),.8)
    a,b=at(MUZZLE[head][:2]);c,g=at(MUZZLE[head][2:]);box=(xx>a)&(xx<c)&(yy>b)&(yy<g)
    t=((lum>150)&(sat>.085)&(im[...,0]>im[...,2]+14)&box).astype(np.uint8);n,L,S,_=cv2.connectedComponentsWithStats(t);t=np.isin(L,[k for k in range(1,n) if S[k,4]>45]).astype(f);t=cv2.GaussianBlur(cv2.morphologyEx(t,cv2.MORPH_CLOSE,np.ones((3,3))),(0,0),.7)*(1-h)
    # light and shade against the middle tone of each part
    ref=lambda m:float(np.median(lum[(m>.9)&(al>.9)])) if (m>.9).any() else 1.
    skin=(1-h)*(1-e);q=lum/(ref(skin)*1.02*skin+ref(h)*1.05*h*(1-e)+ref(e)*1.0*e);dk=np.clip(1-q,0,1);lt=np.clip((q-1)*.95,0,.75)
    o=np.zeros((1024,1024,4),f);w=(lt>dk)[...,None];o[...,:3]=np.where(w,np.array([255,243,220],f),np.array([22,9,14],f));o[...,3]=np.maximum(dk*1.04,lt).clip(0,1)*255
    o[...,:3]=o[...,:3]*(1-t[...,None])+(im*np.array([1.03,1,.94],f)).clip(0,255)*t[...,None];o[...,3]=o[...,3]*(1-t)+255*t
    # soft outer edge: only ink, no paper
    rim=np.clip(1-(d-1)/2.2,0,1)[...,None]*(1-t[...,None]);o[...,:3]=o[...,:3]*(1-rim)+np.array([22,9,14],f)*rim;o[...,3]=np.maximum(o[...,3],rim[...,0]*200)*al
    return dict(line=o,skin=al*(1-h)*(1-e)*(1-t)*255,horn=al*h*(1-e)*255,eye=al*e*255)
if __name__=='__main__':
    C={'skin':(168,47,53),'horn':(74,64,72),'eye':(240,208,96)};out=[]
    for hd in HEADS:
        for hn in range(4):
            r=split('drg/sheet.webp',hd,hn);c=np.ones((1024,1024,3),f)*(236,220,184)
            for k,v in C.items(): a=r[k][...,None]/255;c=c*(1-a)+np.array(v,f)*a
            a=r['line'][...,3:]/255;out.append(c*(1-a)+r['line'][...,:3]*a)
    cv2.imwrite('drg/t.png',cv2.resize(np.vstack([np.hstack(out[:4]),np.hstack(out[4:])]),(2400,1200),interpolation=cv2.INTER_AREA)[...,::-1])
