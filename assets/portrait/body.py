"""Neck and shoulders, and the teeth: painted here, centred on x=505."""
import numpy as np,cv2
import paint as Z
from paint import C,curve,over
f=np.float32;yy,xx=np.mgrid[0:1024,0:1024].astype(f);X=xx-C
# the right-hand edge from under the ear, down the neck, over the shoulder and off the page
BUILD={
'Sloped':  [(84,560),(82,660),(84,730),(100,784),(150,832),(230,872),(318,906),(382,944),(414,990),(424,1050)],
'Rounded': [(88,560),(86,660),(89,728),(108,780),(168,818),(262,842),(350,862),(418,902),(450,962),(458,1050)],
'Square':  [(92,560),(90,660),(94,726),(116,774),(180,802),(280,816),(376,824),(436,842),(466,884),(474,950),(476,1050)],
'Broad':   [(104,560),(103,660),(110,722),(138,766),(206,788),(310,798),(410,808),(474,834),(502,884),(510,960),(512,1050)],
'Angular': [(82,560),(80,660),(83,728),(100,782),(158,814),(258,834),(360,850),(438,862),(456,880),(458,950),(462,1050)],
}
def soft(P,s):
    m=np.zeros((1024,1024),np.uint8);cv2.fillPoly(m,[np.int32([(C+x,y) for x,y in P])],255);return cv2.GaussianBlur(m.astype(f)/255,(0,0),s)
def stroke(m,P,w,a=1.,t0=.1,t1=.05):
    x,_=curve([(C+p,q) for p,q in P],240)
    for i,(p,q) in enumerate(x):
        u=i/239;r=w/2*min(1,t0+u*4,t1+(1-u)*2.4)
        cv2.circle(m,(int(p*16),int(q*16)),max(1,int(r*16)),float(a),-1,cv2.LINE_AA,4)
def body(n):
    P=BUILD[n];x,_=curve(P,400);R=np.c_[C+x[:,0],x[:,1]];L=np.c_[C-x[:,0],x[:,1]];poly=np.r_[R,L[::-1]]
    m=np.zeros((4096,4096),np.uint8);cv2.fillPoly(m,[np.int32(np.round(poly*4))],255);al=cv2.resize(m,(1024,1024),interpolation=cv2.INTER_AREA).astype(f)/255
    dt=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5);g=(Z.noise(9)*.5+Z.noise(3)*.35)*.4;gs=Z.GR
    w=np.interp(yy[:,0],x[:,1],x[:,0]).astype(f)[:,None];base=P[4][1];col=P[3][1]+62   # col: the hollow between the collarbones
    # broad planes: rounded sides, right side turned from the light, trapezius falling back behind the collarbone
    u=X/np.maximum(w,1);sh=np.clip(np.abs(u)-.62,0,1)*1.05+np.clip(u-.25,0,1)*.24
    back=np.clip((col-14-yy-np.abs(X)*.02)/46,0,1)*np.clip((np.abs(X)-78)/40,0,1);sh=sh*.75+back*.17
    neck=np.clip((col-30-yy)/60,0,1)
    # the two long neck muscles, meeting at the hollow
    for s in(-1,1):
        sh+=soft([(s*74,640),(s*84,700),(s*30,col-4),(s*15,col+2),(s*20,col-26),(s*52,700)],5)*(.13 if s<0 else .20)
        sh-=soft([(s*58,650),(s*70,690),(s*24,col-14),(s*18,col-22),(s*44,690)],6)*(.13 if s<0 else .04)
    sh+=soft([(-15,col-12),(15,col-12),(9,col+12),(-9,col+12)],5)*.42
    # collarbones: light on top, shade below
    for s in(-1,1):
        cb=[(s*24,col+6),(s*70,col-2),(s*140,col-8),(s*210,col-20),(s*min(290,P[-3][0]*.68),col-38)]
        k=np.zeros((1024,1024),f);stroke(k,[(a,b+13) for a,b in cb],22);sh+=cv2.GaussianBlur(k,(0,0),7)*.30
        k=np.zeros((1024,1024),f);stroke(k,[(a,b-7) for a,b in cb],13);sh-=cv2.GaussianBlur(k,(0,0),4)*(.26 if s<0 else .16)
    # round of the shoulder and the fold above the arm
    for s in(-1,1): sh+=soft([(s*(P[-3][0]*.70),col+70),(s*(P[-3][0]*.80),col+60),(s*(P[-3][0]*.77),1050),(s*(P[-3][0]*.60),1050)],16)*.17
    sh+=np.clip((yy-950)/200,0,1)*.12
    # the head's shadow: a clear painted edge
    e=np.zeros((1024,1024),np.uint8);cv2.fillPoly(e,[np.int32([(C-130,540),(C+130,540),(C+118,742),(C+72,776),(C+30,790),(C-12,778),(C-56,742),(C-118,700)])],255)
    cast=np.clip((cv2.GaussianBlur(e.astype(f)/255,(0,0),6)+g*.05-.42)*4.5,0,1)
    sh=sh+g*.030+gs*.022
    # laid down in flat strokes with soft edges
    k=7.;v=cv2.medianBlur(np.clip(sh+.2,0,1.3).astype(f),5)*k;fr=v-np.floor(v);v=(np.floor(v)+np.clip((fr-.5)*2.4+.5,0,1))/k-.2;sh=.6*v+.4*sh
    o=np.zeros((1024,1024,4),f)
    over(o,(92,32,30),np.clip(sh,0,.8)*.95);over(o,(255,232,200),np.clip(-sh,0,.4)*1.1);over(o,(52,16,26),cast*.60)
    rim=np.clip(1-np.abs(dt-6)/4,0,1)*(X<-60)*np.clip((yy-700)/60,0,1)*np.clip(.55+g*.5,0,1);over(o,(255,206,132),rim*.55)
    k=np.zeros((1024,1024),f)
    for s in(-1,1):
        stroke(k,[(s*18,col+7),(s*66,col+4),(s*140,col-1),(s*206,col-14)],4.2);stroke(k,[(s*64,718),(s*44,756),(s*22,col-14),(s*17,col+2)],3.4)
        stroke(k,[(s*(P[-3][0]*.80),1030),(s*(P[-3][0]*.775),995),(s*(P[-3][0]*.78),965)],4)
    over(o,(52,18,18),cv2.GaussianBlur(k,(0,0),.7)*.72)
    over(o,(34,12,12),np.clip(1-(dt-2.4)/1.5,0,1))
    o[...,3]*=al;return al*255,np.clip(o,0,255)
