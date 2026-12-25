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
def cord(p,q,w=5):  # a twisted gold cord
    s,d,l=near(q);m=np.clip((w/2-np.abs(d))*S+.5,0,1)*(s>.2)*(s<l-.2);h=np.sqrt(np.clip((w/2)**2-d*d,0,None))*1.1+.5*np.sin((s+d*1.2)*1.7);return p.add(ink(lit(h,GOLDC,STEEL,.5,18,.04,.38),m,.7,.8),m,.65,(.8,2.4),1.8)
L8=lambda q:[((x-640)*.8+512,(y-1280)*.8+1024) for x,y in q]  # a place in a full painting, on the page
PW=lambda q,smooth=False:G(area(L8(q),smooth),.6)
def shifted(m,dx,dy=0,cval=0):return cv2.warpAffine(f32(m),np.float32([[1,0,dx*S],[0,1,dy*S]]),(m.shape[1],m.shape[0]),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=cval)
LINEN=(214,205,188)
def folds(im,path,w):return strip(im,path,w,w)
def blue(c,lo=2,hi=12):return G(np.clip((c[...,2]-c[...,0]-lo)/(hi-lo),0,1),.7)
def linen(c,m):return tone(c,LINEN,88,.62)*m[...,None]+c*(1-m[...,None])
SHIRT=lambda:worn('cloth2',681)
# the painted coat, with its brocade kept or changed for another stuff; the left half serves for both
RIMS=[[(100,1073),(393,950)],[(73,1070),(110,1172),(147,1285)],[(397,936),(407,980),(460,1033),(513,1060)],[(493,787),(433,810),(427,833),(460,867),(497,883),(503,960),(520,1053)],[(523,1063),(567,1153),(603,1285)],[(513,1063),(380,1147)],[(380,1147),(400,1213),(427,1285)]]
STANDUP=[(500,760),(425,790),(405,840),(396,900),(388,944),(404,986),(456,1042),(516,1072),(530,1060),(512,960),(505,880),(500,820)]
def coat(stuff=None):
    c,a=worn('cloth3',610);k=(X>C);c=np.where(k[...,None],c[:,::-1],c);a=np.where(k,a[:,::-1],a)
    if stuff is not None:
        keep=np.zeros_like(X)
        for q in RIMS:
            q=L8(q)
            for z in (0,1):keep=np.maximum(keep,line(mir(q) if z else q,26))
        for x,y,x2,y2 in((437,1160,497,1147),(465,1245,524,1233)):
            (bx,by),(ex,ey)=L8([(x,y),(x2,y2)])
            for z in(0,1):
                u=(2*C-X) if z else X;keep=np.maximum(keep,np.clip((24.5-np.hypot(u-bx,Y-by))*S+.5,0,1));keep=np.maximum(keep,line([(2*C-bx,by),(2*C-ex,ey)] if z else [(bx,by),(ex,ey)],14))
        gold=np.clip((c[...,0]-c[...,2]-6)/16,0,1);gold=G(gold,.6);keep=G(keep*np.clip(grow(gold*(keep>.3),1.6)*1.4,0,1),.7);L=lum(c);w=(1-grow(gold,2))*(a>.5);low=G(np.minimum(L,95)*w,12)/np.maximum(G(w,12),.02);low=np.clip((low/55)**.9,.4,1.25);dark=np.clip(1-1.1*np.exp(-(deep(np.clip((1-keep)*(a>.5),0,1))/3.)),.2,1)
        c=c*keep[...,None]+(stuff*low[...,None]*dark[...,None]).clip(0,255)*(1-keep[...,None])
    return c,a
