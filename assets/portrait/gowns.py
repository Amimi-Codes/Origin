# Cuts new clothes from the painted ones (lace, embroidery, sleeves, leather, plate) and sculpts the rest with wear.py.
# python3 gowns.py <folder with parts.js> <folder with the full paintings> <scratch folder> [pieces]
# ("mask filigree" are run on their own, and "names" last)
import os,sys
os.environ.setdefault('PAGE','[0,140,1024,570]' if sys.argv[4:] and set(sys.argv[4:])<={'mask','filigree'} else '[0,470,1024,554]')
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
def place(im,k,sx,sy,px,py,turn=0,flip=False,wide=1.):  # a whole painted piece: its (sx,sy) goes to (px,py), k times the size
    x,y=(X-px)/k/wide,(Y-py)/k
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
    ct=[(188,1040),(204,952),(262,932),(350,930),(436,946),(C,976)];poly_=ct+mir(ct[::-1][1:])
    m=area(poly_,False);m=np.clip(G(m,1),0,1);hh=ROUND*1.6+edge(m,5,1)+.5*look(X,Y,41,.2,.2);a_=src('a_leather');cc=place(a_,.8,640,1010,C,990);p.add(ink(cc*np.clip(lit(hh,(128,128,128),1,.1,10,.04)/128,0,1.5),m,1.5,.9),m,.7,(0,-2),4)
    edge_=ct[1:];
    for e in(edge_,mir(edge_)):stitches(p,[(x,y+7) for x,y in e],(196,150,92))
    for z in(-1,1):
        for x in(95,180,255):
            l_,g_=tube([(C+z*x,946),(C+z*(x-10),1030)],3,1);p.add(ink(lit(g_,(74,46,30),1,.2),l_,.6,.7),l_,.4)
        # straps over the shoulders
        q=[(C+z*232,950),(C+z*236,900),(C+z*232,840),(C+z*226,760)];mm=line(q,26)*WEAR;st=lay(STUD[:,20:-20],q,.55,24.5,mid=False);p.add(ink(st,mm,1.2,.9),mm,.7,(1,3),3)
        studs(p,[(C+z*232,942)],5.5)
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
def draped():
    p=Piece()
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
    a=src('a_plate');c=place(a,k,647,1050,C,oy,wide=1.42);m=place(PM(),k,647,1050,C,oy,wide=1.42);return p.add(ink(c,m,1.6,.9),m*WEAR,.7,(0,3),4)
def straps(p,oy,k):
    m=WEAR*np.clip((Y-np.interp(V,[200,262,300,330,460,540],[1040,930,890,884,905,960]))*S+.5,0,1)*(V>176);cloth(p,G(m,.6),ROUND+look(X,Y,91,.13,.03,.8)*6+look(X+Y*.4,Y,92,.3,.04)*2)
    for z in(-1,1):
        q=[(C+z*252,oy-k*100),(C+z*248,oy-k*150),(C+z*238,800),(C+z*228,745)];m=line(q,26)*WEAR;pc=place(src('a_plate'),.6,215,850,C+z*240,815,0,z>0)*np.clip(lit(edge(m,8,1),(128,128,128),1,.2,12,.05)/128,0,1.3);p.add(ink(pc,m,1.4,.9),m,.7,(1,3),3)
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
# ---- fine clothes for men ----
def worn(n,y):  # clothes already cut to the body: their colours, and where they are
    a=pic(n).astype(np.float32);b=np.zeros((1024,1024,4),np.float32);b[y:y+a.shape[0]]=a;b=cv2.resize(b[Y0:Y0+H],(W*S,H*S),interpolation=cv2.INTER_CUBIC).clip(0,255);return b[...,:3],b[...,3]/255
lum=lambda c:c[...,0]*.3+c[...,1]*.59+c[...,2]*.11
def tone(c,col,ref,g=1.):return (np.array(col,float)*(np.clip(lum(c)/ref,0,1.55)**g)[...,None]).clip(0,255)
def HAIDE():  # plain leather from its chest, mirrored to cover the page
    im=src('a_leather')[900:1080,470:810];u=(X/.8)%680;v=(Y/.8)%360;return cv2.remap(im,f32(np.minimum(np.where(u<340,u,679-u),339)),f32(np.minimum(np.where(v<180,v,359-v),179)),cv2.INTER_CUBIC)
def leather(p,m,h,dark=1.,shadow=.7,g=.15):
    c=HAIDE()*np.clip(lit(h,(128,128,128),1,g,10,.05)/128,0,1.6)*dark;return p.add(ink(c,m,1.4,.9),m,shadow,(1,4),4)
def strap(p,q,w=26,sew=True):  # a stitched leather strap
    m=line(q,w)*WEAR;leather(p,m,edge(m,4,1.1),1.15,.75,.2)
    if sew:s,d,l=near(q);k=np.clip((.8-np.abs(np.abs(d)-w/2+4))*S+.5,0,1)*((s%5.6)<3.4)*m;p.c=p.c*(1-.8*k[...,None])+np.array([150,112,68])*.8*k[...,None]
    return p
