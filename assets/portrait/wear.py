# Sculpts eyewear, mouth coverings and scars: each has a shape with real height, is lit from the upper left,
# and takes its grain from the painted clothes.   python3 wear.py <folder with parts.js>   (after extras.cjs)
import sys,os,json
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
D=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))
S,X0,Y0,W,H,C=2,320,270,384,570,511.5
Y,X=np.mgrid[0:H*S,0:W*S].astype(np.float32)/S;X+=X0;Y+=Y0;U=(X-C)/165
G=lambda a,s:N.gaussian_filter(a.astype(np.float32),s*S,truncate=3)
def noise(seed,sx,sy=None):
    n=N.gaussian_filter(np.random.RandomState(seed).randn(H*S,W*S),((sy or sx)*S,sx*S),mode='wrap');return n/n.std()
def pic(n):return np.asarray(Image.open(f'{D}/{n}.webp').convert('RGBA')).astype(float)
def grain(n,w,h,k,box=None):  # the brushwork of a painted piece, from its calmest patch, without its light and colour
    a=pic(n);p=a[...,:3].mean(-1);x0,y0,x1,y1=box or (0,0,p.shape[1],p.shape[0]);hue=a[...,0]-a[...,2];best=None
    for y in range(y0,y1-h,8):
        for x in range(x0,x1-w,8):
            s=np.s_[y:y+h,x:x+w]
            if a[s][...,3].min()<255: continue
            b=N.gaussian_filter(p[s],3);v=(b.max()-b.min())/b.mean()+hue[s].std()/40
            if best is None or v<best[0]: best=v,x,y
    v,x,y=best;p=p[y:y+h,x:x+w];p=p/N.gaussian_filter(p,3.5);p=N.zoom((p-p.mean())*np.outer(np.hanning(h),np.hanning(w)),S,order=1)
    r=np.fft.irfft2(np.fft.rfft2(np.random.RandomState(6).randn(H*S,W*S))*np.fft.rfft2(p,(H*S,W*S)),(H*S,W*S))  # the same grain, never repeating
    return 1+np.clip(r/r.std()*.115,-.26,.26)*k
CLOTH,HIDE,STEEL=grain('cloth4',100,80,.95),grain('cloth5',120,70,.9),grain('cloth7',80,80,.35)
def curve(p,closed=True):
    p=np.array(p,float);n=len(p);o=[]
    for i in range(n if closed else n-1):
        a,b,c,d=[p[(i+k)%n] if closed else p[min(max(i+k,0),n-1)] for k in(-1,0,1,2)];t=np.linspace(0,1,14,False)[:,None]
        o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.concatenate(o+([] if closed else [p[-1:]]))
def paint(f):
    im=Image.new('L',(W*S,H*S));f(ImageDraw.Draw(im));return np.asarray(im)/255.
xy=lambda p:[((x-X0)*S,(y-Y0)*S) for x,y in p]
area=lambda p,smooth=True:paint(lambda d:d.polygon(xy(curve(p) if smooth else p),fill=255))
both=lambda p:p+[(2*C-x,y) for x,y in p[::-1] if abs(x-C)>.1]
line=lambda p,w,smooth=True:paint(lambda d:d.line(xy(curve(p,False) if smooth else p),fill=255,width=max(1,int(w*S)),joint='curve'))
def deep(m):  # how far inside the shape, measured only where the shape is
    o=np.zeros(m.shape,np.float32);b=m>.5;ys,xs=np.nonzero(b.any(1))[0],np.nonzero(b.any(0))[0]
    if len(ys): s=np.s_[max(ys[0]-1,0):ys[-1]+2,max(xs[0]-1,0):xs[-1]+2];o[s]=N.distance_transform_edt(b[s])/S
    return o