def wool():return TEAL*((CLOTH-1)*1.1+1)*1.0*(.72+.28*np.clip(lum(painted_cloth(bodytop()[None]*np.ones_like(X)))/52,0,1.8))[...,None] if CLOTH.ndim==3 else np.array(TEAL,float)*(((CLOTH-1)*1.1+1)*(.72+.28*np.clip(lum(painted_cloth(bodytop()[None]*np.ones_like(X)))/52,0,1.8)))[...,None]
FURSTRAP=strip(src('a_fur'),[(562,1145),(595,1162),(684,1208),(772,1253)],34,34)[:,8:]
def ringstrap(p,dx=0,dy=0,k=1.,strap_=True):  # the painted ring brooch with its strap
    im=place(src('a_fur'),.8*k,478,1112,512+(478-640)*.8+dx,1024+(1112-1280)*.8+dy);f=lambda q:[(512-129.6+dx+(x-478)*.8*k,1024-134.4+dy+(y-1112)*.8*k) for x,y in q]
    if strap_:
        e=lambda s:(512-129.6+dx+(595+.89*s-478)*.8*k,1024-134.4+dy+(1162+.457*s-1112)*.8*k);q=[e(-46),e(150),e(420),e(760)];s,d,l=near(q);m=np.clip((31.2*.8*k-np.abs(d))*S+.5,0,1);c=lay(FURSTRAP,q,.8*k,34,0,mid=False);p.add(ink(c,m,1.,.6),m,.8,(1,6),5)
    cx,cy=f([(478,1112)])[0];r=np.hypot(X-cx,Y-cy);m=np.clip((70*.8*k-r)*S+.5,0,1);hue=np.clip((im[...,0]-im[...,2]-8)/20,0,1);inner=np.clip((44*.8*k-r)*S+.5,0,1)
    return p.add(im,m*(1-inner)+inner*G(area(f([(446,1092),(488,1072),(506,1132),(462,1150)]),False),.5),.8,(1,5),5)
def buckled(p,x0,y0,x1,y1,k=1.):  # the painted strap with its buckle, from shoulder (x0,y0) towards (x1,y1)
    im=src('c_shirt');a=np.degrees(np.arctan2(x0-x1,y1-y0));b=np.degrees(np.arctan2(330-275,1290-950));q=[(292,975),(300,968),(372,945),(376,950),(350,1010),(332,1080),(334,1136),(338,1145),(332,1215),(322,1226),(314,1290),(243,1290),(248,1228),(238,1214),(246,1144),(262,1134),(268,1080),(280,1010)]
    m=smask(q,False,.6);t=a-b;c=place(im,.8*k,332,955,x0,y0,t);mm=place(m,.8*k,332,955,x0,y0,t);return p.add(c,mm,.8,(1,5),5)
def jabot(p,tiers,k=.8):
    for y,w in tiers[::-1]:
        q=[(C-w,y-w*.30),(C-w*.5,y-w*.08),(C,y),(C+w*.5,y-w*.08),(C+w,y-w*.30)];s,d,l=near(q);c=lay(LACE,q,k,0,y%97,flip=True,mid=False);m=c[...,3]/255*((s>.6)&(s<l-.9));fold=.86+.16*np.cos((X-C)/ (6.5+w*.05)+.5*np.sin(y))*np.clip(np.abs(d)/22,.2,1);p.add(tone(c[...,:3],(222,213,196),128,.8)*fold[...,None],m,.75,(0,4),4)
    return p
ROLL=lambda im:folds(im,[(70,1172),(200,1128),(340,1094),(470,1071)],36)  # painted folds of the cloak, pulled straight
def wound(p,q,w,t,col=None,k=1.,shadow=.85,flip=False,start=0):  # a painted fold of cloth, laid along a line
    s,d,l=near(q);k=w/36;c=lay(t,q,k,36,start,flip=flip,mid=False);ww=w*(1-.10*np.cos(s/l*6.28))-1.5-1.2*np.sin(s/17)-.8*np.sin(s/7);m=np.clip((ww-np.abs(d))*S+.5,0,1)*(s>.4)*(s<l-.4)
    if col is not None:c=tone(c,col,62,.42)
    u=d/w;c=c*np.clip(1.12-.5*np.clip(np.abs(u)-.45,0,1)**1.2*1.6,.35,1.2)[...,None];return p.add(ink(c,m,1.8,.9),m,shadow,(1,6),6)
NECKHOLE=lambda low:1-G(area([(C-127,470)]+[tuple(x) for x in curve([(C-127,640),(C-127,690),(C-121,730),(C-100,low-40),(C-54,low-9),(C,low),(C+54,low-9),(C+100,low-40),(C+121,730),(C+127,690),(C+127,640)],False)]+[(C+127,470)],False),.7)
def front(p):  # a pleated linen shirt front: whatever a coat leaves open is covered
    t=ROLL(src('c_cloak'));q=Piece()
    for i,x in enumerate((-132,132,-99,99,-66,66,-33,33,0)):wound(q,[(C+x,770),(C+x*.98,880),(C+x*.96,1060)],25,t,LINEN,start=50*i,shadow=.6)
    return p.add(q.c*.86,q.a*PW([(465,960),(465,1290),(817,1290),(817,960)]),.3)
