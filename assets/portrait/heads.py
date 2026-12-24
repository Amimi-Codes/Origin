# heads: keep the painted skin, replace the silhouette
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,cv2
from scipy.interpolate import splprep,splev,PchipInterpolator
from PIL import Image
P=os.path.dirname(os.path.abspath(__file__))+'/pic/L/'
CX,CY=505,470
def load(n): return np.array(Image.open(P+n+'.png').convert('RGBA')).astype(np.float32)
# half widths down the face, y -> w ; the last number is the chin's y
SKULL=[(176,0),(179,46),(190,84),(215,124),(258,159),(315,183),(385,195),(445,195)]
WIDE=[(176,0),(179,48),(190,88),(215,130),(258,167),(315,192),(385,202),(445,199)]
SLIM=[(176,0),(179,44),(190,80),(215,117),(258,150),(315,173),(385,190),(445,197)]
SH={
'Oval':   SKULL+[(500,189),(550,177),(600,159),(645,135),(685,106),(716,77),(740,46),(754,0)],
'Round':  SKULL+[(500,196),(550,192),(600,178),(640,155),(675,123),(703,86),(724,49),(735,0)],
'Square': SKULL+[(500,193),(550,190),(600,184),(638,173),(668,153),(698,118),(724,78),(740,47),(747,0)],
'Long':   SKULL+[(500,189),(550,184),(600,176),(650,161),(695,133),(732,95),(760,58),(776,0)],
'Heart':  WIDE+[(500,190),(550,173),(600,149),(645,121),(685,92),(716,66),(740,40),(754,0)],
'Diamond':SLIM+[(500,195),(550,181),(600,158),(645,131),(685,101),(716,73),(741,44),(756,0)],
}
def outline(name):
    r=SH[name]; y=np.array([a for a,_ in r],float); w=np.array([b for _,b in r],float)
    # closed smooth curve
    X=np.r_[CX+w*.985,CX-w[-2:0:-1]*.985];Y=np.r_[y,y[-2:0:-1]]
    X=np.r_[X,X[0]];Y=np.r_[Y,Y[0]]
    t,_=splprep([X,Y],s=30,per=1);u=np.linspace(0,1,1500);return np.array(splev(u,t)).T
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