def edge(m,r,k=1):t=np.clip(deep(m)/r,0,1);return k*r*np.sqrt(1-(1-t)**2)
def tube(p,w,h):m=line(p,w);return m,edge(m,w/2,h)
def lit(h,col,tex,gloss=0,hard=16,deepen=.05,metal=0):
    gy,gx=np.gradient(h*1.,1/S);n=1/np.sqrt(gx*gx+gy*gy+1);l=(gx*.52+gy*.6+.61)*n
    d=np.clip(l/.61,0,1.7);occ=np.clip(1-deepen*np.clip(G(h,5)-h,-2,9)-deepen*.7*np.clip(G(h,1.6)-h,-1,5),.25,1.15)
    a=(.2+.8*d**1.15)*occ*tex
    if metal: r=np.clip(l,-1,1);a=a*(1-metal)+metal*tex*occ*(.62+.42*np.sin(r*7.2-1.2)+.5*np.clip(r,0,1)**6)
    s=np.clip((gx*.3+gy*.42+.92)*n,0,1)**hard*gloss*np.clip(tex,.6,1.4)
    col=np.array(col,float);dark=col*[.86,.8,.92]
    c=np.where((a<1)[...,None],dark+(col-dark)*np.clip(a,0,1)[...,None],col)*a[...,None]
    return np.clip(c,0,255)+s[...,None]*(np.array([255,244,220])*.75+col*.25)
def ink(c,m,w=1.1,k=.72):  # a dark painted edge
    e=np.clip(1-deep(m)/w,0,1)[...,None]*k;return c*(1-e)+np.array([22,13,12])*e
class Piece:
    def __init__(s):s.c=np.zeros((H*S,W*S,3));s.a=np.zeros((H*S,W*S))
    def add(s,c,m,shadow=0,drop=(1.5,2.5),blur=2.2):
        m=np.clip(m,0,1)
        if shadow: s.c*=1-(shadow*N.shift(G(m,blur),(drop[1]*S,drop[0]*S),order=1)*(1-m))[...,None]
        k=m[...,None];o=m+s.a*(1-m);s.c=(c*k+s.c*(s.a*(1-m))[...,None])/np.maximum(o,1e-4)[...,None];s.a=o;return s
    def done(s):
        f=lambda z:z.reshape(H,S,W,S).mean((1,3));a=f(s.a);c=np.stack([f(s.c[...,i]*s.a) for i in range(3)],-1)/np.maximum(a,1e-4)[...,None]
        return np.dstack([c.clip(0,255),a*255]).astype(np.uint8)
def look(p,q,seed,fp,fq,sharp=.75):  # creases: they run along q, one after another along p
    b=N.gaussian_filter(np.random.RandomState(seed).randn(420,420),3.2,mode='wrap');b/=b.std()
    return np.abs(N.map_coordinates(b,[(p*fp)%420,(q*fq+60)%420],order=1,mode='grid-wrap'))**sharp
def stitches(pc,p,col=(196,150,92),step=6.4,l=3.6,w=1.25):
    q=curve(p,False);t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];at=lambda z:np.array([np.interp(z,t,q[:,0]),np.interp(z,t,q[:,1])])
    m=paint(lambda d:[d.line(xy([at(z),at(z+l)]),fill=255,width=int(w*S)) for z in np.arange(2,t[-1]-l,step)]);m=G(m,.18)
    return pc.add(lit(edge(m,.7,1.6),col,1),m,.55,(.4,.8),.6)
def studs(pc,pts,r,col=(178,134,66)):
    m=np.zeros_like(X);h=m.copy()
    for x,y in pts: d=np.hypot(X-x,Y-y);k=np.clip((r-d)*S+.5,0,1);m=np.maximum(m,k);h=np.maximum(h,np.sqrt(np.clip(r*r-d*d,0,None))*1.1)
    return pc.add(ink(lit(h,col,STEEL,.55,20,.02,.45),m,.7,.8),m,.6,(.8,1.3),1)
FACE=np.zeros((H*S,W*S));_f=pic('head1')[...,3]/255;_x,_y=27,-48
_z=np.zeros((1024,1024));_z[222:222+_f.shape[0],347:347+_f.shape[1]]=_f;FACE=np.clip(N.zoom(_z[Y0:Y0+H,X0:X0+W],S,order=1),0,1)
grow=lambda m,r:(N.distance_transform_edt(m<.5)<=r*S)*1.
AROUND=grow(FACE,3)
BRASS,LEATHER=(186,140,68),(88,57,37)
rim=[np.nonzero(FACE[int((y-Y0)*S)]>.5)[0][0]/S+X0 for y in range(480,701,20)]  # where the face ends, every 20 down from 480
side=lambda y:float(np.interp(y,range(480,701,20),rim))
# the face under a covering: round, with a nose, lips and a chin
BODY=G(-46*U*U-10*np.abs(U)**6+12*np.exp(-((X-C)/(21+np.clip(Y-480,0,70)*.2))**2)*np.clip((Y-430)/95,0,1)/(1+np.exp((Y-566)/11))+7*np.exp(-((X-C)/42)**2-((Y-612)/22)**2)+9*np.exp(-((X-C)/48)**2-((Y-680)/26)**2),5)