def buckle(p,x,y,w,h,turn=0,col=(176,168,150)):
    a=np.radians(turn);u,v=(X-x)*np.cos(a)+(Y-y)*np.sin(a),-(X-x)*np.sin(a)+(Y-y)*np.cos(a);d=np.maximum(np.abs(u)-w/2,np.abs(v)-h/2);m=np.clip((2.6-np.abs(d))*S+.5,0,1);b=np.clip((1.5-np.abs(v))*S+.5,0,1)*(np.abs(u)<w/2)
    for q,g in((m,2.6),(b,1.5)):p.add(ink(lit(edge(q,g,1.2),col,STEEL,.6,20,.03,.45),q,.8,.85),q,.65,(.8,2),1.6)
    return p
def button(p,x,y,k=.42):c=place(src('c_noble'),k,440,1163,x,y);m=np.clip((26.5*k-np.hypot(X-x,Y-y))*S+.5,0,1);return p.add(c,m,.7,(1,2.6),2.2)
def cord(p,q,w=5):  # a twisted gold cord
    s,d,l=near(q);m=np.clip((w/2-np.abs(d))*S+.5,0,1)*(s>.2)*(s<l-.2);h=np.sqrt(np.clip((w/2)**2-d*d,0,None))*1.1+.5*np.sin((s+d*1.2)*1.7);return p.add(ink(lit(h,GOLDC,STEEL,.5,18,.04,.38),m,.7,.8),m,.65,(.8,2.4),1.8)
def fur_band(p,q,w,col=None,seed=4,m0=1.):  # painted fur along a line
    s,dd,l=near(q);T=strip(src('a_fur'),[(50,1200),(110,1090),(190,1000),(290,935),(400,890)],54,54)[:,30:-30];hs=N.gaussian_filter(np.random.RandomState(seed).randn(200,3000),(9,.9),mode='wrap');hs/=hs.std()
    e=w+5.5*N.map_coordinates(hs,[(dd+90)%200,((s*1.3+dd*.9*np.sign(X-C)))%2990],order=1)+2.5*noise(5,9);mf=np.clip((e-np.abs(dd))*S*.3+.5,0,1)*m0;f=lay(T,q,w/47,54)
    if col is not None:f=np.array(col,float)*(1+.62*(lum(f)/np.maximum(G(lum(f),7),18)-1)).clip(.45,1.25)[...,None]
    t_=dd/w;p.add(ink((f*np.clip(1.16-t_**2*.32-np.clip(t_,0,1)*.2,.35,1.3)[...,None]*1.06).clip(0,255),mf,1.2,.5),mf,.75,(0,6),5);return mf
def linen_neck(p,top=690,low=872,wide=134,seed=5,col=(200,192,176)):  # a neckcloth wound round the throat
    m=area(both([(C,top+44),(C-60,top+34),(C-wide+4,top),(C-wide-8,top+48),(C-wide+14,top+98),(C-70,low-22)]+[(C,low)]),False);m=np.clip(G(m,1.4)*1.8-.4,0,1);u=(X-C)/wide;sw=Y-62*(1-np.abs(u)**1.7)-u*10
    w_=sw+9*np.sin(X/47+1)+4*np.sin(X/19);h=1.7*np.abs(np.sin(w_/8.6+.9*np.sin(X/70)))**.8+9*look(w_,X*.55,seed,.13,.03,.8)+2.5*look(w_,X,seed+5,.3,.05)+edge(m,7,1)-9*u*u;cloth(p,m,h,col,.03,1.3,.6,None,.085);k=area([(C-15,806),(C+13,802),(C+22,826),(C+15,850),(C-14,852),(C-21,828)]);cloth(p,k,edge(k,14,1.2)+2.4*look(X*.9+Y*.3,Y,seed+9,.3,.03),col,.03,1.2,.8);return p
def half_cape(p,edge_,seed,lines=(0,.13),col=TEAL):  # cloth on one side of a line (right of it, going down), on the shoulders
    bt=bodytop()[None]*np.ones_like(X);c=painted_cloth(bt);m=grow(BODYM,11)*edge_;d=deep(np.clip(edge_*(grow(BODYM,60)>.5),0,1));h=edge(m,9,1.1)+5*look(X+Y*lines[1],Y,seed,.10,.02,.8);c=c*np.clip(lit(h,(128,128,128),1,.02,9,.05)/128,.2,1.35);return p.add(ink(c,m,1.6,.9),m,.8,(-3,6),7),m