def stock(p,low=876):  # a linen neckcloth, wound up to the chin
    t=ROLL(src('c_cloak'));inn=np.clip((Y-np.interp(V,[0,60,110,140],[low-128,low-140,low-182,low-236]))*S+.5,0,1)*(V<160);q=Piece()
    for y,w,st,fl in((0,34,40,False),(-34,31,150,True),(-66,30,90,False),(-98,29,10,True),(-128,28,120,False)):wound(q,[(C-160,low-150+y),(C-124,low-84+y),(C-64,low-38+y),(C,low-24+y),(C+64,low-38+y),(C+124,low-84+y),(C+160,low-150+y)],w,t,LINEN,flip=fl,start=st)
    return p.add(q.c,q.a*inn,.5,(0,3),3)
def tie(p,tiers):  # the lace fall, over the lapels, and the round knot it hangs from
    q=jabot(Piece(),tiers,1.45);p.add(q.c,q.a*np.clip((Y-852)*S+.5,0,1),.8,(0,5),5);q=Piece();t=ROLL(src('c_cloak'))
    for y,st in((838,70),(856,190)):wound(q,[(C-60,y-9),(C-24,y+2),(C+24,y+2),(C+60,y-9)],15,t,LINEN,start=st,shadow=.6)
    x,y=np.abs(X-C)/44,np.abs(Y-846)/23;m=np.clip((1-(x**2.6+y**2.6)**(1/2.6))*23*S+.5,0,1);c=q.c*np.clip(1.15-.45*x**2.4,.5,1.15)[...,None];return p.add(ink(c,m,2.,.9),m,.9,(0,5),6)
def bard():
    p=Piece();c,a=SHIRT();p.add(linen(c,blue(c)),a)
    r,ra=worn('cloth1',628);dx=-64;m=ra*(X<C-1)*np.maximum(np.clip((np.interp(Y,*curve([(600,322),(630,330),(650,338),(690,334),(725,337),(760,356),(792,388)],False).T)-X)*S+.5,0,1),Y>791);m=m*np.clip((G(m,9)-.5)*9+.5,0,1);r,m=shifted(r,dx,4),shifted(m,dx,4)
    # the painted cape stands away from the body: it's bent down until it lies on the shoulder and hangs from the brooch. [where, how far down]
    from scipy.interpolate import RBFInterpolator
    q=np.array([(-60,815,86),(0,811,74),(60,776,58),(150,716,60),(230,661,86),(262,648,94),(275,690,68),(290,750,36),(335,812,12),(380,855,0),(0,823,76),(60,826,66),(110,843,56),(160,866,46),(210,874,38),(270,861,26),(330,858,12),(0,911,66),(130,951,42),(230,991,24),(310,940,8),(310,1024,4),(430,1000,0),(430,860,0),(0,1024,50),(150,1024,34)],float)
    x,y=X[::8,::8],Y[::8,::8];d=RBFInterpolator(np.c_[q[:,0],q[:,1]+q[:,2]],q[:,2],kernel='thin_plate_spline',smoothing=300)(np.c_[x.ravel(),y.ravel()]).reshape(x.shape);d=cv2.resize(f32(d),X.shape[::-1],interpolation=cv2.INTER_CUBIC)
    go=lambda q:cv2.remap(f32(q),f32((X-X[0,0])*S),f32((Y-d-Y0)*S),cv2.INTER_CUBIC);m=m*(cv2.morphologyEx(np.uint8(m>.5),cv2.MORPH_OPEN,np.ones((13*S,13*S),np.uint8))>0)
    r,m=go(r).clip(0,255),go(m).clip(0,1);p.add(ink(r,m,2.,.9),m,.85,(6,7),9)
    return ringstrap(p,40,-14,.86)