def goggles():
    pc=Piece();LX=76;y0=466
    for z in(-1,1):  # the strap goes round the head
        m=area([(C+z*100,y0-22),(C+z*140,y0-19),(C+z*161,y0-17),(C+z*161,y0+15),(C+z*140,y0+17),(C+z*100,y0+21)])*AROUND
        h=edge(m,3,.8)-30*U*U+look(X,Y,5+z,.35,.12)*.6;pc.add(ink(lit(h,LEATHER,HIDE,.16,12),m),m)
        for k in(-1,1):stitches(pc,[(C+z*124,y0+k*15.5-1),(C+z*159,y0+k*12.2-1)],step=5.6,l=3.2,w=1.1)
    m=area([(C-34,y0-9),(C,y0-15),(C+34,y0-9),(C+34,y0+9),(C,y0+3),(C-34,y0+9)]);pc.add(ink(lit(edge(m,5,1)+BODY*.4,LEATHER,HIDE,.2),m),m,.5)
    studs(pc,[(C,y0-5.5)],3.2)
    for z in(-1,1):
        cx=C+z*LX;d=np.hypot(X-cx,(Y-y0)*1.03);an=np.arctan2(Y-y0,X-cx)
        R=lambda a,b:np.clip((b-d)*S+.5,0,1)*np.clip((d-a)*S+.5,0,1);T=lambda a,b,k:k*np.sqrt(np.clip(((b-a)/2)**2-(d-(a+b)/2)**2,0,None))
        eye=R(-1,38)  # smoked glass, thicker at the rim, with a soft window in it
        gl=np.array([53,55,54.])*(1.25-.5*np.clip((Y-y0+38)/76,0,1))[...,None]+np.array([164,168,160.])*(np.clip(((X-cx)*.45+(Y-y0)*.75)/38,0,1)**2.2*.34)[...,None]
        w=area([(cx-27,y0-7),(cx-19,y0-24),(cx-2,y0-31),(cx+3,y0-24),(cx-10,y0-17),(cx-19,y0-3)]);w=G(w,1.5)*(.42+.12*noise(3,3))*(1-.4*np.clip((X-cx+27)/30,0,1))
        w2=G(area([(cx+15,y0+25),(cx+26,y0+13),(cx+28,y0+16),(cx+18,y0+28)]),1.4)*.24
        gl=gl+(np.clip(w,0,1)+w2)[...,None]*np.array([222,224,216.]);gl*=(1-.62*np.exp(-np.clip(38-d,0,99)/5))[...,None]
        pc.add(gl,eye*.88)
        m=R(43,58);h=T(43,58,1.1)+.9*look(an*20,d,9,.9,.05)*np.clip((d-46)/8,0,1);pc.add(ink(lit(h,(88,56,36),HIDE,.14,10,.05),m,1,.8),m,.6,(2,3.5),3)
        stitches(pc,[(cx+np.cos(a)*54.3,y0+np.sin(a)*52.7) for a in np.linspace(0,6.29,40)],(170,126,78),5.4,3,1)
        m=R(36,47.5);h=T(41.5,47.5,.95)+T(36,42.5,.8);pc.add(ink(lit(h,BRASS,STEEL*(1+.05*noise(8,1.2)),.6,26,.05,.5),m,.8,.85),m,.6,(1,1.8),1.6)
        studs(pc,[(cx+np.cos(a)*44.4,y0+np.sin(a)*43) for a in np.arange(.52,6.5,1.047)],1.9,(206,164,92))
    return pc
def wraps(cuts,col,seed,tilt=0,shape=1,loose=1.):  # strips of cloth wound one over another; cuts are their edges
    m=np.zeros_like(X);c=np.zeros(X.shape+(3,));pc=Piece()
    for i,(a,b) in enumerate(cuts):
        top,bot=[np.interp(X,*np.array(curve(e,False)).T)+.55*noise(seed+i*3+j,9,30) for j,e in enumerate((a,b))]
        s=np.clip((Y-top)*S+.5,0,1)*np.clip((bot-Y)*S+.5,0,1)*shape;t=np.clip((Y-top)/np.maximum(bot-top,1),0,1)
        q=(X-C)*.5;p=t*22+i*31+np.sin(X/37+i)*1.6
        h=BODY*.9+edge(s,7,1.05)+loose*(2.6*look(p,q,seed+i,.62,.09)+1.1*look(p,q,seed+i+40,1.5,.13))
        pc.add(ink(lit(h,col,CLOTH,0,16,.075),s,.9,.6),s,.62,(.8,3.2),2.6)
    return pc