def bard():
    p=Piece();c,a=worn('cloth2',681);teal=np.clip((c[...,2]-c[...,0]-2)/12,0,1);teal=G(teal,.7)[...,None]
    c=tone(c,(214,205,188),88,.62)*teal+c*np.array([.74,.72,.74])*(1-teal);p.add(c,a)
    # the cape: over both shoulders, gathered under a round brooch
    bx,by=646,872
    n=[(338,742),(352,790),(410,846),(500,874),(bx,by),(684,820),(694,744)]
    left=[(330,700),(-40,700),(-40,1040),(20,1036),(150,985),(330,940),(500,912),(bx-4,by+20)]+[(bx,by),(500,868),(410,842),(350,790),(336,744)]
    right=[(bx,by-6),(680,820),(692,742),(700,690),(1070,690),(1070,1040),(790,1040),(742,985),(690,925),(bx+6,by+18)]
    f_=np.arctan2(Y-by,X-bx)*300;ra=np.hypot(X-bx,Y-by)
    for i,o in enumerate((right,left)):
        m=G(area(o,False),.7)*np.maximum(grow(BODYM,11),grow(a,3));h=ROUND*.7+11*look(f_-ra*.08*(1 if i else -1),ra,121+i,.085,.012,.8)*np.clip(ra/130,.3,1)+3*look(f_,ra,125+i,.27,.012)+edge(m,8,1.1);cloth(p,m,h,TEAL,.04,1.6,.75)
    trim(p,VINE,[(bx-6,by+15),(500,910),(330,938),(150,983),(20,1034)],.42,7,mid=False);trim(p,VINE,[(bx+4,by+16),(692,928),(744,987),(790,1040)],.42,7,mid=False,flip=False)
    trim(p,RIM,[(337,742),(352,790),(410,844),(500,870),(bx-14,by-4)],.6,5.5,mid=False)
    d=np.hypot(X-bx,Y-by);an=np.arctan2(Y-by,X-bx);R=30;m=np.clip((R-d)*S+.5,0,1);h=3*np.sqrt(np.clip(1-((d-26)/4)**2,0,1))+2.2*np.clip(np.cos(an*8)*.5+.5-np.abs(d-15)/11,0,1)+2.4*np.sqrt(np.clip(1-(d/6.5)**2,0,1))+1.3*np.exp(-((d-20.5)/1.1)**2);p.add(ink(lit(h,GOLDC,STEEL,.6,18,.06,.42),m,1.2,.9),m,.8,(1,5),4);return p
def musketeer():
    p=Piece();h=ROUND*1.3;leather(p,WEAR*(Y>768),h+edge(WEAR,6,1),.62)
    linen_neck(p,692,868)
    for z in(-1,1):  # the standing collar, open over the neckcloth
        o=[(C+z*132,694),(C+z*150,700),(C+z*166,760),(C+z*184,800),(C+z*120,872),(C+z*26,916),(C+z*8,914),(C+z*62,858),(C+z*112,800)];m=G(area(o,False),.8);leather(p,m,ROUND+edge(m,6,1.1),.78);stitches(p,[(C+z*139,704),(C+z*120,802),(C+z*68,862),(C+z*22,906)],(150,112,68))
    l=line([(C,908),(C,1040)],3);p.c*=(1-.8*G(l,.8))[...,None]
    for z in(-1,1):
        stitches(p,[(C+z*9,924),(C+z*9,1030)],(150,112,68))
    for y in(934,976,1018):
        q=[(C-74,y-2),(C,y+1),(C+74,y-2)];strap(p,q,18);buckle(p,C+20,y,20,19);studs(p,[(C-62,y-1.6),(C+62,y-1.6)],3,(176,168,150))
    # a stiff wing on the bare shoulder
    o=[(150,836),(92,846),(38,880),(6,922),(-20,960),(-20,1000),(30,964),(84,930),(136,906),(176,892),(182,862)];m=area(o);leather(p,m,edge(m,10,1.1)+ROUND,.8);stitches(p,[(-10,984),(30,952),(84,920),(136,897),(172,884)],(150,112,68));cord(p,[(156,838),(180,866),(178,892)],5)
    # the half cape, buttoned down its edge
    e=lambda y:np.interp(y,[690,760,840,900,960,1040],[690,694,664,650,642,640]);_,m=half_cape(p,np.clip((X-e(Y))*S+.5,0,1)*(Y>735),131)
    o=[(686,738),(712,746),(790,784),(868,826),(850,862),(790,862),(716,866),(650,884),(646,862),(668,820)];m=G(area(o),.6)*grow(BODYM,14);cloth(p,m,ROUND*.8+edge(m,8,1.2)+3*look(X+Y,Y-X,137,.09,.03,.8),TEAL,.04,1.6,.75)
    for y in(908,954,1000):button(p,float(e(y))+17,y,.4)
    return p
