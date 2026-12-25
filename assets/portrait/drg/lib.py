import cv2,json,re,numpy as np
A='/home/user/DndCharacterCreation/assets/portrait/'
t=open(A+'parts.js').read();BOX=json.load(open('dr/box0.json'));f=np.float32
yy,xx=np.mgrid[0:1024,0:1024].astype(f)
blur=lambda a,s:cv2.GaussianBlur(a.astype(f),(0,0),s)
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def page(n):
    im=cv2.imread('dr/'+n+'.webp',-1).astype(f);x,y,w,h=BOX[n];o=np.zeros((1024,1024,4),f);im=im if im.shape[2]==4 else np.dstack([im,np.full(im.shape[:2],255,f)]);o[y:y+h,x:x+w]=im;return o
def grey(n):
    l=page(n);a=l[...,3]/255;return 128*(1-a)+(l[...,:3]@f([.11,.59,.3]))*a
mask=lambda n:page(n+'_f')[...,3]/255