def blindfold():
    e=lambda y,b=6,w=0:[(330,y-b+w),(400,y-b*.3+w*.6),(C,y),(620,y-b*.3-w*.6),(694,y-b-w)]
    return wraps([(e(474,8,-3),e(509,12,-5)),(e(425,3,2),e(462,8,4)),(e(446,6,-5),e(491,10,3))],(124,38,42),11,shape=AROUND)
def domino():
    p=Piece();o=both([(C,436),(C-30,425),(C-74,412),(C-118,404),(C-150,414),(C-159,436),(C-156,466),(C-140,494),(C-110,511),(C-74,512),(C-40,500),(C-17,492)]+[(C,503)])
    hole=[[(C+z*(112),455),(C+z*98,443),(C+z*76,440),(C+z*54,447),(C+z*41,463),(C+z*52,473),(C+z*74,479),(C+z*98,473)] for z in(-1,1)]
    m=area(o)*np.minimum.reduce([1-area(x) for x in hole])*AROUND
    face=BODY*.75+9*np.exp(-((Y-428)/11)**2)*np.clip(np.abs(X-C)/40,0,1)+7*np.exp(-(((np.abs(X-C)-92)/40)**2+((Y-499)/11)**2))
    h=face+edge(m,5,.9)+.35*noise(4,2.5);p.add(ink(lit(h,(74,40,84),(CLOTH-1)*.7+1,.16,7,.05),m),m)
    # embossed scrolls, then a corded gold edge
    for z in(-1,1):
        for q,w in(([(C+z*20,447),(C+z*46,433),(C+z*84,424),(C+z*120,424),(C+z*140,438),(C+z*132,449),(C+z*124,442),(C+z*130,435)],2.1),([(C+z*24,480),(C+z*50,489),(C+z*84,497),(C+z*118,492),(C+z*138,474),(C+z*133,465),(C+z*127,471)],2.1),([(C+z*84,424),(C+z*97,415),(C+z*108,414)],1.6),([(C+z*84,497),(C+z*96,504),(C+z*106,503)],1.6)):
            l,g=tube(q,w,1.1);p.add(ink(lit(g,BRASS,STEEL,.5,18,.03,.35),l,.5,.7),l*AROUND,.55,(.5,.9),.8)
    d=deep(m);r=np.clip(3.4-d,0,3.4);rim=(m>.5)*(d<3.4);an=np.sin((X*.9+Y*.9)*1.55)
    g=np.sqrt(np.clip(1.7**2-(d-1.7)**2,0,None))*1.3+an*.35*rim;p.add(ink(lit(g,BRASS,STEEL,.5,20,.04,.4),rim,.6,.8),rim*1.,.5,(.5,1),1)
    l=area([(C,427),(C+6.5,437),(C,449),(C-6.5,437)],False);p.add(ink(lit(edge(l,6,1),BRASS,1,.6,20,0,.4),l),l,.6);return p

TOP=[(330,482),(375,492),(430,490),(470,479),(C-14,472),(C,470)];TOP=TOP+[(2*C-x,y) for x,y in TOP[-2::-1]]
BELOW=np.clip((Y-np.interp(X,*curve(TOP,False).T))*S+.5,0,1)
def bandana(col,seed,print_=None):
    p=Piece();tail=both([(C,464),(344,464)]+[(side(y)-1.5,y) for y in(500,540,580,616)]+[(side(616)+15,650),(424,706),(468,758)]+[(C,800)])
    m=area(tail)*BELOW
    v=np.clip((Y-470)/330,0,1);sw=Y+(26+120*v)*U*U;f=look(sw,(X-C)*.6,seed,.085,.05,.8);f2=look(sw+9*np.sin(X/31),(X-C),seed+7,.2,.05)
    ray=look(np.arctan2(X-C,np.maximum(Y-430,20))*150,Y,seed+3,.11,.03)   # folds that fall from the nose
    k=np.clip((Y-505)/70,0,1);h=BODY*np.clip(1.25-v,.3,1)+edge(m,3,.8)+(10*f+2.6*f2)*(.5+.6*U*U)+6*ray*k*np.exp(-(U*1.6)**2)
    hem=np.abs(Y-np.interp(X,*curve(TOP,False).T)-7)<.6
    c=np.array(col,float)*np.ones(X.shape+(3,))
    if print_ is not None: c=c*(1-print_[...,None])+np.array([206,196,172.])*print_[...,None]
    c=ink(lit(h-1.2*G(hem*1.,.4),c,CLOTH,0,16,.06),m,1.1,.75);return p.add(c,m)