def court():
    p=Piece();m=WEAR*(Y>np.where(V<135,800,752));im=src('c_noble');bt=bodytop();c=place(im,.8,300,1120,C-210,916);c2=place(im,.8,300,1120,C+210,916,0,True);k=np.clip((X-C)*S+.5,0,1)[...,None];h=ROUND*1.2+edge(m,7,1)
    cc=c*(1-k)+c2*k;bad=np.clip((92-V)/8,0,1)[...,None]
    plain=lit(h,TEAL,(CLOTH-1)*.7+1,.05,9);patch=(np.clip((V-150)/10,0,1)*np.clip((330-V)/10,0,1)*np.clip((Y-872)/22,0,1))[...,None];p.add(ink(plain*(1-patch)+cc*np.clip(lit(h,(128,128,128),1,0)/128,.3,1.3)*patch,m,1.6,.9),m)
    for z in(-1,1):
        for x in(148,332):trim(p,RIM,[(C+z*x,760),(C+z*(x+4),880),(C+z*(x-4),960),(C+z*(x-12),1040)],.85,5.5,mid=False)
        for i in range(5):  # paned sleeves, white silk between the bands
            x=C+z*(376+i*42);l=line([(x,790),(x+z*10,900),(x+z*8,1040)],23)*WEAR;s=lit(2.4*look(X,Y,141+i,.2,.04)+edge(l,9,1.1),(204,196,180),(CLOTH-1)*.5+1,.06);p.add(ink(s,l,1.3,.85),l)
        o=[(C+z*338,812),(C+z*400,824),(C+z*470,866),(C+z*536,930),(C+z*536,972),(C+z*460,906),(C+z*390,868),(C+z*336,852)];m=area(o)*grow(BODYM,14);cloth(p,m,edge(m,12,1.2)+2*np.sin(near([o[0],o[1],o[2],o[3]])[0]/5.5),TEAL,.06,1.5,.8);trim(p,RIM,[(C+z*336,850),(C+z*390,866),(C+z*460,904),(C+z*532,968)],.7,5.5,mid=False)
    v=lay(VINE,[(C-34,820),(C-34,1040)],.52,32,mid=False);v2=lay(VINE,[(C+34,1040),(C+34,820)],.52,32,mid=False)
    for x,vv in((C-34,v),(C+34,v2)):mm=np.clip((19-np.abs(X-x))*S+.5,0,1)*(Y>800);p.add(ink(vv,mm,1,.8),mm,.4)
    for x in(-55,55,-13,13):trim(p,RIM,[(C+x,800),(C+x,1040)],.5,5.5,mid=False)
    for y in(862,900,938,976,1014):button(p,C,y,.4)
    # the ruff
    for r,(ry,rx,k0) in enumerate(((112,238,1.),(92,214,.9))):
        yc=738-r*8;u,v_=(X-C)/rx,(Y-yc)/ry;t_=np.hypot(u,v_);an=np.arctan2(v_*1.0,u);n=44+r*4;w=np.sin(an*n+r);R=1+.035*w;hole=(V<126)*(Y<yc)*1.;m=np.clip((R-t_)*ry*S*.8+.5,0,1)*np.clip((t_-128/rx)*40,0,1)*(1-hole);h=(4.2*np.abs(np.sin(an*n/2+r/2))**.8+.4*np.sin(an*n*3))*np.clip((t_-.36)/.5,0,1)+3*edge(m,3,.6)
        c=lit(h,(216,209,194),(CLOTH-1)*.35+1,.05,9,.07);p.add(ink(c,m,1.2,.8),m,.75,(0,7),7)
        lace_=(np.abs(t_-R*.955)<.012)*m;p.add(np.ones(X.shape+(3,))*np.array(GOLDC),lace_*.8)
    return p
def officer():
    p=Piece();m=WEAR*(Y>752);h=ROUND*1.35+edge(m,7,1)+4*look(X+Y*.5*np.sign(X-C),Y,151,.03,.02);cloth(p,m,h,TEAL,.06,1.6,.55,(CLOTH-1)*.9+1)
    l=line([(C,770),(C,1040)],2.4);p.c*=(1-.7*G(l,.8))[...,None]
    # the collar stands up to the jaw
    o=both([(C,752),(C-10,748),(C-62,738),(C-131,692),(C-148,700),(C-158,770),(C-150,806),(C-70,842)]+[(C,852)]);m=G(area(o,False),.8);cloth(p,m,edge(m,6,1)-10*((X-C)/150)**2,TEAL,.08,1.5,.7)
    b=lambda a:a+mir(a[::-1][1:]);trim(p,VINE,b([(C-151,752),(C-110,778),(C-62,794),(C,800)]),.52,30);trim(p,RIM,b([(C-150,707),(C-131,699),(C-62,744),(C-10,754),(C,757)]),.75,5.5);trim(p,RIM,b([(C-151,800),(C-70,835),(C-30,844),(C,846)]),.75,5.5)
    for z in(-1,1):
        for i,y in enumerate((888,926,964,1002)):  # frogging
            w=176-i*13;q=[(C+z*6,y),(C+z*w*.55,y-3),(C+z*w,y-9),(C+z*(w+17),y-19),(C+z*(w+27),y-9),(C+z*(w+15),y+1),(C+z*w,y-6)];cord(p,q,5);cord(p,[(C+z*6,y+7),(C+z*w*.55,y+4),(C+z*(w-6),y+2)],4);studs(p,[(C+z*(w-2),y-3)],6.5,GOLDC)
    for y in(888,926,964,1002):button(p,C,y+3,.46)
    # fringed epaulettes
    for z in(-1,1):
        cx,cy=C+z*392,872;a=np.radians(24*z);u,v=(X-cx)*np.cos(a)+(Y-cy)*np.sin(a),-(X-cx)*np.sin(a)+(Y-cy)*np.cos(a)
        fr=np.clip(((u/92)**2<1)*1.,0,1);top_=24*np.sqrt(np.clip(1-(u/92)**2,0,1));xs=X+.0*Y;yl=cy+np.tan(a)*(X-cx)+top_*.9;str_=np.sin(X*1.55+.6*np.sin(X/7));m=fr*np.clip((Y-yl+6)*S,0,1)*np.clip((yl+58*np.sqrt(np.clip((z*u/92+1)/1.25,0,1))+2.5*np.sin(X*.9)-Y)*S*.6+.5,0,1);h=3*np.abs(np.sin(X*.42+.3*np.sin(X/5)))**.6+.7*np.abs(str_)+.35*np.sin(Y*1.1+X*2)
        p.add(ink(lit(h+3*np.clip(1-np.abs(u)/92,0,1),tuple(x*.82 for x in GOLDC),STEEL,.4,16,.09,.3),m,1,.75),m,.75,(1,5),5)
        e=np.hypot(u/96,v/27);m=np.clip((1-e)*27*S+.5,0,1);h=3.4*np.sqrt(np.clip(1-((e-.86)/.14)**2,0,1))+.9*np.sin(u*.75)*np.sin(v*.9)*(e<.72)+4*np.sqrt(np.clip(1-e*e,0,1));p.add(ink(lit(h,GOLDC,STEEL,.55,18,.05,.42),m,1.2,.9),m,.75,(0,4),4);button(p,cx-z*66,cy-26,.36)
        s=[(C+z*160,770),(C+z*240,790),(C+z*318,824)];m=line(s,24)*WEAR;cloth(p,m,edge(m,6,1),TEAL,.1,1.2,.6)
        for dy in(-10,10):trim(p,RIM,[(x,y+dy) for x,y in s],.45,5.5,mid=False)
    return p