# teeth. y is measured from the line between the lips; +1 hangs down, -1 stands up
FANG={'Upper pair':[(-1,1),(1,1)],'Lower pair':[(-1,-1),(1,-1)],'One upper':[(-1,1)],'One lower':[(1,-1)],'All four':[(-1,1),(1,1),(-1,-1),(1,-1)]}
def fangs(n,line=636):
    S=8;x0,y0=C-60,line-40;H=80*S;W=120*S;o=np.zeros((H,W,4),f);Y,XX=np.mgrid[0:H,0:W].astype(f)
    for s,d in FANG[n]:
        big=d>0;cx=s*(29 if big else 23);L=21 if big else 18;w=5.0 if big else 4.6
        t=np.clip(((Y/S+y0-line)*d+3)/(L+3),-.2,1.2);mid=cx+s*(1.6*np.sin(t*2.2)-2.2*t*t)      # a slight curve in towards the middle
        r=w*np.clip(1-t,0,1)**.62*(1-.10*np.exp(-((t-.12)/.1)**2));dx=(XX/S+x0-C-mid);u=dx/np.maximum(r,.05)
        a=np.clip((r-np.abs(dx))*S*.5+.5,0,1)*(t>0)*(t<1)
        over(o,(233,222,196),a);over(o,(176,140,96),a*np.clip(.42-t,0,1)*1.3)                  # ivory, darker at the root
        over(o,(120,82,66),a*np.clip(u*.9-.12,0,1)*.62);over(o,(255,252,240),a*np.exp(-((u+.34)/.2)**2)*np.clip(1.1-t,0,1)*.9)
        over(o,(206,216,220),a*np.clip(t-.72,0,1)*1.4)                                        # the tip is slightly see-through
        over(o,(60,18,20),a*np.clip(1-t/.24,0,1)*.62)                                         # tucked under the lip
        over(o,(40,14,14),np.clip(1-np.abs(np.abs(dx)-r)/.75,0,1)*(t>.02)*(t<1.02)*.85)
        over(o,(60,16,20),np.clip(1-np.abs(dx-r-1.7)/2.2,0,1)*(t>.08)*np.clip(1-t,0,1)*.33)   # its shadow on the lip
    pm=o.copy();pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,(120,80),interpolation=cv2.INTER_AREA);b=np.zeros((1024,1024,4),f);q=pm[...,3:];pm[...,:3]=np.where(q>0,pm[...,:3]/np.maximum(q,1)*255,0);b[y0:y0+80,x0:x0+120]=pm;return np.clip(b,0,255)
if __name__=='__main__':
    from PIL import Image
    import heads as H
    o=np.zeros((1024,1024*5,3),f)
    F,L=H.load('head_shape_1_fill'),H.load('head_shape_1_line');Rs=H.polar_mask(F[...,3],512)
    for i,(n,h) in enumerate(zip(BUILD,H.SH)):
        c=np.ones((1024,1024,3),f)*(236,220,184);al,l=body(n);sk=np.array((207,148,104),f)
        def lay(rgb,a): c[:]=c*(1-a[...,None])+np.array(rgb,f)*a[...,None]
        lay(sk,al/255);lay(l[...,:3],l[...,3]/255);po=H.outline(h);hl=H.warp(L,Rs,H.polar(po,512).astype(f));lay(sk,H.mask(po));lay(hl[...,:3],hl[...,3]/255);t=fangs(list(FANG)[i]);lay(t[...,:3],t[...,3]/255)
        o[:,i*1024:(i+1)*1024]=c
    Image.fromarray(o.clip(0,255).astype(np.uint8)).resize((2300,460)).save('pic/b.png');Image.fromarray(o[590:690,440:570].clip(0,255).astype(np.uint8)).resize((520,400)).save('pic/f.png')
