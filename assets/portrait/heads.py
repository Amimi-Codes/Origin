# heads: keep the painted skin, replace the silhouette
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,cv2
from scipy.interpolate import splprep,splev,PchipInterpolator
from PIL import Image
P=os.path.dirname(os.path.abspath(__file__))+'/pic/L/'
CX,CY=505,470
def load(n): return np.array(Image.open(P+n+'.png').convert('RGBA')).astype(np.float32)
# half widths down the face, y -> w ; last number is the chin's y
UP=[(181,0),(185,55),(198,100),(226,142),(270,172),(325,189),(390,198),(445,200)]
# real jaws: cheek, a soft corner under the ear, then a chin with some width
SH={
'Oval':  [(500,199),(550,188),(600,171),(645,146),(685,109),(716,74),(740,45),(752,0)],
'Soft':  [(500,202),(550,195),(600,180),(645,155),(684,115),(712,78),(734,46),(745,0)],
'Heart': [(500,199),(550,184),(600,162),(645,132),(685,95),(716,62),(739,38),(751,0)],
'Slim':  [(500,195),(550,182),(600,165),(650,142),(696,106),(730,71),(754,43),(766,0)],
'Defined':[(500,199),(550,190),(600,177),(645,157),(686,121),(718,83),(743,53),(756,0)],
'Strong':[(500,202),(550,196),(600,186),(645,169),(686,136),(718,96),(743,62),(757,0)],
'Heavy': [(500,206),(550,204),(600,196),(645,179),(684,147),(714,105),(737,66),(750,0)],
}
def outline(name):
    r=UP+SH[name]; y=np.array([a for a,_ in r],float); w=np.array([b for _,b in r],float)
    # closed smooth curve
    X=np.r_[CX+w*.985,CX-w[-2:0:-1]*.985];Y=np.r_[y,y[-2:0:-1]]
    X=np.r_[X,X[0]];Y=np.r_[Y,Y[0]]
    t,_=splprep([X,Y],s=60,per=1);u=np.linspace(0,1,1500);return np.array(splev(u,t)).T
def polar(poly,n=2048):
    th=np.arctan2(poly[:,1]-CY,poly[:,0]-CX);r=np.hypot(poly[:,0]-CX,poly[:,1]-CY)
    o=np.argsort(th);th,r=th[o],r[o];g=np.linspace(-np.pi,np.pi,n)
    return np.interp(g,th,r,period=2*np.pi)
def polar_mask(a,n=2048):
    c,_=cv2.findContours((a>128).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c=max(c,key=cv2.contourArea)[:,0].astype(float);return cv2.GaussianBlur(polar(c,n)[None].astype(np.float32),(0,0),2)[0]
yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32)
TH=np.arctan2(yy-CY,xx-CX);RR=np.hypot(xx-CX,yy-CY)
def warp(img,Rs,Rt,inner=.55):
    i=(TH+np.pi)/(2*np.pi)*(len(Rs)-1);s=np.interp(i,np.arange(len(Rs)),Rs).astype(np.float32);t=np.interp(i,np.arange(len(Rt)),Rt).astype(np.float32)
    u=RR/t;k=np.clip((u-inner)/(1-inner),0,1);k=k*k*(3-2*k)
    src=RR+(s-t)*k
    f=src/np.maximum(RR,1e-3)
    m=img.copy();m[...,:3]*=m[...,3:]/255
    m=cv2.remap(m,CX+(xx-CX)*f,CY+(yy-CY)*f,cv2.INTER_CUBIC)
    a=np.clip(m[...,3:],0,255);m[...,:3]=np.where(a>0,m[...,:3]/np.maximum(a,1)*255,0);m[...,3:]=a
    return np.clip(m,0,255)
def mask(poly,s=4):
    m=np.zeros((1024*s,1024*s),np.uint8);cv2.fillPoly(m,[np.round(poly*s).astype(int)],255);return cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