def royal():
    p=Piece();h=ROUND+7*look(X+Y*.15*np.sign(X-C),Y,161,.07,.015,.8);n=sym([(330,762),(352,824),(410,880),(470,908),(C,916)]);m=WEAR*np.maximum(neckline(n),(V>182)*1.)*(Y>745);cloth(p,m,h,TEAL,.12,1.6)
    trim(p,VINE,n,.55,7,flip=True)
        # an ermine cape over the shoulders, open in front
    outer=np.interp(X,*curve(sym([(-40,985),(60,948),(180,944),(300,972),(400,1006),(C,1022)]),False).T);inner=np.interp(V,[0,40,100,150,190,210],[966,958,922,872,806,700])
    hs=N.gaussian_filter(np.random.RandomState(7).randn(900,3000),(8,1.),mode='wrap');hs/=hs.std();hy=N.map_coordinates(hs,[(Y-400)%890,(X*1.4+V*.0+np.sign(X-C)*(Y-700)*.55)%2990],order=1);hz=N.map_coordinates(hs,[(Y*.5)%890,(X*.33+300+np.sign(X-C)*(Y-700)*.14)%2990],order=1)
    m=np.clip((outer+6*hy-Y)*S*.35+.5,0,1)*np.clip((Y-inner+4*hy)*S*.35+.5,0,1)*grow(BODYM,16+0)*(Y>735)
    h=ROUND*1.2+edge(m,14,1.3)+.42*hy+1.5*hz;c=lit(h,(208,201,187),1+.05*hy,.03,9,.06);p.add(ink(c,m,1.4,.6),m,.8,(0,8),7)
    r=np.random.RandomState(3);tails=[(x,y) for i,y in enumerate(range(790,1000,41)) for x in range(24+(i%2)*32,470,64)]
    for x,y in tails:
        x+=r.randint(-5,6);y+=r.randint(-5,6)
        for z in(-1,1):
            xx=C-(C-x)*1 if z<0 else 2*C-x;i,j=int((y+14-Y0)*S),int((xx-X0)*S)
            if not(0<=i<H*S and 0<=j<W*S) or m[i,j]<.9 or m[max(i-52,0),j]<.9:continue
            t_=(Y-y+14)/36;lean=(X-xx)+z*(Y-y)*-.12;w=5.6*np.clip(t_*1.7,0,1)*np.sqrt(np.clip(1-np.clip((t_-.45)/.55,0,1)**2,0,1));k=np.clip((w+1.1*hy-np.abs(lean))*S*.4+.5,0,1)*(t_>0)*(t_<1);p.c=p.c*(1-.9*k[...,None])+np.array([26,22,24])*.9*k[...,None]
    # a chain of office
    q=sym([(262,812),(290,872),(350,924),(430,958),(C,968)]);e=curve(q,False);ls=np.r_[0,np.cumsum(np.hypot(*np.diff(e,axis=0).T))];at=lambda s:(float(np.interp(s,ls,e[:,0])),float(np.interp(s,ls,e[:,1])));cord(p,q,4)
    n_=16  # links
    for i in range(n_+1):
        x,y=at(ls[-1]*i/n_)
        if i%2==0:brooch(p,x,y,11,(120,24,34))
        else:studs(p,[(x,y)],6.5,GOLDC)
    d=np.hypot(X-C,Y-976);an=np.arctan2(Y-976,X-C);R=25+7*np.abs(np.cos(an*4))**3;m=np.clip((R-d)*S+.5,0,1);p.add(ink(lit(2.6*np.sqrt(np.clip(1-((d-19)/5)**2,0,1))+2*np.abs(np.cos(an*4))*(d>21),GOLDC,STEEL,.6,18,.05,.42),m,1.2,.9),m,.85,(1,5),4);return brooch(p,C,976,17,(120,24,34))