def jawprint():
    t=np.zeros_like(X)
    for sd in(-1,1):
        x=0
        for i,w in enumerate((15,14,14,15,14,12)):
            cx=C+sd*(x+w/2);x+=w+1.2;dy=-(x/90)**2*13
            for y,h in((597+dy,25-i*1.4),(626+dy*1.35,22-i*1.3)): t=np.maximum(t,area([(cx-w/2+1.2,y-h/2+3),(cx,y-h/2),(cx+w/2-1.2,y-h/2+3),(cx+w/2-2,y+h/2-2),(cx,y+h/2),(cx-w/2+2,y+h/2-2)]))
        t=np.maximum(t,area([(C+sd*3,537),(C+sd*13,552),(C+sd*15,566),(C+sd*7,569),(C+sd*2,560)]))
    return np.clip(G(t,.5),0,1)*np.clip(1.05+.28*noise(21,1.6),0,1)*.9
def wound():
    e=lambda l,m,r:[(330,l),(C-90,(l*.8+m*1.2)/2),(C,m),(C+90,(r*.8+m*1.2)/2),(694,r)];f=np.maximum(FACE,0);sh=AROUND
    return wraps([(e(650,664,640),e(724,722,716)),(e(596,626,600),e(684,694,650)),(e(566,572,532),e(622,652,622)),(e(520,530,540),e(600,600,560)),(e(480,472,481),e(536,552,556)),],(58,62,78),31,shape=sh,loose=1.25)
def hide():
    p=Piece();o=both([(C,474),(C-22,482),(C-52,506),(C-88,524),(C-106,556),(C-100,606),(C-82,650),(C-48,686)]+[(C,697)])
    for z in(-1,1):
        for a,b in(((92,532),(162,506)),((94,612),(152,590))):
            q=[(C+z*a[0],a[1]),(C+z*(a[0]+b[0])/2,(a[1]+b[1])/2+2),(C+z*b[0],b[1])];m=line(q,13)*AROUND;p.add(ink(lit(BODY+edge(m,2.5,.9),(78,50,33),HIDE,.12,12),m),m,.6)
            for k in(-4.6,4.6):stitches(p,[(x,y+k) for x,y in q],(176,130,80),5.4,3,1)
    m=area(o);seam=np.abs(X-C)<1;h=BODY*1.15+edge(m,6,1)+look(Y*1.0,X,14,.16,.1)*1.0
    seams=[[(C+z*20,486),(C+z*40,540),(C+z*44,600),(C+z*30,688)] for z in(-1,1)]
    for q in seams:h=h-2.2*G(line(q,1.6),.7)
    c=lit(h*.8,LEATHER,HIDE,.2,9,.05);p.add(ink(c,m,1.4,.8),m,.6,(1.5,3),3)
    for z,q in zip((-1,1),seams):
        for k in(-3.6,3.6):stitches(p,[(x+k,y) for x,y in q])
    stitches(p,both([(C,481),(C-21,489),(C-50,512),(C-83,530),(C-99,558),(C-93,604),(C-77,645),(C-46,679)]+[(C,690)]),(186,138,84))
    hs=[(C+x,604+y) for y in(-11,0,11) for x in((-18,-6,6,18) if y else (-24,-12,0,12,24))]
    m2=np.zeros_like(X)
    for x,y in hs:m2=np.maximum(m2,np.clip((3-np.hypot(X-x,Y-y))*S+.5,0,1))
    rim=np.clip(grow(m2,1.3)-m2,0,1);p.add(lit(edge(rim,.65,2),BRASS,1,.4,20,0,.4),rim,.4,(.4,.8),.6);p.add(np.zeros(X.shape+(3,))+[18,11,9],m2)
    p.a*=grow(FACE,1)
    return studs(p,[(C+z*a,b) for z in(-1,1) for a,b in((92,533),(93,611))],4.6)
