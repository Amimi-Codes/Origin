# Cuts new clothes from the painted ones (lace, embroidery, sleeves, leather, plate) and sculpts the rest with wear.py.
# python3 gowns.py <folder with parts.js> <folder with the full paintings> <scratch folder> [pieces]
# ("mask" is run on its own, and "names" last)
import os,sys
os.environ.setdefault('PAGE','[0,140,1024,570]' if sys.argv[4:]==['mask'] else '[0,470,1024,554]')
from wear import *
import cv2
SRC=sys.argv[2] if len(sys.argv)>2 else 'c'
def src(n):return np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB')).astype(np.float32)
f32=lambda a:a.astype(np.float32)
_n=pic('neck2');BODYM=np.zeros((1024,1024));BODYM[538:]=_n[...,3]/255;BODYM[538:560]=BODYM[565];BODYM=np.clip(N.zoom(BODYM[Y0:Y0+H],S,order=1),0,1)
WEAR=grow(BODYM,5)                       # what cloth on a body covers
V=np.abs(X-C)                            # out from the middle
mir=lambda p:[(2*C-x,y) for x,y in p]
TEAL,WHITE,GOLDC=(15,78,86),(186,178,163),(190,146,72)
ROUND=G(edge(BODYM,70,.55),6)+9*np.exp(-((V-120)/75)**2-((Y-1005)/60)**2)
hue_=lambda a:(a.max(-1)-a.min(-1))/np.maximum(a.max(-1),1)
near=lambda p:_near(tuple(map(tuple,p)))
_c={}
def _near(p):  # for every pixel: how far along the line, and how far to its left (down) or right (up)
    if p in _c:return _c[p]
    from scipy.spatial import cKDTree
    q=curve(p,False);q=q[np.r_[True,np.hypot(*np.diff(q,axis=0).T)>1e-6]];l=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,l[-1],.5);r=np.c_[np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])]
    g=np.gradient(r,axis=0);g/=np.hypot(*g.T)[:,None];d,i=cKDTree(r).query(np.c_[X.ravel(),Y.ravel()],workers=1);dx,dy=X.ravel()-r[i,0],Y.ravel()-r[i,1];s=np.sign(g[i,0]*dy-g[i,1]*dx)
    _c[p]=(f32(t[i].reshape(X.shape)),f32((d*s).reshape(X.shape)),l[-1]);return _c[p]