def archer():
    p=Piece();bt=bodytop()[None]*np.ones_like(X)
    sm=lambda a,tip:(lambda e:[tuple(x) for x in e]+[tip]+mir([tuple(x) for x in e[::-1]]))(curve(a,False)[::5]);n=sm([(352,740),(362,800),(406,858),(462,888),(C-15,896)],(C,950));hole=G(area(n+[(671,700),(352,700)],False),.6);m=WEAR*(Y>745);u=sm([(368,730),(380,794),(422,844),(472,870),(C-9,876)],(C,916));hu=G(area([(x,y) for x,y in u]+[(657,690),(366,690)],False),.6)
    cloth(p,m*(1-hu),ROUND+2*look(X,Y,171,.2,.1),(206,198,180),.03,1.4)
    c=painted_cloth(bt)*.55+lit(ROUND*1.2+6*look(X+.2*Y*np.sign(X-C),Y,173,.06,.02,.8)+2*look(Y,X,177,.05,.03),TEAL,(CLOTH-1)*1.1+1,.02,9)*.45;mm=m*(1-hole);p.add(ink(c,mm,1.7,.9),mm,.6,(0,3),3)
    stitches(p,[(x+(-9 if x<C-3 else 9 if x>C+3 else 0),y+(9 if abs(x-C)>3 else 13)) for x,y in n],(150,132,92),7,4,1.2)
    for z in(-1,1):l=line([(C+z*330,808),(C+z*338,880),(C+z*326,960),(C+z*312,1040)],2);p.c*=(1-.55*G(l,1.2))[...,None]
    rx,ry=C-34,968
    for q in([(C-216,760),(C-190,850),(C-120,922),(rx-8,ry-6)],[(C+214,1040),(C+110,1000),(rx+10,ry+4)],[(C-240,1040),(C-140,1006),(rx-10,ry+6)]):strap(p,q,25)
    buckle(p,C-184,862,34,30,58);d=np.hypot(X-rx,Y-ry);m=np.clip((3.6-np.abs(d-17))*S+.5,0,1);p.add(ink(lit(np.sqrt(np.clip(3.6**2-(d-17)**2,0,None))*1.1,GOLDC,STEEL,.6,20,.04,.42),m,.9,.9),m,.8,(1,4),3);return p
def cowl():
    p=Piece();c,a=worn('cloth4',646);gold=(c[...,0]>c[...,2]*1.15);gold=G(grow(gold*(V<150)*1.,3),1.)[...,None];p.add(tone(c,(62,62,70),58,.95)*(1-gold)+np.array([30,28,30])*gold,np.maximum(a,WEAR*(Y>930)))
    q=[(C+236,850),(C+176,940),(C+90,1044)];strap(p,q,30);buckle(p,C+146,979,38,36,-52)
    # one end hangs over the shoulder
    o=[(C-150,850),(C-236,838),(C-312,900),(C-352,1040),(C-196,1040),(C-160,940)];m=np.clip(G(area(o,False),2)*2-.5,0,1);f_=X-C+.55*(Y-840);kn=np.sin(Y*1.35)*np.sin(f_*1.1);cloth(p,m,8*np.abs(np.sin(f_/13+.4*np.sin(Y/40)))**.6+6*look(f_,Y,191,.075,.012,.8)+.22*kn+edge(m,8,1.2),TEAL,.02,1.7,.85,1+.07*kn+(CLOTH-1)*.8,.075)
    # a loosely knitted scarf, thrown round and round
    for i,o in enumerate(([(C,960),(C-110,944),(C-214,888),(C-262,820),(C-226,762),(C-150,740),(C-128,800),(C-70,850)],[(C,900),(C-84,884),(C-160,836),(C-204,772),(C-176,722),(C-134,690),(C-124,744),(C-70,796)])):
        inn=[(C,872),(C,822)][i];o=o+[inn]+mir(o[::-1])[:-1];m=np.clip(G(area(o),1.5)*2-.5+.16*noise(180+i,2.5)*(np.abs(G(area(o),4)-.5)<.45),0,1);u=(X-C)/250;sw=Y-(150-i*30)*(1-np.abs(u)**1.6)-(14 if i else -10)*u
        kn=np.sin(sw*1.35)*np.sin((X+.35*sw*np.sign(X-C))*1.1);w_=sw+11*np.sin(X/61+i*2)+4*np.sin(X/23);h=9*np.abs(np.sin(w_/(15-i*2)))**.6+7*look(w_,X*.4,181+i*5,.07,.015,.8)+.22*kn+edge(m,10,1.2);cloth(p,m,h,TEAL,.02,1.7,.85,1+.07*kn+(CLOTH-1)*.8,.075)
    return p
# ---- masquerade masks ----
def spiral(x,y,r,turns=1.4,start=0.,way=1,tail=()):  # a scroll that winds in from its tail
    t=np.linspace(0,1,int(9*turns)+3);return list(tail)+[(x+r*(1-.84*k)*np.cos(start+way*k*turns*6.283),y+r*(1-.84*k)*np.sin(start+way*k*turns*6.283)) for k in t]
def wires(L,k=1.1):  # many lines, as one relief
    m=np.zeros_like(X);h=m.copy()
    for q,w in L:
        l=line(q,w);m=np.maximum(m,l);h=np.maximum(h,edge(l,w/2,k))
    return m,h