def guard():
    p=Piece();col=(108,124,152)
    for z in(-1,1):
        q=[(C+z*110,528),(C+z*140,518),(C+z*163,508)];m=line(q,15)*AROUND;p.add(ink(lit(BODY+edge(m,2.5,.9),(78,50,33),HIDE,.12,12),m),m,.6)
        for k in(-5.4,5.4):stitches(p,[(x,y+k) for x,y in q],(176,130,80),5.4,3,1)
    plates=[both([(C,640),(C-56,628),(C-112,598),(C-118,618),(C-96,662),(C-54,697)]+[(C,711)]),both([(C,584),(C-56,576),(C-122,548),(C-128,580),(C-116,620),(C-60,648)]+[(C,660)]),both([(C,470),(C-19,486),(C-52,512),(C-100,520),(C-131,528),(C-128,560),(C-112,586),(C-58,600)]+[(C,608)])]
    for i,o in enumerate(plates):
        m=area(o)*AROUND;crease=-np.abs(X-C)*.28;h=BODY*1.05+crease+edge(m,4,1)+.07*noise(50+i,2.2)
        c=lit(h,col,STEEL*(1+.05*noise(60+i,.8,3)),.5,12,.05,.42)
        rust=np.clip(noise(70+i,7)-.9,0,1)[...,None]*.5;c=c*(1-rust)+np.array([94,66,48.])*(c.mean(-1,keepdims=True)/125)*rust
        p.add(ink(c,m,1.3,.85),m,.7,(1.2,3.4),3)
        d=deep(m);r=(m>.5)*(d<4.4)*(d>.4);g=np.sqrt(np.clip(4-(d-2.4)**2,0,None));p.add(ink(lit(g,BRASS,STEEL,.45,18,.04,.42),r,.6,.7),r*1.,.5,(.6,1.2),1)
    for z in(-1,1):
        for k in range(4):
            q=[(C+z*(24+k*17),566-k*3.2),(C+z*(30+k*17),584-k*4.4)];l=line(q,4.6);p.add(np.zeros(X.shape+(3,))+[14,13,18],l);r=np.clip(grow(l,1)-l,0,1)*(Y>q[0][1]);p.add(np.zeros(X.shape+(3,))+[178,190,208],r*.4)
    p.a*=grow(FACE,1.5)
    return studs(p,[(C+z*a,b) for z in(-1,1) for a,b in((117,540),(112,562),(110,606),(92,650),(50,686))],3)
def veil():
    p=Piece();m=area(both([(C,464),(344,464)]+[(side(y)-2,y) for y in(500,540,580)]+[(side(580)-1,620),(side(580)+2,680),(side(580)+5,738),(430,756)]+[(C,766)]))*BELOW
    f=look((X-C)*(1-.12*np.clip((Y-500)/250,0,1)),Y,81,.16,.018,.9);f2=look(X-C,Y,83,.42,.02);k=np.clip((Y-486)/90,0,1)
    h=BODY*.7+(8*f+2.2*f2)*(.25+k);c=lit(h,(122,72,128),(CLOTH-1)*.35+1,.12,6,.05)
    a=np.clip(.6+.16*(1-f)+.10*k,0,.9);p.add(ink(c,m,.9,.4),m*a)
    l,g=tube([(side(580)+6,736),(430,753),(C,763),(2*C-430,753),(2*C-side(580)-6,736)],4.4,1);p.add(ink(lit(g+.4*np.sin(X*1.9),BRASS,STEEL,.45,18,.04,.4),l,.6,.8),l)
    q=TOP[1:-1];q=[(348,484)]+[(x,y+1) for x,y in q]+[(675,484)];l,g=tube(q,6.4,1);p.add(ink(lit(g+.5*np.sin(X*1.9),BRASS,STEEL,.5,18,.04,.4),l,.7,.8),l*AROUND,.6,(.6,1.4),1.2)
    pts=curve(q,False);ds=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]
    for i,z in enumerate(np.linspace(14,ds[-1]-14,19)):
        x,y=np.interp(z,ds,pts[:,0]),np.interp(z,ds,pts[:,1])+9.5+(3 if i%2 else 0);d=np.hypot((X-x)*1.05,Y-y);o=np.clip((5.2-d)*S+.5,0,1)
        g=1.1*np.clip(5.2-d,0,1.2)+.8*np.exp(-((d-2.4)/.7)**2);p.add(ink(lit(g,(200,156,80),1+.06*noise(5,.8),.5,18,.04,.4),o,.6,.85),o,.55,(.7,1.4),1)
    return p