def strip(im,p,up,down):  # a painted border, pulled straight: rows go from `up` above the line to `down` below it
    q=curve(p,False);l=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,l[-1],.5);r=np.c_[np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])];r=N.gaussian_filter1d(r,8,axis=0,mode='nearest')
    g=np.gradient(r,axis=0);g/=np.hypot(*g.T)[:,None];o=np.arange(-up,down,.5)[:,None]
    return cv2.remap(im,f32(r[:,0]-g[:,1]*o),f32(r[:,1]+g[:,0]*o),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
def lay(t,p,k=1.,up=0,start=0,flip=False,mid=True):  # that border along a new line; it turns round at each end, and starts again from the middle
    s,d,l=near(p);u=np.abs(s-l/2) if mid else s;u=(u/k+start)*2;n=t.shape[1]-1;u=np.abs((u+n)%(2*n)-n)
    v=(d/k*(-1 if flip else 1)+up)*2;return cv2.remap(f32(t),f32(u),f32(v),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
def place(im,k,sx,sy,px,py,turn=0,flip=False):  # a whole painted piece: its (sx,sy) goes to (px,py), k times the size
    x,y=(X-px)/k,(Y-py)/k
    if flip:x=-x
    c,s_=np.cos(np.radians(turn)),np.sin(np.radians(turn));return cv2.remap(f32(im),f32(sx+c*x+s_*y),f32(sy-s_*x+c*y),cv2.INTER_CUBIC if im.ndim==3 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
def smask(p,smooth=True,soft_=.8):
    m=np.zeros((1280,1280),np.uint8);q=curve(p) if smooth else np.array(p);cv2.fillPoly(m,[np.int32(np.round(q*16))],255,cv2.LINE_AA,4);return cv2.GaussianBlur(f32(m)/255,(0,0),soft_)
# ---- the borders ----
_g=src('c_gown');_l=[(299,1016),(330,1005),(362,999),(398,999),(440,1009),(490,1031),(540,1057),(590,1088),(622,1108)]
RIM=strip(_g,_l,5.5,8)[:,60:-60];_w=strip(_g,_l,74,-5)
_h=N.gaussian_filter(hue_(_w),1.2);_top=np.array([np.argmax(_h[:,i]>.2) for i in range(_w.shape[1])]);_top=N.percentile_filter(_top,35,9);_a=np.clip((np.arange(_w.shape[0])[:,None]-_top[None])/2.,0,1)
LACE=np.dstack([_w,_a*255])[:,30:-60]
VINE=strip(src('c_robe'),[(62,1090),(100,1098),(140,1123),(200,1163),(260,1189),(330,1213),(395,1230),(440,1254)],64,7)[:,70:-30]
PRIM=strip(src('a_plate'),[(441,925),(470,954),(505,980),(545,1003),(590,1027),(630,1048)],2,30)
STUD=strip(src('a_leather'),[(402,741),(450,763),(500,780),(560,790),(635,795)],3,52)
GEM=(_g,smask([(645,1080),(660,1104),(673,1116),(660,1130),(652,1146),(668,1170),(668,1198),(660,1208),(672,1216),(662,1228),(662,1246),(648,1278),(645,1279),(634,1246),(634,1228),(622,1216),(634,1208),(626,1198),(626,1170),(640,1146),(632,1130),(618,1116),(632,1104)],False))
def trim(pc,t,p,k=1.,up=0,shadow=.6,**q):
    c=lay(t,p,k,up,**q);m=lay(np.ones(t.shape[:2])*255,p,k,up,**q)/255 if t.shape[2]==3 else c[...,3]/255;s,d,l=near(p);m=m*((s>.6)&(s<l-.9));return pc.add(c[...,:3],m*WEARX(pc),shadow,(.8,3),2.6)
WEARX=lambda pc:WEAR if getattr(pc,'on',1) else 1.
def gem(pc,x,y,k,top=1180):c=place(GEM[0],k,646,top,x,y);m=place(GEM[1],k,646,top,x,y);return pc.add(c,m,.6,(1,2.5),2)
def brooch(pc,x,y,r=15,stone=(24,96,104)):
    d=np.hypot(X-x,Y-y);an=np.arctan2(Y-y,X-x);R=r*(1+.07*np.cos(an*12));m=np.clip((R-d)*S+.5,0,1);h=2.4*np.sqrt(np.clip(1-((d-r*.8)/(r*.24))**2,0,1))+1.2*np.exp(-((d-r*.62)/1)**2)
    pc.add(ink(lit(h,GOLDC,STEEL,.6,22,.04,.45),m,.9,.85),m,.65,(1,2.6),2);q=np.clip((r*.56-d)*S+.5,0,1);g=np.sqrt(np.clip((r*.56)**2-d*d,0,None));c=lit(g*.9,stone,1,.9,40,0)+np.array(stone)[None,None]*np.clip((X-x+Y-y)/r,0,1)[...,None]*.9;return pc.add(ink(c,q,1,.8),q,.3,(.4,.8),.6)
def cloth(pc,m,h,col=TEAL,gloss=.05,inkw=1.4,shadow=.55,tex=None,deepen=.05):
    c=lit(h,col,(CLOTH-1)*.55+1 if tex is None else tex,gloss,9,deepen);return pc.add(ink(c,m,inkw,.85),m,shadow,(1,4),4)
def neckline(p): # everything on the body below a line that goes from edge to edge
    return np.clip((Y-np.interp(X,*curve(p,False).T))*S+.5,0,1)
sym=lambda p:p+mir(p[::-1][1:] if abs(p[-1][0]-C)<.1 else p[::-1])   # left side first, ending at or before the middle
def fan(cx,cy,seed,n=.12,along=.02,k=140): # folds that run out from a point
    return look(np.arctan2(X-cx,Y-cy)*k,np.hypot(X-cx,Y-cy),seed,n,along,.8)
def lace_yoke():  # sheer net, sewn with the flowers of the painted lace
    a,b=(X+Y*.62)/11,(X-Y*.62)/11;net=np.maximum(np.exp(-((a%1-.5)*7)**2),np.exp(-((b%1-.5)*7)**2));dot=np.exp(-(((a%1-.5)**2+(b%1-.5)**2)*42));o=.34+.3*net+.35*dot
    c=(np.array([168,156,138.])*(1.02+.1*net+.3*dot+.03*noise(3,3))[...,None]).clip(0,255)
    F=[(395,966,21),(512,1015,20),(228,929,20),(140,896,19)];r=np.random.RandomState(8);k=0
    for i,y in enumerate(range(676,1010,37)):
        for j in range(-1,12):
            u=(j+(i%2)*.5)*48;z0=(-1,1) if u else (1,);tn=r.randint(360)
            for z in z0:
                x=C+z*u;fx,fy,fr=F[(i+j)%4];w_=np.s_[max(0,int((y-Y0-24)*S)):max(0,int((y-Y0+24)*S)),max(0,int((x-24)*S)):max(0,int((x+24)*S))]
                if X[w_].size==0:continue
                xx,yy=X[w_],Y[w_];m=np.clip((fr*.98-np.hypot(xx-x,yy-y))/2.4,0,1);q0,q1=(xx-x)/.96*(1 if z>0 else -1),(yy-y)/.96;co,si=np.cos(np.radians(tn)),np.sin(np.radians(tn))
                p=cv2.remap(_g,f32(fx+co*q0+si*q1),f32(fy-si*q0+co*q1),cv2.INTER_CUBIC);s=np.clip((N.gaussian_filter(p.mean(-1),.8)-158)/24+np.clip((hue_(p)-.24)*4,0,1),0,1)*m;c[w_]=c[w_]*(1-s[...,None])+p*1.06*s[...,None];o[w_]=np.maximum(o[w_],s)
    return c,np.clip(o,0,1)
def leaf_plate(pc,x,y,l,w,turn,col=(104,118,140),rim=GOLDC): # one leaf-shaped plate, hanging from (x,y)
    a=np.radians(turn);p,q=(X-x)*np.cos(a)+(Y-y)*np.sin(a),-(X-x)*np.sin(a)+(Y-y)*np.cos(a);t=q/l;half=w*np.clip(np.sin(np.pi*np.clip(t*.86+.16,0,1)),0,None)**.8*(1-np.clip(t-.72,0,1)*1.1)
    in_=(t>0)&(t<1);d=np.where(in_,half-np.abs(p),-9);m=np.clip(d*S*.8+.5,0,1)
    if m.max()<=0:return pc
    h=3.4*np.sqrt(np.clip(1-(p/np.maximum(half,1))**2,0,1))+1.6*np.exp(-(p/1.1)**2)-1.1*np.exp(-(np.abs(((t*7+np.abs(p)/w*1.4)%1)-.5)*7)**2)*(np.abs(p)>2.4)*(d>4)
    c=lit(h,col,STEEL*(1+.05*noise(int(x*7+y)%97,1.2)),.5,14,.05,.36);r=m*(d<3);c=np.where((r>0)[...,None],lit(1.6*np.sqrt(np.clip(2.2-(d-1.5)**2,0,None)),rim,STEEL,.5,18,.03,.4),c)
    return pc.add(ink(c,m,.9,.85),m,.75,(1,3.6),2.8)
def feather(pc,x,y,l,w,turn,bend_=.25,col=(228,222,210),tip=None,seed=1,rag=.9):
    a=np.radians(turn);p,q=(X-x)*np.cos(a)+(Y-y)*np.sin(a),-(X-x)*np.sin(a)+(Y-y)*np.cos(a);t=q/l;p=p-bend_*l*t*t;half=w*np.clip(t*3.2,0,1)**.7*np.sqrt(np.clip(1-np.clip((t-.62)/.38,0,1)**2,0,1))
    br=np.sin((q-np.abs(p)*1.15)*1.25+1.3*noise(seed,6));d=np.where((t>0)&(t<1),half-np.abs(p)-rag*np.clip(br+.5*noise(seed+5,2),0,1.6)*(np.abs(p)>w*.4),-9);m=np.clip(d*S*.7+.5,0,1);m=np.maximum(m,np.clip((1.3-np.abs(p))*S,0,1)*((t>-.06)&(t<.9)))
    if m.max()<=0:return pc
    c0=np.array(col,float) if tip is None else np.array(col)*(1-np.clip((t-.55)*3,0,1))[...,None]+np.array(tip)*np.clip((t-.55)*3,0,1)[...,None]
    h=2.6*np.sqrt(np.clip(1-(p/np.maximum(half,1))**2,0,1))+.13*br+1.5*np.exp(-(p/1.)**2);c=lit(h,c0*np.ones(X.shape+(3,)),1+.04*noise(seed+3,1),.12,9,.05);return pc.add(ink(c,m,.8,.7),m,.6,(1,2.6),2.2)
def near_only(f,reach):  # small things are drawn on a small piece of the page
    def g(pc,x,y,l,*a,**k):
        global X,Y,STEEL,noise
        R=reach*l;w=np.s_[max(0,int((y-R-Y0)*S)):max(0,int((y+R-Y0)*S)),max(0,int((x-R-X0)*S)):max(0,int((x+R-X0)*S))]
        if X[w].size<400:return pc
        old=X,Y,STEEL,noise;q=Piece();q.c,q.a=pc.c[w].copy(),pc.a[w].copy();X,Y,STEEL=X[w],Y[w],STEEL[w];shape_=X.shape
        def small(seed,sx,sy=None):n=N.gaussian_filter(np.random.RandomState(seed).randn(*shape_),((sy or sx)*S,sx*S),mode='wrap');return n/n.std()
        noise=small
        try:f(q,x,y,l,*a,**k)
        finally:X,Y,STEEL,noise=old
        pc.c[w],pc.a[w]=q.c,q.a;return pc
    return g
leaf_plate,feather=near_only(leaf_plate,1.35),near_only(feather,1.45)
def puff():  # the painted ball gown, worn up on the shoulders
    p=Piece();g=_g;k=.86;oy=990
    # bodice and lace are one piece, the sleeves two more
    lx=np.arange(0,1280)
    line_=curve(_l,False);ycol=np.interp(np.arange(646),line_[:,0],line_[:,1])
    lacetop=[(296,950),(318,944),(330,936),(350,932),(366,940),(376,945),(392,930),(410,928),(428,936),(440,955),(462,953),(486,962),(495,980),(515,978),(538,985),(552,1012),(572,1012),(592,1022),(600,1050),(622,1050),(638,1066),(645,1078)]
    b=smask([(297,1290),(297,1000)]+lacetop+[(1291-x,y) for x,y in lacetop[::-1]]+[(994,1000),(994,1290)],False)
    slv=smask([(92,866),(104,852),(114,850),(118,868),(130,858),(144,854),(160,866),(168,882),(186,874),(204,878),(210,898),(236,894),(252,906),(262,926),(280,922),(292,930),(298,960),(298,1290),(0,1290),(0,1010),(36,950),(60,918),(98,903)],False)
    for f_ in(0,1):
        c=place(g,k*1.0,180,1000,(1023-116 if f_ else 116),926,-6 if f_ else -6,bool(f_));m=place(slv,k*1.0,180,1000,(1023-116 if f_ else 116),926,-6,bool(f_));p.add(c,m,.5,(0,4),4)
    c=place(g,k,645,1085,C,oy-14);m=place(b,k,645,1085,C,oy-14);p.add(c,m,.6,(0,3),4);return p
def blouse():
    p=Piece();top=sym([(-20,905),(60,876),(150,884),(235,915),(330,944),(430,962),(C,966)]);m=neckline(top)*grow(BODYM,16)
    y0=np.interp(X,*curve(top,False).T);d=Y-y0;g=look(X+6*np.sin(Y/40),Y,31,.2,.02,.8);g2=look(X,Y,37,.09,.015,.8)
    h=ROUND*.8+g*2.6*np.clip(d/40,.3,1)+g2*5*np.clip(d/60,.2,1);cloth(p,m,h,WHITE,.03)
    # the gathered band and a ruffle that stands above it
    r=np.clip(1-np.abs(d-15)/2.6,0,1);p.c*=(1-.55*G(np.exp(-((d-17)/2.4)**2)*m,.5))[...,None]
    q=[(x,y+13) for x,y in top];s,dd,l=near(q);w=17+4.5*np.sin(s/7.3+1.4*np.sin(s/31));mr=np.clip((w-np.abs(dd+8))*S*.6+.5,0,1)*(dd<6)*grow(BODYM,18);hr=2.7*np.sin(s/7.3+1.4*np.sin(s/31)+dd*.03)*np.clip(1-(dd+22)/34,.25,1)+1*look(s,dd,35,.5,.05);cloth(p,mr,hr,(200,191,175),.04,1.1,.6)
    # leather corset with its laces
    ct=[(286,1040),(296,972),(340,950),(396,948),(452,962),(C,984)];poly_=ct+mir(ct[::-1][1:])
    m=area(poly_,False);m=np.clip(G(m,1),0,1);hh=ROUND*1.6+edge(m,5,1)+.5*look(X,Y,41,.2,.2);a_=src('a_leather');cc=place(a_,.8,640,1010,C,990);p.add(ink(cc*np.clip(lit(hh,(128,128,128),1,.1,10,.04)/128,0,1.5),m,1.5,.9),m,.7,(0,-2),4)
    edge_=ct[1:];
    for e in(edge_,mir(edge_)):stitches(p,[(x,y+7) for x,y in e],(196,150,92))
    for z in(-1,1):
        for x in(130,185):
            l_,g_=tube([(C+z*x,962),(C+z*(x-8),1030)],3,1);p.add(ink(lit(g_,(74,46,30),1,.2),l_,.6,.7),l_,.4)
        # straps over the shoulders
        q=[(C+z*180,966),(C+z*200,900),(C+z*214,840),(C+z*220,760)];mm=line(q,24)*WEAR;st=lay(STUD[:,20:-20],q,.55,24.5,mid=False);p.add(ink(st,mm,1.2,.9),mm,.7,(1,3),3)
        studs(p,[(C+z*182,955)],5.5)
    return p
def halter():
    p=Piece();o=[(C,712),(C-66,704),(C-122,690),(C-128,716),(C-122,742),(C-150,800),(C-196,880),(C-250,950),(C-300,1030)]
    m=area(o+[(C,1040)]+mir(o[::-1][:-1]),False);m=np.clip(G(m,.8)*1.6-.3,0,1)
    key=area([(C,772),(C-20,800),(C-30,846),(C-16,890),(C,904),(C+16,890),(C+30,846),(C+20,800)]);m=m*(1-key)
    f_=look(np.arctan2(X-C,Y-560)*230,Y,51,.17,.012,.8);f2=look(np.arctan2(X-C,Y-560)*230,Y,54,.45,.02,.8);h=ROUND*.8+9*f_+2.4*f2+edge(m,5,1);cloth(p,m,h)
    trim(p,RIM,[(C-1,770),(C-22,798),(C-33,846),(C-18,892),(C,908),(C+18,892),(C+33,846),(C+22,798),(C+1,770)],.55,8,mid=False)
    for z in(-1,1):trim(p,RIM,[(C+z*122,744),(C+z*152,802),(C+z*198,882),(C+z*252,952),(C+z*302,1032)],.72,8,mid=False)
    q=[(C-131,722),(C-90,742),(C-40,756),(C,760),(C+40,756),(C+90,742),(C+131,722)];trim(p,VINE,q,.55,38);trim(p,RIM,[(x,y-22) for x,y in q],.7,8);trim(p,RIM,[(x,y+13) for x,y in q],.7,8);p.a*=WEAR
    brooch(p,C,768,14);return p
def painted_cloth(top,seed=0,sway=0.):  # the painted cloak's cloth, hung from a new line (as human.py does)
    im=src('c_cloak');K=1.25;xx,yy=(X-C)*K,(Y-1024)*K+1280;u=np.abs(xx);sd=np.where(xx<0,-1,1);su=152+(u/640)**.95*480+sway*np.sin(yy/70+u/90)*6
    rim_=np.interp(su,[96,140,240,340,440,500,540,580,610,640],[1140,1100,1066,1054,1062,1072,1084,1112,1150,1205]);t=(top-1024)*K+1280
    y=rim_+np.clip((yy-t)/np.maximum(1282-t,1),0,1)*(1276-rim_);return cv2.remap(im,f32(640+sd*su),f32(y),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
def bodytop():return np.interp(np.arange(X.shape[1]),np.arange(X.shape[1]),np.argmax(WEAR>.5,0))/S+Y0
def elven():
    p=Piece();top=bodytop()[None]*np.ones_like(X);c=painted_cloth(top)
    nl=sym([(196,790),(232,846),(300,900),(390,944),(460,972),(C,990)]);hole=np.clip((np.interp(X,*curve(nl,False).T)-Y)*S+.5,0,1)*(V<316);m=WEAR*(1-hole)*(Y>770)
    # open sleeves: the shoulder shows between two gold clasps
    for z in(-1,1):m=m*(1-area([(C+z*350,838),(C+z*330,872),(C+z*352,925),(C+z*400,972),(C+z*436,990),(C+z*440,960),(C+z*426,900),(C+z*394,856)]))
    p.add(ink(c,m,1.6,.85),m)
    trim(p,VINE,[(x,y+3) for x,y in nl],.66,7,flip=True)
    for z in(-1,1):
        q=[(C+z*350,838),(C+z*330,872),(C+z*352,925),(C+z*400,972),(C+z*436,990),(C+z*440,960),(C+z*426,900),(C+z*394,856),(C+z*351,838)];trim(p,RIM,q,.5,8,mid=False)
        brooch(p,C+z*362,838,15)
    gem(p,C,985,.62);return p
def lacegown():
    p=Piece();c,o=lace_yoke();m=np.clip(G(area(both([(C,664),(C-60,658),(C-131,640),(C-134,700),(C-160,748),(C-240,790),(C-370,846),(C-470,880),(C-540,960),(C-540,1040)]),False),.8),0,1)*WEAR
    p.add(ink(c,m,1.6,.8),np.maximum(m*o,m*np.clip(1-deep(m)/1.5,0,1)))
    y0=[(-20,985),(80,960),(180,948),(290,950),(380,964),(450,985),(C,1000)];t=sym(y0);mm=neckline(t)*grow(BODYM,9);d=Y-np.interp(X,*curve(t,False).T);h=ROUND+look(X,Y,61,.16,.02,.8)*6*np.clip(d/30,.2,1)+look(X,Y,63,.4,.03)*1.5;cloth(p,mm,h)
    trim(p,LACE,[(x,y+1) for x,y in t],.7,69,shadow=.5);trim(p,RIM,t,.75,8)
    q=[(C-136,676),(C-90,694),(C-40,704),(C,706),(C+40,704),(C+90,694),(C+136,676)];s,dd,l=near(q);b=np.clip((11-np.abs(dd))*S+.5,0,1)*WEAR;cloth(p,b,edge(b,4,1),TEAL,.1)
    trim(p,LACE,[(x,y-9) for x,y in q],.5,69);trim(p,RIM,[(x,y-10) for x,y in q],.5,8);trim(p,RIM,[(x,y+10) for x,y in q],.5,8);brooch(p,C,707,17);return p
def draped():
    p=Piece();out_=[(212,800),(196,850),(230,905),(330,960),(470,1002),(640,1010),(1034,985)]
    top=[(150,860)]+[(215,806),(300,795),(392,850),(500,905),(630,940),(760,948),(880,930),(1040,945)]
    q=curve([(286,772),(360,836),(470,898),(600,936),(740,950),(880,936),(1040,950)],False);yy=np.interp(X,*q.T,left=700);m=np.clip((Y-yy)*S+.5,0,1)*grow(BODYM,8)*np.clip((X-np.interp(Y,[760,840,900,960,1024],[196,170,196,214,214]))*S,0,1)
    # pleats fall from the brooch on the shoulder
    bx,by=236,808;a=np.arctan2(Y-by,X-bx)*330;r=np.hypot(X-bx,Y-by);s_=a-r*.10
    h=ROUND*.7+12*look(s_,r,71,.115,.010,.8)*np.clip(r/120,.25,1)+3*look(s_,r,74,.34,.012,.8)+edge(m,6,1.1);cloth(p,m,h,TEAL,.06,1.6)
    trim(p,VINE,[(x,y+3) for x,y in [(268,778),(360,836),(470,898),(600,936),(740,950),(880,936),(1040,950)]],.6,7,flip=True,mid=False)
    brooch(p,240,812,24);return p
def furgown():
    p=Piece();t=sym([(-20,905),(70,884),(170,894),(270,918),(380,942),(C,955)]);m=neckline(t)*grow(BODYM,8);
    d=Y-np.interp(X,*curve(t,False).T);h=ROUND+look(X,Y,81,.12,.02,.8)*7;cloth(p,m,h);
    q=[(x,y+2) for x,y in t];s,dd,l=near(q);T=strip(src('a_fur'),[(50,1200),(110,1090),(190,1000),(290,935),(400,890)],54,54)[:,30:-30]
    r_=np.random.RandomState(4);hs=N.gaussian_filter(r_.randn(200,3000),(9,.9),mode='wrap');hs/=hs.std();e=29+5.5*N.map_coordinates(hs,[(dd+90)%200,((s*1.3+dd*.9*np.sign(X-C)))%2990],order=1)+2.5*noise(5,9)
    mf=np.clip((e-np.abs(dd))*S*.3+.5,0,1);f=lay(T,q,.62,54);sh=np.clip(1.22-(dd/40)**2*.55-np.clip(dd/30,0,1)*.3,.35,1.3);p.add(ink((f*sh[...,None]*1.12).clip(0,255),mf,1.2,.5),mf,.75,(0,6),5)
    brooch(p,C,960,21);return p
PM=lambda:smask([(647,1050),(560,1004),(500,972),(462,938),(441,913),(418,920),(410,950),(405,1000),(400,1080),(330,1180),(262,1290),(1030,1290),(964,1180),(894,1080),(889,1000),(884,950),(876,920),(853,913),(832,938),(794,972),(734,1004)],False)
def bodice(p,k=.80,oy=946):
    a=src('a_plate');c=place(a,k,647,1050,C,oy);m=place(PM(),k,647,1050,C,oy);return p.add(ink(c,m,1.6,.9),m*WEAR,.7,(0,3),4)
def straps(p,oy,k):
    m=WEAR*np.clip((Y-np.interp(V,[150,215,262,300,330,460,540],[1040,965,905,884,884,905,960]))*S+.5,0,1)*(V>176);cloth(p,G(m,.6),ROUND+look(X,Y,91,.13,.03,.8)*6+look(X+Y*.4,Y,92,.3,.04)*2)
    for z in(-1,1):
        q=[(C+z*k*205,oy-k*118),(C+z*k*222,oy-k*175),(C+z*238,oy-k*175-60),(C+z*246,770)]
        q=[(C+z*k*222,oy-k*110),(C+z*k*240,oy-k*160),(C+z*212,790),(C+z*222,745)];m=line(q,26)*WEAR;pc=place(src('a_plate'),.7,175,860,C+z*200,810)*np.clip(lit(edge(m,8,1),(128,128,128),1,.2,12,.05)/128,0,1.3);p.add(ink(pc,m,1.4,.9),m,.7,(1,3),3)
        for d in(-12,12):trim(p,RIM,[(x+d,y) for x,y in q],.42,8,mid=False)
    return p
def fitplate():
    p=Piece();oy=948;straps(p,oy,.8);bodice(p,.8,oy)
    a=src('a_plate')
    # its own shoulder plates, made small enough to leave the neck free
    P_=[(-4,905),(30,860),(90,815),(160,775),(240,742),(292,732),(318,741),(352,790),(380,840),(396,900),(400,970),(388,1030),(365,1064),(338,1068),(310,1046),(280,1022),(250,1008),(200,1002),(100,1010),(-4,1030)]
    m0=smask(P_,False)
    for z in(0,1):
        X1=1023-104 if z else 104;c=place(a,.66,190,900,X1,884,4,bool(z));m=place(m0,.66,190,900,X1,884,4,bool(z));p.add(ink(c,m,1.4,.9),m,.7,(0,5),5)
    return p
def corselet():
    p=Piece();a=src('a_leather')
    t=sym([(196,960),(250,930),(330,930),(420,950),(C,972)]);m=neckline(t)*(V<330)*WEAR
    s,d,l=near(t);w=np.clip((13+4*np.sin(s/6.4+1.2*np.sin(s/27))-np.abs(d+6))*S*.6+.5,0,1);cloth(p,w,2.4*np.sin(s/6.4+1.2*np.sin(s/27))*np.clip(1-(d+16)/30,.3,1),(200,191,175),.04,1.1,.5)
    c=place(a,.8,640,900,C,985);h=ROUND*1.5;sh=lit(h,(128,128,128),1,.12,10,.03)/128;p.add(ink(c*sh,m,1.6,.9),m,.7,(0,-1),4)
    trim(p,STUD,t,.62,3,flip=False)
    for z in(-1,1):
        q=[(C+z*236,942),(C+z*226,880),(C+z*222,820),(C+z*216,756)];mm=line(q,28)*WEAR;st=lay(STUD[:,20:-20],q,.62,24.5,mid=False);p.add(ink(st,mm,1.4,.9),mm,.7,(1,3),3)
        for x in(70,140):trim(p,RIM,[(C+z*x,968-x*.12),(C+z*(x-6),1000),(C+z*(x-16),1036)],.4,8,mid=False)
    leaves=[[(-2,1140),(-2,992),(40,988),(110,990),(180,1000),(215,995),(250,970),(290,900),(294,960),(270,1020),(230,1065),(190,1085),(100,1095),(-2,1122)],[(-2,1000),(-2,905),(40,870),(120,880),(200,905),(250,908),(292,880),(294,890),(282,930),(250,970),(215,997),(185,1003),(120,992),(60,985),(-2,992)],[(12,860),(20,845),(60,808),(110,772),(160,745),(212,726),(225,722),(236,728),(262,765),(290,815),(300,850),(296,880),(270,902),(235,910),(190,905),(130,885),(80,868),(30,868)]]
    for z in(0,1):
        X1=1023-105 if z else 105
        for q in leaves:
            m0=smask(q,False);c=place(a,.71,150,860,X1,896,2,bool(z));mm=place(m0,.71,150,860,X1,896,2,bool(z));p.add(ink(c,mm,1.3,.85),mm,.7,(0,5),4)
    return p
def leafmail():
    p=Piece();bt=lambda x:float(np.interp(x,X[0],bodytop()));m=WEAR*np.clip((Y-np.interp(V,[0,120,200,262,300],[950,930,890,830,790]))*S+.5,0,1)*(V<560);p.add(lit(ROUND,(30,34,40),1,0),m)
    for r in range(7,-1,-1):  # rows of leaves from the bottom up, following the shoulders
        for z in(1,-1):
            for i in range(13):
                u=(i+(r%2)*.5)*43
                if u==0 and z<0:continue
                x=C+z*u;sh=bt(min(max(x,2),1021));y=max(sh+4,np.interp(u,[0,120,200,250],[930,914,880,sh+4]))+r*31-2
                if y<1024:leaf_plate(p,x,y-6,66,26.5,-z*u*.035)
    p.a*=np.maximum(WEAR,0);n=sym([(250,772),(258,826),(304,884),(394,930),(C,953)]);trim(p,VINE,n,.62,7,flip=True)
    for z in(-1,1):brooch(p,C+z*266,800,19)
    leaf_plate(p,C,944,84,25,0,(196,154,84));brooch(p,C,954,14);return p
def winged():
    p=Piece();oy=962;straps(p,oy,.8);bodice(p,.8,oy)
    for z in(-1,1):
        for r,(n,l,w) in enumerate(((8,235,29),(8,165,25),(8,98,21))):
            for i in range(n):
                k=i/(n-1);x=C+z*(262+k*200);y=808+k*70+r*4;feather(p,x,y,l*(.82+.18*k),w,-z*(2+k*46+r*2),-z*.10,(222,215,201),(140,128,116) if r==0 else None,seed=20*r+i+(z>0)*9)
        q=[(C+z*222,788),(C+z*290,806),(C+z*360,830),(C+z*430,862),(C+z*486,900)];s,d,l=near(q);w=np.interp(s,[0,l*.45,l],[13,24,7]);g=np.clip((w-np.abs(d))*S+.5,0,1)*(s>1)*(s<l-1);a=src('a_plate');tx=place(a,.75,290,890,C+(-300 if z<0 else 300),850,0,z>0)
        p.add(ink(tx*np.clip(lit(edge(g,12,1.1),(128,128,128),1,.2,12,.05)/128,0,1.4),g,1.3,.9),g,.8,(0,5),4)
        for sg in(-1,1):
            e=curve(q,False);tg=np.gradient(e,axis=0);tg/=np.hypot(*tg.T)[:,None];ls=np.r_[0,np.cumsum(np.hypot(*np.diff(e,axis=0).T))];ww=np.interp(ls,[0,ls[-1]*.45,ls[-1]],[12,23,6]);b=np.c_[e[:,0]-tg[:,1]*ww*sg,e[:,1]+tg[:,0]*ww*sg];trim(p,RIM,b[::8],.5,5.5,mid=False)
        brooch(p,C+z*238,794,21)
    return p
def mask():  # two pictures: the mask, and the plume that goes over the hair
    p=Piece();o=both([(C,440),(C-26,424),(C-66,410),(C-112,396),(C-150,374),(C-176,350),(C-176,392),(C-164,440),(C-146,478),(C-116,503),(C-78,508),(C-44,498),(C-18,486)]+[(C,494)])
    hole=[[(C+z*114,450),(C+z*98,441),(C+z*74,438),(C+z*52,446),(C+z*39,463),(C+z*52,473),(C+z*74,479),(C+z*98,472)] for z in(-1,1)]
    m=area(o)*np.minimum.reduce([1-area(x) for x in hole])
    h=BODY*.75+3*np.exp(-((Y-428)/20)**2)*np.clip(V/40,0,1)+edge(m,6,1)+.3*noise(4,2.5);p.add(ink(lit(h,(74,38,88),(CLOTH-1)*.4+1,.3,9,.05),m),m,.45,(.5,4),3.5)
    for z in(-1,1):
        for q,w in(([(24,446),(48,430),(84,418),(120,408),(150,388)],2.4),([(120,408),(136,410),(142,422),(133,430),(126,423),(131,418)],2),([(84,418),(92,408),(104,406),(108,412),(103,416)],1.8),([(48,430),(56,421),(66,419),(70,424)],1.6),([(26,474),(50,486),(82,496),(112,490),(138,470),(150,440)],2.4),([(150,440),(148,428),(156,418),(162,426),(157,432)],1.9),([(82,496),(92,488),(102,486),(105,491)],1.7),([(138,470),(130,464),(122,466),(122,472),(128,474)],1.7)):
            l,g=tube([(C+z*a,b) for a,b in q],w*1.45,1.1);p.add(ink(lit(g,BRASS,STEEL,.55,18,.03,.35),l,.5,.7),l,.55,(.5,.9),.8)
        studs(p,[(C+z*a,b) for a,b in((22,460),(120,446),(134,452))],2.1,(226,214,190))
    d=deep(m);rim_=(m>.5)*(d<3.6);an=np.sin((X*.9+Y*.9)*1.5);g=np.sqrt(np.clip(1.8**2-(d-1.8)**2,0,None))*1.3+an*.35*rim_;p.add(ink(lit(g,BRASS,STEEL,.55,20,.04,.4),rim_,.6,.8),rim_*1.,.5,(.5,1),1)
    brooch(p,C,434,12.5,(120,30,60));p.a*=np.maximum(AROUND,0)
    f=Piece()
    for i,(tn,l,w,b,c) in enumerate(((205,205,24,.20,0),(222,190,22,.16,1),(188,190,23,.22,1),(238,150,20,.12,0),(212,150,20,.18,1),(196,130,19,.2,0),(226,104,17,.12,1))):
        feather(f,C+152,404,l,w,tn,-b,(92,52,108) if c==0 else (62,30,76),(150,112,168) if c==0 else (104,66,122),seed=i,rag=3.2)
    brooch(f,C+152,402,15,(120,30,60));out('mask_f',f);return p
PIECES=dict(mask=mask,puff=puff,blouse=blouse,halter=halter,elven=elven,lace=lacegown,draped=draped,fur=furgown,fitplate=fitplate,corselet=corselet,leaf=leafmail,winged=winged)
NAMES=dict(puff='Puff-sleeve gown',lace='Lace collar gown',elven='Elven gown',halter='Halter gown',draped='Draped gown',fur='Fur-trimmed gown',blouse='Blouse and corset',corselet='Leather corselet',fitplate='Fitted breastplate',leaf='Leaf mail',winged='Winged armor')
def out(n,pc):
    a=pc.done();ys,xs=np.nonzero(a[...,3]>4);y,x=ys.min(),xs.min();a=a[y:ys.max()+1,x:xs.max()+1]
    part=dict(mask='eyewear8',mask_f='eyewear8_f').get(n) or f'cloth{12+list(NAMES).index(n)}'
    Image.fromarray(a).save(f'{D}/{part}.webp',quality=90,method=6);json.dump([part,[int(x),int(y+Y0),a.shape[1],a.shape[0]]],open(f'{OUT}/{part}.json','w'));return n
def run(n):return out(n,PIECES[n]())
if __name__=='__main__':
    OUT=sys.argv[3];os.makedirs(OUT,exist_ok=True);from multiprocessing import get_context
    if sys.argv[4:]==['names']:  # last of all: tell the maker about them
        import glob
        f=f'{D}/parts.js';t=open(f).read()
        def part(k):i=t.index(k)+len(k);v,e=json.JSONDecoder().raw_decode(t[i:]);return i,i+e,v
        i,e,P=part('const PARTS=');P['cloth']=P['cloth'][:11]+list(NAMES.values());P['eyewear'][7]='Masquerade mask';t=t[:i]+json.dumps(P,separators=(',',':'),ensure_ascii=False)+t[e:]
        i,e,B=part('BOX=');B.update(json.load(open(x)) for x in glob.glob(f'{OUT}/*.json'));B={k:v for k,v in B.items() if os.path.exists(f'{D}/{k}.webp')};t=t[:i]+json.dumps(B,separators=(',',':'))+t[e:];open(f,'w').write(t)
    else:
        with get_context('fork').Pool(4) as p:
            for x in p.imap_unordered(run,sys.argv[4:] or list(NAMES),1):print(x,flush=True)