def mask():  # leather, engraved in silver
    p=Piece();o=[(C,428),(C-30,408),(C-72,393),(C-116,398),(C-148,410),(C-168,392),(C-164,440),(C-152,482),(C-124,518),(C-82,533),(C-44,526),(C-20,520)];o=o+[(C,524)]+mir(o[::-1][:-1])
    hole=[[(C+z*122,448),(C+z*100,441),(C+z*70,440),(C+z*46,449),(C+z*36,472),(C+z*60,478),(C+z*90,479),(C+z*112,470)] for z in(-1,1)]
    drop=lambda x,y,l,w,tn:(lambda a:[(x+np.cos(a)*u*w-np.sin(a)*v*l,y+np.sin(a)*u*w+np.cos(a)*v*l) for u,v in((0,-1),(.9,-.55),(.8,0),(0,1),(-.8,0),(-.9,-.55))])(np.radians(tn))
    holes=hole+[drop(C,455,15,4.2,0)]+[drop(C+z*13,459,10,3.,z*38) for z in(-1,1)]+[[(C-w,y),(C,y+4),(C+w,y),(C,y+8.5)] for y,w in((478,10),(491,9),(503,8))]
    body=area(o);m=body*np.minimum.reduce([1-area(x) for x in holes]);pits=np.clip(noise(12,1.1)-1.9,0,1)
    h=BODY*.42+edge(m,4,1)-.3*pits+4*np.exp(-((X-C)/13)**2);p.add(ink(lit(h,(25,32,47),(HIDE-1)*.4+1,.34,7,.05),m,1.3,.9),m,.5,(.5,5),4)
    L=[]
    for z in(-1,1):
        q=lambda l:[(C+z*(a),b) for a,b in l]
        sp=lambda x,y,r,t,s,w,tail=():[(C+z*(a-C),b) for a,b in spiral(C+x,y,r,t,s,w,[(C+u,v) for u,v in tail])]
        L+=[sp(84,421,12,1.5,-2.6,1,[(26,492),(30,452),(42,428),(62,411)]),sp(106,424,10,1.4,-2.4,-1,[(70,414),(86,408)]),sp(126,421,9.5,1.5,-2.,1,[(96,412),(110,410)]),sp(137,430,7,1.4,-1.6,-1,[(122,434),(130,438)]),sp(64,432,5,1.2,-.5,1,[(84,432),(74,428)])]
        L+=[sp(62,505,11.5,1.5,2.6,-1,[(34,494),(42,506)]),sp(88,508,12,1.5,2.4,1,[(66,520),(74,522)]),sp(112,500,11,1.5,2.,-1,[(90,492),(100,490)]),sp(133,486,9.5,1.5,2.4,1,[(112,512),(120,506)]),sp(142,464,7,1.4,1.6,-1,[(134,480),(142,476)])]
    g=wires([(q,1.55) for q in L])[0]*m;p.add(np.ones(X.shape+(3,))*np.array([178,176,166])*(1+.10*noise(6,1.5))[...,None],G(g,.25)*.88)
    # the braid engraved round the edge
    s,d,l=near(o+[o[0]]);dd=deep(body);k=2*np.pi/ (l/round(l/13));e=np.zeros_like(X)
    for f in(0,np.pi):e=np.maximum(e,np.clip(1.25-np.abs(dd-6.2-2.5*np.sin(s*k+f))*1.5,0,1))
    e=np.maximum(e,np.clip(1-np.abs(np.hypot((((s*k+np.pi/2)/np.pi)%1-.5)*np.pi/k,dd-6.2)-.9)*2,0,1))*(dd<10.5)*m;p.add(np.ones(X.shape+(3,))*np.array([178,176,166]),e*.85)
    for z in(-1,1):  # the ribbon that ties it
        t_=line([(C+z*157,452),(C+z*172,456),(C+z*184,462)],13)*AROUND*(1-body);p.add(ink(lit(3*look(Y,X,9,.2,.05)+edge(t_,3,1),(34,40,58),1,.3,9),t_,1,.8),t_)
    return p