# scars are grey: the page colours them. 128 is the scar itself, lighter and darker are its edges
def scar(m,h,soft=.4,a=.92,k=74):
    m=G(m,soft);gy,gx=np.gradient(G(h,.35),1/S);v=128-np.clip(-(gx*.55+gy*.75)*k,-62,62)-10*np.clip(noise(90,1.5),-1,1)*(m>.3)
    p=Piece();p.c=np.repeat(v[...,None],3,2);p.a=np.clip(m,0,1)*a;return p
def cut(p,w,seed=1,gap=()):  # a healed cut: thin at the ends, a little ragged
    q=curve(p,False);t=np.linspace(0,1,len(q));r=np.random.RandomState(seed);j=N.gaussian_filter1d(r.randn(len(q)),1.6);w=w*np.clip(np.sin(np.pi*np.clip(t,.02,.98)),0,1)**.6*(1+j*.38)
    def f(g):
        for i in range(len(q)-1):
            if not any(a<t[i]<b for a,b in gap):
                for k in np.linspace(0,1,8)[:-1]:
                    (x,y),z=q[i]*(1-k)+q[i+1]*k,(w[i]*(1-k)+w[i+1]*k)/2*S;x=(x-X0)*S;y=(y-Y0)*S;g.ellipse([x-z,y-z,x+z,y+z],fill=255)
    d=paint(f);return d,-1.5*np.clip(deep(d),0,2)
def cuts(l,**k):
    z=[cut(*x) for x in l];return scar(np.maximum.reduce([m for m,_ in z]),np.minimum.reduce([h for _,h in z]),**k)
def cross():return cuts([([(392,508),(414,530),(436,556),(456,574)],7,3),([(452,512),(432,528),(414,552),(394,578)],6,4)])
def nose():return cuts([([(436,508),(466,500),(496,503),(524,512),(560,509),(592,520)],7.5,7),([(452,520),(466,516),(480,517)],3,8),([(552,521),(566,522),(578,528)],3,9)])
def lip():return cuts([([(540,552),(536,566),(541,580),(537,594)],6.5,5),([(533,626),(529,640),(533,654),(527,672)],6.5,6)])
def brow():return cuts([([(446,304),(470,318),(498,322),(524,334),(552,338)],8,12),([(476,308),(480,320),(478,334)],3.4,13),([(514,320),(516,332),(512,346)],3.4,14)])
def rake():return cuts([([(604,318),(566,372),(522,436),(478,500),(440,556)],8,21),([(634,350),(600,398),(556,470),(512,530),(474,574)],9,22),([(652,398),(628,440),(590,498),(556,546)],7,23)])
def nicks():return cuts([([(392,520),(400,530),(412,536)],4,31),([(420,590),(432,586),(446,588)],3.6,32),([(596,392),(604,400),(616,404)],4,33),([(560,664),(568,656),(580,654)],3.8,34),([(606,556),(610,570),(606,582)],4,35),([(470,346),(484,350),(494,346)],3.4,36),([(498,486),(508,490),(520,488)],3.2,37)])
def bolt():
    r=np.random.RandomState(5);L=[]
    def grow_(x,y,a,l,w,n):
        p=[(x,y)]
        for i in range(max(3,int(l/11))):
            a+=r.uniform(-.42,.42);x+=np.cos(a)*11;y+=np.sin(a)*11;p.append((x,y))
            if n and r.rand()<.62: grow_(x,y,a+r.choice([-1,1])*r.uniform(.5,1),l*.5,w*.62,n-1)
        L.append((p,w,int(r.randint(999))))
    grow_(650,452,2.25,190,5.4,2);grow_(650,452,2.9,96,4.2,1);z=[cut([q for q in p if q[0]<661],w,s) for p,w,s in L if len(p)>3];return scar(np.maximum.reduce([m for m,_ in z]),np.minimum.reduce([h for _,h in z])*.8,.3,.86)