def musketeer():
    p=Piece();c,a=coat(HAIDE()*1.12);front(p);stock(p);p.add(c,a,.7,(0,4),5)
    collar=PW(STANDUP);collar=np.maximum(collar,collar[:,::-1]);p.add(c,a*collar)
    r,ra=worn('cloth4',646);cut_=np.interp(Y,[640,840,858,905,1024],[C+60,C+60,C+52,C+92,C+118]);m=ra*np.clip((X-cut_)*S+.5,0,1);dx=58;p.add(shifted(r,dx,8),shifted(m,dx,8),.85,(-5,7),9);return tie(p,[(908,74),(962,92),(1020,108)])
def court():
    p=front(Piece());c,a=coat();collar=PW(STANDUP);collar=np.maximum(collar,collar[:,::-1]);p.add(c,a*(1-np.maximum(collar,PW([(640,600),(372,600),(372,930),(398,942),(640,942)])*1.)*np.ones_like(X))*(1-collar[:,::-1])*(1-PW([(640,600),(372,600),(372,930),(398,942),(640,942)])[:,::-1]),.7,(0,4),5)
    for y,w,k in((84,74,1.75),(52,50,1.65),(20,26,1.5),(-10,2,1.35),(-38,-22,1.15),(-62,-40,.95)):  # a great ruff of painted lace, six rows deep
        q=sym([(C-176-w,716+y*.3),(C-178-w,768+y*.5),(C-140-w*.8,826+y*.8),(C-74-w*.4,866+y),(C,880+y)]);s,d,l=near(q);c=lay(LACE,q,k,0,31+y,flip=True,mid=False);m=c[...,3]/255*((s>.6)&(s<l-.9))*NECKHOLE(778);f=.80+.28*np.cos(s/7.4+y)*np.clip(np.abs(d)/26,.15,1);p.add(tone(c[...,:3],(222,213,196),128,.8)*f[...,None],m,.85,(0,7),5)
    return p
def officer():
    p=Piece();c,a=coat(wool());front(p);stock(p);p.add(c,a,.7,(0,4),5);collar=PW(STANDUP);collar=np.maximum(collar,collar[:,::-1]);p.add(c,a*collar);return tie(p,[(906,72),(958,88),(1008,98)])
def royal():
    p=Piece();c,a=coat();p.add(c,a);n=pic('neckwear3').astype(np.float32);b=np.zeros((1024,1024,4),np.float32);b[701:701+n.shape[0],339:339+n.shape[1]]=n[:1024-701];b[912:]=0;K=1.25;q=cv2.remap(b,f32((X-C)/K+C),f32((Y-764)/K+701),cv2.INTER_CUBIC).clip(0,255);p.add(q[...,:3],q[...,3]/255,.8,(1,5),4);f,fa=worn('cloth6',629);k=X<C;f=np.where(k[...,None],f[:,::-1],f);fa=np.where(k,fa[:,::-1],fa);m=PW([(780,700),(780,860),(812,930),(866,980),(884,1040),(900,1110),(930,1180),(985,1290),(1300,1290),(1300,700)]);m=np.maximum(m,m[:,::-1])
    e=G(m,3)+.16*noise(9,2.2)+.10*noise(12,1);m=np.clip((e-.5)*6+.5,0,1)*fa*(grow(m,-6 if 0 else 4)>.5);L=lum(f);low=G(L,16);iv=np.array([226,218,203],float)*np.clip(.52+.62*(L/np.maximum(low,20))*.75+.18*(low/60-1),.22,1.12)[...,None];h=iv
    r=np.random.RandomState(5)
    for i,y in enumerate(range(700,1010,46)):
        for x in range(30+(i%2)*36,470,72):
            x_,y_=x+r.randint(-7,8),y+r.randint(-7,8)
            for z in(0,1):
                u=(2*C-X if z else X)-x_;v=Y-y_;u=u+v*.35;t_=v/40;w=6.2*np.clip(t_*1.6,0,1)*np.sqrt(np.clip(1-np.clip((t_-.5)/.5,0,1)**2,0,1));q=np.clip((w-np.abs(u)+2.2*(L/np.maximum(low,20)-1)*3)*S*.35+.5,0,1)*(t_>0)*(t_<1);h=h*(1-.9*q[...,None])+np.array([30,25,26])*.9*q[...,None]
    p.add(h.clip(0,255),m,.85,(0,7),8);collar=PW(STANDUP);collar=np.maximum(collar,collar[:,::-1]);p.add(c,a*collar,.5,(0,3),4)
    return p