def filigree():  # gold wire and pierced panels, set with crystals
    p=Piece();G_=(214,164,62);P=[];L=[];cr=[(0,503,4.4),(0,436,2.6)]
    for z in(-1,1):
        q=lambda l:[(C+z*a,b) for a,b in l]
        sp=lambda x,y,r,t,s,w,tail=():[(C+z*(a-C),b) for a,b in spiral(C+x,y,r,t,s,w,[(C+u,v) for u,v in tail])]
        P+=[q([(20,440),(46,429),(78,421),(112,411),(136,396),(130,417),(108,431),(78,437),(52,443),(35,454),(27,470),(16,466),(13,450)]),q([(30,474),(48,483),(76,488),(108,484),(130,470),(122,488),(100,505),(68,507),(40,498),(23,486)]),q([(136,398),(150,384),(166,376),(162,392),(148,404),(134,410)]),q([(3,452),(14,470),(18,486),(8,497),(2,490)])]
        L+=[(q([(20,440),(46,428),(78,420),(112,410),(136,396),(152,382),(168,374)]),2.6),(q([(27,470),(35,452),(52,440),(78,435),(106,428),(130,414),(150,404),(164,390)]),2.2),(q([(30,474),(48,484),(76,489),(108,485),(132,468),(150,440),(158,418)]),2.4),(q([(22,482),(42,496),(68,504),(100,502),(128,488),(150,462),(165,430),(171,404)]),2.6),
            (sp(154,424,9,1.4,1.2,-1,[(134,450),(146,440)]),2.),(sp(163,372,8,1.4,2.8,1,[(152,392)]),2.2),(sp(147,371,8,1.4,.4,-1,[(158,388)]),2.),(sp(170,400,7,1.3,1.4,-1,[(164,416)]),2.),
            (q([(60,424),(76,404),(100,390),(124,388),(138,396)]),2.),(q([(76,421),(92,406),(112,400),(126,404)]),1.7),(sp(56,410,7,1.3,2.,-1,[(74,412),(64,418)]),1.9),(sp(34,424,7.5,1.4,.6,-1,[(18,440),(40,434)]),2.),
            (sp(20,421,7,1.4,2.4,1,[(8,440),(11,430)]),2.),(sp(24,503,8,1.4,-.6,1,[(16,484),(30,492)]),2.),(q([(0,398),(7,410),(6,424),(0,434)]),2.2),(q([(0,508),(6,516),(0,523),(-6,516)]),1.8),
            (sp(136,502,6.5,1.3,-2.2,1,[(116,496),(126,494)]),1.9),(sp(100,512,6,1.3,-2.4,1,[(80,504),(90,505)]),1.8),(q([(2,440),(12,456),(20,478),(9,500),(0,503)]),2.2)]
        cr+=[(z*a,b,s) for a,b,s in((12,428,2.2),(24,446,2.4),(40,432,2.),(66,425,2.),(138,404,2.6),(152,397,2.),(160,383,2.2),(28,478,2.2),(58,496,2.),(86,495,2.),(116,480,2.2),(145,452,2.2),(168,408,2.),(10,474,2.4))]
    pm=np.maximum.reduce([area(x) for x in P]);u,v=(X+Y*.55)/5.2,(X-Y*.55)/5.2;dt=np.hypot((u%1-.5),(v%1-.5));lat=np.clip((dt-.20)*9,0,1);rim_=(deep(pm)<1.9)*pm;mm=np.maximum(pm*lat,rim_)*(pm>.4);hh=edge(pm,3,.8)+1.5*np.clip((dt-.2)*3,0,1)
    p.add(ink(lit(hh,G_,STEEL,.6,18,.05,.42),mm,.5,.5),mm*.97,.5,(.6,2.4),1.8)
    m,h=wires([(q,w*1.35) for q,w in L],1.25);p.add(ink(lit(h,G_,STEEL,.8,20,.03,.42),m,.6,.7),m,.65,(.6,2.2),1.6)
    for x,y,r in cr:
        r*=1.25;d=np.hypot(X-C-x,Y-y);an=np.arctan2(Y-y,X-C-x);m=np.clip((r+1.1-d)*S+.5,0,1);p.add(lit(1.2*np.clip(1-np.abs(d-r-.3),0,1),G_,1,.6),m,.6,(.4,1.2),.9);q=np.clip((r-d)*S+.5,0,1);c=(np.array([188,198,206])*(1+.42*np.cos(an*4+1)*np.clip(d/r,0,1)-.25*(d/r))[...,None]+110*np.exp(-(((X-C-x+r*.3)**2+(Y-y+r*.35)**2)/(r*.42)**2))[...,None]).clip(0,255);p.add(ink(c,q,.4,.6),q)
    return p
PIECES=dict(mask=mask,filigree=filigree,puff=puff,elven=elven,halter=halter,draped=draped,fur=furgown,blouse=blouse,corselet=corselet,fitplate=fitplate,leaf=leafmail,winged=winged,bard=bard,musketeer=musketeer,court=court,officer=officer,royal=royal,archer=archer,cowl=cowl)
NAMES=dict(puff='Puff-sleeve gown',elven='Elven gown',halter='Halter gown',draped='Draped gown',fur='Fur-trimmed gown',blouse='Blouse and corset',corselet='Leather corselet',fitplate='Fitted breastplate',leaf='Leaf mail',winged='Winged armor',bard="Bard's cape",musketeer='Musketeer',court='Court doublet',officer="Officer's coat",royal='Royal mantle',archer="Archer's tunic",cowl="Ranger's cowl")
def out(n,pc):
    a=pc.done();ys,xs=np.nonzero(a[...,3]>4);y,x=ys.min(),xs.min();a=a[y:ys.max()+1,x:xs.max()+1]
    part=dict(mask='eyewear8',filigree='eyewear9').get(n) or f'cloth{12+list(NAMES).index(n)}'
    Image.fromarray(a).save(f'{D}/{part}.webp',quality=90,method=6);json.dump([part,[int(x),int(y+Y0),a.shape[1],a.shape[0]]],open(f'{OUT}/{part}.json','w'));return n
def run(n):return out(n,PIECES[n]())
if __name__=='__main__':
    OUT=sys.argv[3];os.makedirs(OUT,exist_ok=True);from multiprocessing import get_context
    if sys.argv[4:]==['names']:  # last of all: tell the maker about them
        import glob
        f=f'{D}/parts.js';t=open(f).read()
        def part(k):i=t.index(k)+len(k);v,e=json.JSONDecoder().raw_decode(t[i:]);return i,i+e,v
        i,e,P=part('const PARTS=');P['cloth']=P['cloth'][:11]+list(NAMES.values());P['eyewear'][7:]=['Masquerade mask','Filigree mask'];t=t[:i]+json.dumps(P,separators=(',',':'),ensure_ascii=False)+t[e:]
        i,e,B=part('BOX=');B.update(json.load(open(x)) for x in glob.glob(f'{OUT}/*.json'));B={k:v for k,v in B.items() if os.path.exists(f'{D}/{k}.webp')};t=t[:i]+json.dumps(B,separators=(',',':'))+t[e:];open(f,'w').write(t)
    else:
        with get_context('fork').Pool(4) as p:
            for x in p.imap_unordered(run,sys.argv[4:] or list(NAMES),1):print(x,flush=True)