def burn():
    b=area([(660,408),(630,418),(612,444),(616,476),(596,500),(588,532),(600,560),(594,592),(612,622),(636,628),(660,600),(676,520)])
    n=noise(41,6)+.5*noise(42,2.4);m=np.clip((G(b,6)+.10*n-.46)*7,0,1)*FACE;cell=np.abs(noise(43,6,4))**.7;web=np.abs(noise(46,3,2.2))**.6
    p=scar(m,(cell*2+web*.8)*m,.9,1);p.a*=np.clip(.42+.2*cell+.16*web+.06*noise(45,3),.15,.8);return p

# a dragonborn's, on the cheek and throat of each head
def claw(l):  # open grooves with a pale rim, to show on scales
    g=np.maximum.reduce([cut(*x)[0] for x in l]);d=deep(g);p=scar(grow(g,1.6),-1.7*np.clip(d,0,3)+.9*(grow(g,1.6)-g),.4,.96,95);p.c-=(34*np.clip(d-1,0,1.6))[...,None];p.c+=(46*G(grow(g,1.8)-g,.4))[...,None];return p
def dcross(y):return lambda:claw([([(456,446+y),(482,470+y),(508,500+y),(528,532+y)],9,61),([(530,452+y),(506,476+y),(482,506+y),(464,532+y)],8,62)])
def dtorn(x,y):return lambda:claw([([(462+x,668+y),(500+x,690+y),(540+x,720+y),(572+x,756+y)],11,63),([(450+x,700+y),(490+x,722+y),(530+x,752+y),(560+x,786+y)],12,64),([(446+x,736+y),(480+x,754+y),(514+x,780+y)],10,65)])
def dnicks(y):return lambda:claw([([(596,350+y),(612,366+y),(634,374+y)],8,66),([(556,466+y),(572,480+y),(594,484+y)],8,67),([(462,434+y),(472,450+y),(470,470+y)],8,68),([(652,424+y),(666,440+y),(668,460+y)],7,69),([(496,524+y),(514,534+y),(534,530+y)],8,70)])
NEW={'eyewear':(5,[('Goggles',goggles),('Blindfold',blindfold),('Domino mask',domino)]),
 'cover':(0,[('Bandana',lambda:bandana((126,40,42),51)),('Skull bandana',lambda:bandana((44,42,58),57,jawprint())),('Wrapped cloth',wound),('Leather mask',hide),('Steel guard',guard),('Sheer veil',veil)]),
 'scar':(3,[('Nose slash',nose),('Cross',cross),('Lip scar',lip),('Forehead gash',brow),('Raked face',rake),('Nicks',nicks),('Lightning',bolt),('Burn',burn)])}
def make(x):
    n,f=x;a=f().done();ys,xs=np.nonzero(a[...,3]>4);y,x_=ys.min(),xs.min();a=a[y:ys.max()+1,x_:xs.max()+1]
    Image.fromarray(a).save(f'{D}/{n}.webp',quality=92,method=6,exact=False);return n,[int(x_+X0),int(y+Y0),a.shape[1],a.shape[0]]
JOBS=[(f'{g}{old+i+1}',h) for g,(old,l) in NEW.items() for i,(_,h) in enumerate(l)]
for d,(x,y) in enumerate(((0,0),(14,34)),1): JOBS+=[(f'dragon{d}_dscar{4+i}',h) for i,h in enumerate((dcross(y),dtorn(x,y),dnicks(y)))]
def job(i):return make(JOBS[i])
if __name__=='__main__':
    from multiprocessing import get_context
    f=f'{D}/parts.js';t=open(f).read()
    def part(k):i=t.index(k)+len(k);v,e=json.JSONDecoder().raw_decode(t[i:]);return i,i+e,v
    with get_context('fork').Pool(4) as p: made=dict(p.map(job,range(len(JOBS)),1))
    i,e,P=part('const PARTS=')
    for g,(old,l) in NEW.items():P[g]=P.get(g,[])[:old]+[n for n,_ in l]
    P['dscar']=P['dscar'][:3]+['Crossed cuts','Torn throat','Old nicks']
    t=t[:i]+json.dumps(P,separators=(',',':'),ensure_ascii=False)+t[e:]
    i,e,B=part('BOX=');B.update(made);t=t[:i]+json.dumps(B,separators=(',',':'))+t[e:]
    open(f,'w').write(t);print(made)