def archer():
    p=Piece();c_,sa=SHIRT();p.add(linen(c_,blue(c_)),sa*PW([(420,700),(420,1290),(860,1290),(860,700)]))
    bt=bodytop()[None]*np.ones_like(X);c=painted_cloth(bt);n=[(C-172,700),(C-168,770),(C-140,842),(C-86,900),(C-36,930),(C-10,1010)];n=n+mir(n[::-1]);h=G(area(n,False),.6);m=grow(WEAR,2)*(1-h)*(Y>740);p.add(ink(c,m,1.8,.9),m,.75,(0,4),5)
    stitches(p,[(x-7 if x<C else x+7,y+6) for x,y in n[1:-1]],(150,132,92),7,4,1.3);b=Piece();rx,ry=404,900;buckled(b,C-226,734,rx,ry,.80);p.add(b.c,b.a*grow(WEAR,4)*np.clip((ry-Y)/3,0,1),.8,(1,5),5);return ringstrap(p,rx-382.4,ry-889.6,.72)
# ---- necklaces: the painted cords and chains, with something new on them ----
def hung(n,y):  # a painted necklace as it hangs on the page
    a=pic(n).astype(np.float32);x={'neckwear1':377,'neckwear4':367}[n];b=np.zeros((1024,1024,4),np.float32);h=min(a.shape[0],1024-y);b[y:y+h,x:x+a.shape[1]]=a[:h];b=cv2.resize(b[Y0:Y0+H],(W*S,H*S),interpolation=cv2.INTER_CUBIC).clip(0,255);return b[...,:3],b[...,3]/255
satm=lambda c,lo=.24:np.clip((hue_(c)-lo)*8,0,1)*(c.max(-1)>16)
def goldbead(p,x,y,r_,col=None,turn=0):
    c=place(src('f5'),r_/13.6,580,1093.5,x,y,turn);m=np.clip((r_-np.hypot(X-x,Y-y))*S+.5,0,1)
    if col is not None:c=tone(c,col,120,.95)*(1+.13*np.sin((X*.5+Y)*1.1+x+2*np.sin(Y/5)))[...,None]
    return p.add(ink(c.clip(0,255),m,.9,.8),m,.6,(1,2.4),2)
def chain(p,q,k=.8):
    t=strip(src('f2'),[(494,880),(507,920),(541,980),(590,1043),(626,1081)],9,9)[:,10:-10];c=lay(t,q,k,9,mid=False);s,d,l=near(q);return p.add(c,satm(c)*(np.abs(d)<6.4*k)*(s>.4)*(s<l-.4),.6,(1,2.6),2)
DROP=lambda low,w=131:[(C-w,700),(C-w+5,732),(C-w*.70,700+(low-700)*.58),(C-w*.30,low-(low-700)*.13),(C,low),(C+w*.30,low-(low-700)*.13),(C+w*.70,700+(low-700)*.58),(C+w-5,732),(C+w,700)]
VEE=lambda low,w=131:[(C-w,700),(C-w+7,742),(C-w*.60,700+(low-700)*.60),(C-w*.22,700+(low-700)*.90),(C,low)]
def crystal():
    p=Piece();c,a=hung('neckwear1',696);cx=513;p.add(c,a*np.clip((923.5-Y)*S,0,1))
    o=[(cx-15,918),(cx+15,918),(cx+18,944),(cx+15,974),(cx+1,1006),(cx-15,972),(cx-18,942)];m=area(o,False);n=1+.09*noise(3,1.6)+.10*np.sin((X*1.7+Y*.35)*.55+1.5*noise(8,5));c=np.zeros(X.shape+(3,));base=np.array([108,66,152],float)
    for q,g in(([(cx-18,942),(cx-15,918),(cx-6,918),(cx-7,944),(cx-6,972),(cx-15,972)],.62),([(cx-6,918),(cx+7,918),(cx+8,945),(cx+7,973),(cx-6,972),(cx-7,944)],1.32),([(cx+7,918),(cx+15,918),(cx+18,944),(cx+15,974),(cx+7,973),(cx+8,945)],.88),([(cx-15,972),(cx-6,972),(cx+1,1006)],.42),([(cx-6,972),(cx+7,973),(cx+1,1006)],.98),([(cx+7,973),(cx+15,974),(cx+1,1006)],.6)):k=area(q,False)[...,None];c=c*(1-k)+base*g*k
    c=c*n[...,None]
    for q in([(cx-7,926),(cx-7,944),(cx-6,972),(cx+1,1005)],[(cx+7,926),(cx+8,945),(cx+7,973),(cx+1,1005)],[(cx-15,972),(cx-6,972),(cx+7,973),(cx+15,974)]):l=line(q,1.1)[...,None]*.6;c=c*(1-l)+np.array([214,190,236])*l
    g=(line([(cx-3,931),(cx-3,960)],2.2)*.75)[...,None];c=c*(1-G(g[...,0],.6)[...,None])+np.array([238,226,248])*G(g[...,0],.6)[...,None];q=Piece();q.add(ink(c.clip(0,255),m,1.2,.9),m);p2=Piece();p2.add(q.c,q.a,.7,(1,4),3);p2.add(p.c,p.a,.6,(0,2),1.6);return p2
