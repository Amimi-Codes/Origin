"""The set's own painted eyes, lifted off the tan skin that was baked into them."""
import numpy as np,cv2
from heads import load
INK='#2a1512'
DEF='<defs>'+''.join(f'<filter id="b{n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{n}"/></filter>' for n in(2,5,9))+'</defs>'
def svg(b): return f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">{DEF}{b}</svg>'
def pts(ps): return 'M'+'L'.join(f"{x:.1f} {y:.1f}" for x,y in ps)+'Z'
# openings traced at 6.5x: left eye from x=355, right eye from x=535, y from 415
P={1:([(98,216),(160,185),(230,158),(290,141),(420,130),(540,148),(620,175),(700,215),(768,256),(748,268),(660,262),(600,268),(500,274),(400,279),(310,271),(220,256),(150,235)],
      [(135,248),(165,222),(230,195),(300,165),(380,145),(470,138),(570,150),(650,180),(720,215),(758,236),(700,255),(620,270),(520,275),(430,270),(340,262),(250,258),(160,258)]),
2:([(125,192),(190,165),(270,140),(350,128),(440,125),(530,135),(600,160),(660,200),(715,240),(750,262),(690,258),(600,258),(540,260),(480,264),(410,269),(330,267),(250,244),(180,215)],
   [(135,240),(170,215),(230,190),(300,165),(370,143),(450,130),(540,135),(620,155),(690,180),(735,205),(700,232),(620,254),(560,261),(480,265),(400,261),(330,257),(240,250),(180,248)]),
3:([(155,196),(220,165),(290,142),(370,131),(450,129),(530,140),(590,160),(640,185),(700,215),(712,232),(680,236),(620,226),(530,242),(470,257),(400,261),(330,261),(270,251),(210,228)],
   [(185,212),(240,190),(300,165),(340,146),(430,136),(520,136),(600,150),(660,175),(700,198),(680,215),(620,244),(550,261),(500,265),(430,257),(370,240),(300,224),(230,221),(190,226)])}
I={1:((419.3,442.7,21.8),(605,442.7,21.2)),2:((419,442.7,22.8),(605.2,442.7,21.8)),3:((418.8,436.5,19),(604.7,437,18.8))}
def poly(ps,x0,s=8):
    m=np.zeros((1024*s//2,1024*s),np.uint8);p=np.array(ps,float)/6.5+[x0,415];q=np.r_[p,p[:1]]
    from scipy.interpolate import splprep,splev
    t,_=splprep(q.T,s=1.2,per=1);p=np.array(splev(np.linspace(0,1,300),t)).T
    cv2.fillPoly(m,[np.round(p*s).astype(int)],255);m=cv2.resize(m,(1024,512),interpolation=cv2.INTER_AREA);return np.r_[m,np.zeros_like(m)].astype(np.float32)/255
yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32)
def parts(n,relative):
    a=load(f'eye_shape_{n}');op=np.maximum(poly(P[n][0],355),poly(P[n][1],535))
    lids=relative(a);lids[...,3]*=1-op
    white=a.copy();white[...,3]=op*255
    disc=sum(np.clip(r+.5-np.hypot(xx-x,yy-y),0,1) for x,y,r in I[n])
    # a clean iris: paint out the round pupil, then keep only light and shade
    pu=np.zeros((1024,1024),np.uint8)
    rgb=np.clip(a[...,:3],0,255).astype(np.uint8)
    lum=a[...,:3]@np.array([.3,.59,.11],np.float32)
    sh=np.zeros((1024,1024),np.float32)
    for x,y,r in I[n]:
        d=np.hypot(xx-x,yy-(y-3));m=d<r*.60;pu[m]=255
    clean=cv2.inpaint(rgb,pu,4,cv2.INPAINT_TELEA).astype(np.float32);cl=clean@np.array([.3,.59,.11],np.float32)
    q=cl/118;dk=np.clip(1-q,0,1);lt=np.clip((q-1)*.7,0,.8)
    # the upper lid's shadow, painted back over where the pupil was
    line=np.zeros_like(a);line[...,:3]=np.where((lt>dk)[...,None],np.array([255,240,190],np.float32),np.array([22,10,8],np.float32));line[...,3]=np.maximum(dk*.95,lt)*255*disc
    return lids,white,op,disc,line
def pupil(n,kind):
    o=np.zeros((1024,1024,4),np.float32);o[...,:3]=(14,7,7)
    S=6
    for x,y,r in I[n]:
        y=y-2;u,v=(xx-x)/r,(yy-y)/r;d=np.hypot(u,v);aa=lambda z:np.clip(z*r+.5,0,1)
        m={'Round':lambda:aa(.40-d),'Wide':lambda:aa(.58-d),'Small':lambda:aa(.24-d),'Slit':lambda:aa((.17*np.sqrt(np.clip(1-(v/.95)**2,0,1))-np.abs(u))),'Goat':lambda:np.minimum(aa(.62-np.abs(u)),aa(.17-np.abs(v))),
           'Star':lambda:aa(.62-(np.sqrt(np.abs(u)+1e-4)+np.sqrt(np.abs(v)+1e-4))**2*.62-.0*d)}.get(kind,lambda:0*d)()
        o[...,3]=np.maximum(o[...,3],m*255)
    w=np.zeros_like(o)
    if kind in('Blind','Glow'):
        o[...,:3]=(255,255,250)
        for x,y,r in I[n]:
            d=np.hypot(xx-x,yy-y)/r;o[...,3]=np.maximum(o[...,3],(np.clip(1.05-d,0,1)*(.85 if kind=='Blind' else 1))*220)
    else:
        for x,y,r in I[n]:
            for dx,dy,R,k in((-.22,-.24,.125,255),(.34,.40,.07,120)):
                h=np.clip(R*r+.5-np.hypot(xx-x-dx*r,yy-y-dy*r),0,1)*k;o[...,:3]=np.where((h>40)[...,None],255,o[...,:3]);o[...,3]=np.maximum(o[...,3],h)
    return o
# name: base eye, then scale, tilt and place of each eye
VAR={'Winged':(1,{}),'Almond':(2,{}),'Hooded':(3,{}),'Open':(2,dict(sy=1.16)),'Gentle':(2,dict(rot=9,sy=1.06)),'Cat':(1,dict(rot=-8,sy=.98)),'Narrow':(3,dict(sy=.84)),'Doe':(1,dict(sy=1.18,sx=.97,rot=3)),'Sly':(2,dict(sy=.84,rot=-6)),'Tired':(3,dict(rot=8,sy=1.03)),'Close-set':(2,dict(dx=-7,sx=.95)),'Wide-set':(1,dict(dx=6,sx=.94,sy=1.04))}
PUP=('Round','Wide','Small','Slit','Goat','Star','Glow','Blind')