def beads():
    p=Piece();q=DROP(922,132);s,d,l=near(q);m=np.clip((1.6-np.abs(d))*S+.5,0,1);p.add(lit(edge(m,1.6,1),(62,38,24),CLOTH),m,.6,(1,2),2);e=curve(q,False);L=np.r_[0,np.cumsum(np.hypot(*np.diff(e,axis=0).T))];half=L[-1]/2;at=lambda s:(float(np.interp(s,L,e[:,0])),float(np.interp(s,L,e[:,1])))
    seq=[(9.5,0),(8.2,1),(8.8,0),(4.4,None)]
    for z in(-1,1):
        u=0;i=0
        while u<half-6:
            r_,k=seq[i%4];r_=r_*(1-.28*u/half);u+=r_*(1 if i else 0)
            if i or z>0:x,y=at(half+z*u);goldbead(p,x,y,r_,None if k is None else((112,66,38),(74,44,30))[k],40*i)
            u+=r_+.2;i+=1
    return p
def key():
    p=Piece();v=VEE(914);chain(p,v+mir(v[::-1][1:]),.85);y0=936
    sh=[tube([(C,952),(C,1003)],6.4,1.2),tube([(C-5,957),(C+5,957)],5,1),tube([(C-4.4,964),(C+4.4,964)],3.4,1),tube([(C-4,1000),(C+4,1000)],4,1)];bits=area([(C+2,979),(C+17,979),(C+17,985),(C+12,985),(C+12,988),(C+17,988),(C+17,997),(C+2,997)],False);m=np.maximum.reduce([x[0] for x in sh]+[bits]);h=np.maximum.reduce([x[1] for x in sh]+[edge(bits,2.6,1)])
    for a in(-90,30,150):cx,cy=C+9.4*np.cos(np.radians(a)),y0+2+9.4*np.sin(np.radians(a));d=np.abs(np.hypot(X-cx,Y-cy)-6.2);k=np.clip((2.5-d)*S+.5,0,1);m=np.maximum(m,k);h=np.maximum(h,np.sqrt(np.clip(2.5**2-d*d,0,None))*1.2)
    d=np.abs(np.hypot(X-C,(Y-918)*.8)-4);k=np.clip((1.5-d)*S+.5,0,1);m=np.maximum(m,k);h=np.maximum(h,np.sqrt(np.clip(1.5**2-d*d,0,None))*1.1);grime=np.clip(1-.45*np.exp(-(deep(m)/1.4)),.4,1)
    p.add(ink(lit(h,(176,128,58),STEEL*(1+.06*noise(4,1.4)),.5,18,.05,.4)*grime[...,None],m,1.2,.9),m,.75,(1,4),3);goldbead(p,C,y0+2,3.4,(150,30,40));return p
def layers():
    p=Piece();chain(p,sym([(C-128,700),(C-116,738),(C-66,778),(C,792)]),.62);q=DROP(862,130);chain(p,q,.68);e=curve(q,False);L=np.r_[0,np.cumsum(np.hypot(*np.diff(e,axis=0).T))]
    for i in range(-3,4):s=L[-1]/2+i*31;goldbead(p,float(np.interp(s,L,e[:,0])),float(np.interp(s,L,e[:,1])),6.6-abs(i)*.7)
    chain(p,DROP(938,133),.8);im=place(src('f2'),.52,640,1100,C,936);m=satm(im)*(Y>934)*(np.hypot(X-C,Y-980)<48);return p.add(im,m,.7,(1,4),3)
def skull():
    p=Piece();c,a=hung('neckwear4',698);cx=509;cut_=np.clip((914-Y)*S,0,1)*(1-(np.abs(X-cx)<13)*np.clip((Y-908)*S,0,1));p.add(c,a*cut_);u,v=X-cx,Y-950
    dome=lambda x,y,rx,ry,h:h*np.sqrt(np.clip(1-((u-x)/rx)**2-((v-y)/ry)**2,0,1))
    h=np.maximum.reduce([dome(0,-9,26,25,15),dome(0,12,16.5,24,13),dome(-14,7,10,8,11),dome(14,7,10,8,11)]);m=np.clip(np.maximum.reduce([(1-np.hypot(u/26,(v+9)/25))*25,(1-np.hypot(u/16.5,(v-12)/24))*16,(1-np.hypot((np.abs(u)-14)/10,(v-7)/8))*8])*S+.5,0,1)
    h=G(h,1.6)-2.2*np.exp(-(((np.abs(u)-23)/5)**2+((v-1)/6)**2))+1.8*np.exp(-(((np.abs(u)-9)/8)**2+((v+8)/2.6)**2));sock=np.clip((1-np.hypot((np.abs(u)-9.6)/7.3,(v-.5+.10*(np.abs(u)-9))/6.6))*7*S*.6+.5,0,1);nose=np.clip((3.6-np.abs(u)*1.25-np.abs(v-12.5)*.62)*S*.6+.5,0,1)*(np.abs(u)>.55)
    teeth=(v>19.5)*(v<30)*(np.abs(u)<13);g=np.exp(-((((u+20)%4.4)-2.2)/.55)**2)*teeth;gum=np.exp(-((v-24.8-.018*u*u)/.8)**2)*(np.abs(u)<12.5);h=h-1.4*g-1.8*gum
    c=lit(h,(205,196,176),1+.05*noise(5,1.5)+.06*noise(6,6),.03,7,.05);c=c*(1-.55*g-.0)[...,None]*(1-.8*gum)[...,None];
    for k in(sock,nose):kk=G(k,.5)[...,None];c=c*(1-kk*.94)+np.array([34,22,20])*kk*.94*(1+.5*np.clip((v-1)/7,0,1))[...,None]
    c=c*np.clip(1.06-.34*np.clip((u+v*.7)/30,0,1),.5,1.1)[...,None];p.add(ink(c.clip(0,255),m,1.5,.9),m,.8,(1.5,5),4)
    d=np.abs(np.hypot(X-cx,(Y-917)*.85)-5);k=np.clip((1.7-d)*S+.5,0,1);return p.add(ink(lit(np.sqrt(np.clip(1.7**2-d*d,0,None))*1.2,(176,128,58),STEEL,.5,18,.05,.4),k,.8,.9),k,.7,(1,2.5),2)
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
PIECES=dict(crystal=crystal,beads=beads,key=key,layers=layers,skull=skull,mask=mask,filigree=filigree,elven=elven,halter=halter,draped=draped,fur=furgown,blouse=blouse,corselet=corselet,fitplate=fitplate,leaf=leafmail,winged=winged,bard=bard,musketeer=musketeer,court=court,officer=officer,royal=royal,archer=archer)
NAMES=dict(elven='Elven gown',halter='Halter gown',draped='Draped gown',fur='Fur-trimmed gown',blouse='Blouse and corset',corselet='Leather corselet',fitplate='Fitted breastplate',leaf='Leaf mail',winged='Winged armor',bard="Bard's cape",musketeer='Musketeer',court='Court doublet',officer="Officer's coat",royal='Royal mantle',archer="Archer's tunic")
def out(n,pc):
    a=pc.done();ys,xs=np.nonzero(a[...,3]>4);y,x=ys.min(),xs.min();a=a[y:ys.max()+1,x:xs.max()+1]
    part=dict(mask='eyewear8',filigree='eyewear9',crystal='neckwear8',beads='neckwear9',key='neckwear10',layers='neckwear11',skull='neckwear12').get(n) or f'cloth{12+list(NAMES).index(n)}'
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
