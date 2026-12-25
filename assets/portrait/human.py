import re
"""Splits the painted busts (Canva design "Two Pictures", pages 2 to 8, one 1280 px tile each) into the portrait maker's layers.
python3 human.py <tiles dir> <out dir>. Every bust is an edit of the same picture, so each part is simply what changed.
Shading is stored as grey where 128 means "the plain colour"; portrait.js lays it over any colour with hard-light."""
import sys,os,json,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor as Pool
SRC,OUT=(sys.argv+['hum/c','hum/out'])[1:3] if len(sys.argv)>2 else('hum/c','hum/out')
f=np.float32;CX=641;K=1024/1200;X0=41;Y0=60
yy,xx=np.mgrid[0:1280,0:1280].astype(f)
DY=dict(f1=3.5,f3=3,f4=5,f5=6,f6=3,f7=1,f8=4,f2=62,e_round=1,e_narrow=1,e_old=2,k3_clan=2,be_braid=2,c_shirt=3,c_noble=2)
# two busts came back a little smaller or higher: put their faces back on ours
FIT=dict(a_leather=(.96,524,281),a_plate=(.90,532,407))
def load(n):
    im=cv2.imread(f'{SRC}/{n}.png').astype(f)
    if n in FIT: s,u,v=FIT[n];M=f([[1/s,0,520-u/s],[0,1/s,560-v/s]])
    elif n in DY: M=f([[1,0,0],[0,1,DY[n]]])
    else: return im
    return cv2.warpAffine(im,M,(1280,1280),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(253,253,253)).clip(0,255)
lum=lambda im:im@f([.114,.587,.299])
blur=lambda a,s:cv2.GaussianBlur(a.astype(f),(0,0),s)
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
close=lambda m,n:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,EL(n))
def big(m,k):
    n,L,S,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));return np.isin(L,[i for i in range(1,n) if S[i,4]>=k])
def holes(m,k=1e9):
    """fill what a mask surrounds"""
    n,L,S,_=cv2.connectedComponentsWithStats((~m.astype(bool)).astype(np.uint8),connectivity=4);e=set(L[0])|set(L[:,0])|set(L[:,-1]);return m.astype(bool)|np.isin(L,[i for i in range(1,n) if i not in e and S[i,4]<k])
def poly(p,s=0):
    m=np.zeros((1280,1280),np.uint8);cv2.fillPoly(m,[np.int32(np.round(np.array(p)*16))],255,cv2.LINE_AA,4);m=m.astype(f)/255;return blur(m,s) if s else m
def clean(g,t=1.,A=70):
    """skin without the engraver's specks and crackle; lines stay"""
    q=g.astype(np.uint8);c=cv2.morphologyEx(q,cv2.MORPH_CLOSE,EL(5)).astype(f);d=(c-g>9).astype(np.uint8);n,L,S,_=cv2.connectedComponentsWithStats(d);sp=np.isin(L,[i for i in range(1,n) if S[i,4]<A])
    g=np.where(cv2.dilate(sp.astype(np.uint8),EL(3))>0,c-3,g);b=blur(g,2.6);e=np.abs(b-blur(g,7));k=np.clip(1-(np.abs(g-b)-16)/14,0,1)*np.clip(1-(e-9)/9,0,1)*t;return g*(1-k)+b*k
def rim(im,cx=CX,cy=690):
    """the inked outline of the head, by the cheapest path round it"""
    A=720;R=np.arange(130,420);th=np.arange(A)*2*np.pi/A;g=cv2.remap(blur(lum(im),1.2),f(cx+np.outer(np.cos(th),R)),f(cy+np.outer(np.sin(th),R)),cv2.INTER_LINEAR)
    # going outward: the last dark line
    c=g.copy();C=c.copy();B=np.zeros(C.shape,int)
    c=np.vstack([c,c[:60]]);C=c.copy();B=np.zeros(C.shape,int)
    for i in range(1,len(c)):
        o=np.stack([np.roll(C[i-1],d)+abs(d)*9+(1e6*(np.arange(len(R))<d) if d>0 else 1e6*(np.arange(len(R))>=len(R)+d) if d<0 else 0) for d in(-2,-1,0,1,2)]);B[i]=o.argmin(0);C[i]=c[i]+o.min(0)
    j=C[-1].argmin();p=[j]
    for i in range(len(c)-1,0,-1): j=j-(B[i,j]-2);p.append(j)
    r=R[np.array(p[::-1])];r=np.r_[r[720:],r[60:720]].astype(f);r=np.convolve(np.r_[r[-4:],r,r[:4]],np.ones(5)/5,'same')[4:-4]
    return np.c_[cx+np.cos(th)*(r+2),cy+np.sin(th)*(r+2)]
box={}
def save(n,g,a,q=92):
    """g: grey, or a BGR picture; a: 0..1. Cropped to what's there, on the maker's 1024 page"""
    M=f([[K,0,-X0*K],[0,K,-Y0*K]]);a=np.clip(a,0,1).astype(f);g=g if g.ndim==3 else np.dstack([g]*3)
    w=lambda i:cv2.warpAffine(i,M,(1024,1024),flags=cv2.INTER_AREA)
    p=w(g.astype(f)*a[...,None]);al=w(a);o=np.dstack([p/np.maximum(al,1e-3)[...,None],al*255]).clip(0,255).astype(np.uint8);o[al<.012]=0
    ys,xs=np.where(o[...,3]>2);x,y,r,b=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    from PIL import Image;Image.fromarray(o[y:b,x:r][...,[2,1,0,3]]).save(f'{OUT}/{n}.webp',quality=q,alpha_quality=90,method=5);return n,[int(v) for v in(x,y,r-x,b-y)]
MATTE=.24 # how much of the painted shine skin keeps
def tone(g,ref,hi=.72): return np.where(g<ref,127.5*g/ref,127.5+127.5*np.clip((g-ref)/(255-ref),0,1)*hi)
def hue(im):
    mx=im.max(-1);mn=im.min(-1);return (mx-mn)/np.maximum(mx,1)
def dyed(im,lo=.10,hi=.42,k=7,least=60):
    """how much of each pixel is a coloured part, with the ink lines inside it"""
    s=hue(blur(im,.6));a=np.clip((s-lo)/(hi-lo),0,1);core=big(close(a>.5,k),least);near=cv2.dilate(core.astype(np.uint8),EL(5))>0;g=lum(im);a=np.maximum(a,blur(core&(g<110),.7));return a*blur(near,1)
def paint(im,*_): return im.astype(f)
def smooth(g,*_): return g.astype(f)
def even(g,a):
    """colour the thin edges like the strand next to them, not like the paper"""
    w=(a>.85).astype(f);n=blur(g*w,3)/np.maximum(blur(w,3),1e-3);k=np.clip((a-.75)/.25,0,1);k=np.where(blur(w,3)<.02,1,k);return g*k+n*(1-k)
G=lambda n:clean(lum(load(n)))
def clone(src,dst,m):
    """src put into dst where m, its tone matched at the edges"""
    q=np.uint8(m>.5);q[:2]=q[-2:]=0;ys,xs=np.where(q);c=((xs.min()+xs.max()+1)//2,(ys.min()+ys.max()+1)//2);s3=lambda a:np.dstack([a.clip(0,255).astype(np.uint8)]*3)
    return cv2.seamlessClone(s3(src),s3(dst),q*255,c,cv2.NORMAL_CLONE)[...,0].astype(f)
flip=lambda p:[(2*CX-x,y) for x,y in p][::-1]
EYE=[(CX+34,612),(CX+40,562),(CX+100,548),(CX+178,556),(CX+184,610),(CX+165,660),(CX+90,668),(CX+44,650)]
NOSE=[(CX-28,566),(CX+28,566),(CX+32,640),(CX+58,668),(CX+88,700),(CX+84,728),(CX+50,734),(CX-50,734),(CX-84,728),(CX-88,700),(CX-58,668),(CX-32,640)]
MOUTH=[(CX-60,748),(CX+60,748),(CX+122,742),(CX+128,775),(CX+104,812),(CX+62,852),(CX+36,862),(CX-36,862),(CX-62,852),(CX-104,812),(CX-128,775),(CX-122,742)]
soft=lambda p,e=11,s=6:blur(cv2.erode((poly(p)>.5).astype(np.uint8),EL(e)),s)
REF=172. # plain skin
def shell():
    nb=load('noears');P=rim(nb);h=poly(P);g=G('noears');b=G('base');bl=G('blank')
    d=cv2.distanceTransform((h>.5).astype(np.uint8),cv2.DIST_L2,5);k=blur(np.clip((d-16)/14,0,1),2);g=g*(1-k)+b*k
    m=np.maximum.reduce([poly(NOSE),poly(MOUTH),poly(EYE),poly(flip(EYE)),poly([(CX+22,600),(CX+26,540),(CX+80,520),(CX+165,528),(CX+175,600)]),poly(flip([(CX+22,600),(CX+26,540),(CX+80,520),(CX+165,528),(CX+175,600)]))]);m=cv2.dilate((m>.5).astype(np.uint8),EL(7))
    g0=clone(bl,g,m*(d>8));k=np.clip((d-14)/14,0,1);o=cv2.warpAffine(g0,f([[-1,0,2*CX],[0,1,0]]),(1280,1280));g0=smooth(g0*(1-k)+(g0+o)/2*k,40,.22)
    return P,h,g0,g
def nobrow(n):
    im=load(n);g=clean(lum(im));m=big((hue(im)>.3)&(im[...,2]>im[...,1]*1.25)&(yy<620)&(yy>450)&(im[...,1]<150),200)
    if not m.any(): return g
    return cv2.inpaint(g.clip(0,255).astype(np.uint8),cv2.dilate(m.astype(np.uint8),EL(9)),7,cv2.INPAINT_TELEA).astype(f)
# Every eye is the same painted one, its lids bent into the shapes listed in portraitFace.js; the pupil never moves
def shapes():
    t=open(os.environ.get('FACE',os.path.dirname(os.path.abspath(__file__))+'/../../portraitFace.js')).read();t=t[t.index('LIDS = [')+7:];t=t[:t.index('\n  ];')]+']'
    return json.loads(re.sub(r',(\s*\])',r'\1',t))
def lid(a,m,b):
    """the same curve portraitFace.js draws, as heights across the eye"""
    q=np.linspace(0,1,60)[:,None];L=lambda u,v,k:u+(v-u)*k;bz=lambda *P:(1-q)**3*P[0]+3*(1-q)**2*q*P[1]+3*(1-q)*q*q*P[2]+q**3*P[3];a,m,b=map(np.float64,(a,m,b))
    P=np.r_[bz(a,np.r_[L(a[0],m[0],.3),L(a[1],m[1],.72)],m-[9,0],m),bz(m,m+[11,0],np.r_[L(b[0],m[0],.32),L(b[1],m[1],.66)],b)];return lambda x:np.interp(x,P[:,0],P[:,1])
def eye(i,h0):
    _,a,b,up,lo,R,fold,_=shapes()[i-1];g=nobrow('base');sx,sy=729.5,597.5 # the painted eye
    X,Y=np.meshgrid(np.arange(-75,76.)*K,np.arange(-62,72.)*K) # page units round the pupil
    T,B=lid(a,up,b)(X),lid(a,lo,b)(X);S=([-32,7.5],[31,1.5],[-1.5,-11],[1,10.5]);u=np.interp(X,[-64,a[0],0,b[0],64],[-64,S[0][0],0,S[1][0],64]);Ts,Bs=lid(S[0],S[2],S[1])(u),lid(S[0],S[3],S[1])(u)
    o=np.maximum(B-T,.01);v=Ts+(Y-T)/o*(Bs-Ts)
    ab=T-Y;F=max(fold,.1);f0=7.6;v=np.where(ab>0,np.where(ab<F,Ts-ab*f0/F,Ts-f0-(ab-F)*1.0),v)
    if fold<1: v=np.where(ab>0,np.where(ab<2.2,Ts-ab,Ts-12-ab),v)
    be=Y-B;v=np.where(be>0,Bs+be,v);far=np.clip((np.abs(v-Y)-0)*0+np.clip((np.maximum(ab,be)-18)/22,0,1),0,1);v=v*(1-far)+Y*far;side=np.clip(np.maximum(a[0]-X,X-b[0])/9,0,1);v=v*(1-side)+(Y+(Ts-T)*(1-far))*side
    pick=lambda im:cv2.remap(im.astype(f),(sx+u/K).astype(f),(sy+v/K).astype(f),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    skin=pick(g);op=np.clip(np.minimum(Y-T,B-Y)/K*.9+.1,0,1)*(X>a[0])*(X<b[0])
    # less of the painted shadow round it, so nothing looks like makeup; the lines stay
    base=np.median(skin[-30:]);out_=(1-blur(op,2.5)).clip(0,1);skin=skin+(base-blur(skin,8))*.72*out_
    if i!=6: calm=np.clip((be/K-2)/3,0,1)*out_;skin=skin*(1-calm)+blur(skin,9)*calm # only tired eyes keep the crease under them
    out=np.zeros((1280,1280),f)+0;ma=out.copy();wh=out.copy()+225;wa=out.copy();cx,cy=CX+74/K,459/K+Y0
    fx,fy=np.arange(1280.)[None],np.arange(1280.)[:,None]
    put=lambda im,fill:cv2.warpAffine(im.astype(f),f([[1,0,cx-75],[0,1,cy-62]]),(1280,1280),flags=cv2.INTER_CUBIC,borderValue=fill)
    e=np.clip(1.25-np.maximum(np.hypot((X-2)/50,(Y+2)/np.where(Y<0,27,31)),0),0,.25)*4;A=put(np.clip(e,0,1),0);G=put(skin,0);W=put(op,0)
    r=np.hypot(X,Y);w=pick(g);w=np.where(r<17,np.interp(r,[0,17],[225,225]),w);w=np.clip(w,60,214);w=np.where(r<19,204,w);w=blur(w,1.6);WG=put(w,204)
    flip=lambda z:cv2.warpAffine(z,f([[-1,0,2*CX],[0,1,0]]),(1280,1280))
    A,G,W,WG=[np.where(xx>=CX,z,flip(z)) for z in(A,G,W,WG)];ref=np.median(h0[640:680,int(CX+50):int(CX+110)]);G=G*(ref/base)
    return G*A+h0*(1-A),A,WG,W
def mouth(n,h0):
    im=load(n);dx,dy=MOVE.get(n,(0,0));z=.84 if n=='f6' else 1;im=cv2.warpAffine(im,f([[z,0,dx+(1-z)*CX],[0,z,dy+(1-z)*771]]),(1280,1280),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);g=clean(lum(im));m=poly(MOUTH);t=hue(im);red=(im[...,2]>im[...,1]*1.28)&(t>.22)&(yy>725)&(yy<880)&(np.abs(xx-CX)<140)
    if n=='base': red=poly([(577,774),(602,765),(624,756),(641,760),(658,756),(680,765),(705,774),(684,790),(662,801),(641,804),(620,801),(598,790)],1)>.5
    lip=big(cv2.morphologyEx(close(red,3),cv2.MORPH_OPEN,EL(5)),300)&(yy<866)
    hull=np.zeros((1280,1280),np.uint8)
    if lip.any(): p,_=cv2.findContours(lip.astype(np.uint8),0,2);p=np.vstack(p);inside=holes(close(lip,5),9000);hull=inside.astype(np.uint8)
    ivory=(im[...,2]>im[...,0]+12)&(lum(im)>120)&(t<.35)&(yy>650)&(yy<880)&(np.abs(xx-CX)<130)&~lip if n in TEETH else np.zeros_like(lip)
    ivory=big(cv2.morphologyEx(ivory.astype(np.uint8),cv2.MORPH_OPEN,EL(3)),40);ivory=holes(close(ivory,9),4000) if n=='m_tusk' else holes(ivory,120);keep=ivory|((hull>0)&~lip&(~red)) if n in TEETH else ivory
    if n=='m_shark': # no drips
        lip=cv2.morphologyEx(lip.astype(np.uint8),cv2.MORPH_OPEN,EL(13)).astype(bool)|(lip&(yy<815));core=big(cv2.morphologyEx((lip|(hull>0)).astype(np.uint8),cv2.MORPH_OPEN,EL(31)),2000);lip&=core;keep&=core;ivory&=core
    lipa=blur(lip&~keep,.9);ka=np.clip(blur(keep,1)*1.5-.3,0,1)
    # around the lips only what is darker than the skin beside it stays: the corners and the line under the lip
    core=lip|keep|ivory|(hull>0);out=(~cv2.dilate(core.astype(np.uint8),EL(5)).astype(bool)).astype(f);bg=blur(g*out,13)/np.maximum(blur(out,13),.02);d=np.minimum(g-bg+5,0)
    ys,xs=np.where(core);bot=np.percentile(ys,99.5);mid=(xs.min()+xs.max())/2;half=(xs.max()-xs.min())/2;under=np.exp(-((xx-mid)/(half*.5))**2-((yy-bot-15)/9)**2)
    q=h0+d*1.05-30*under;far=cv2.distanceTransform((~core).astype(np.uint8),cv2.DIST_L2,5);a=np.maximum(np.clip((6-far)/4,0,1),np.clip(under*4,0,1))*np.clip((864-yy)/8,0,1);im=paint(im,2)
    return q,a,lipa,ka,im,lum(im)
MOVE=dict(f1=(-1,6),f2=(-1,0),f3=(0,7),f4=(-6,-4),f5=(-2,10),f6=(0,6),f7=(0,-5),f8=(0,-4),m_smile=(-2,6),m_fox=(-1,4),m_one=(-3,2),m_upper=(0,-2),m_lower=(0,-3),m_half=(0,-3),m_tusk=(2,8),m_demon=(0,-3)) # every mouth on the same line
TEETH='m_upper m_lower m_one m_vampire m_shark m_tusk m_smile m_half m_demon m_fox f8'.split()

paper=lambda im:big(im.min(-1)>238,400)
def solid(im):
    """everything painted, up to a soft edge"""
    p=paper(im);d=cv2.distanceTransform((~p).astype(np.uint8),cv2.DIST_L2,5);return np.where(d>3,1,np.clip((252-lum(im))/110,0,1))*(~p)
def ear(n,h):
    im=load(n);d=cv2.distanceTransform((h>.5).astype(np.uint8),cv2.DIST_L2,5);a=solid(im)*np.clip((24-d)/4,0,1)*(np.abs(xx-CX)>120)*(yy>380)*np.clip((742-yy)/14,0,1)
    return a
def body(n,h):
    im=load(n);g=clean(clean(lum(im),1,260),1,260);a=solid(im);nh=load('nohead');ng=clean(clean(lum(nh),1,260),1,260);na=solid(nh)
    edge=lambda q:(lambda r:(r[r<CX][np.where(np.diff(r[r<CX])>1)[0][-1]+1] if (np.diff(r[r<CX])>1).any() else r[0], r[r>CX][np.where(np.diff(r[r>CX])>1)[0][0]] if (np.diff(r[r>CX])>1).any() else r[-1]))(np.where(q[838]>.5)[0])
    (l,r),(L,R)=((472,805) if n=='b_broad' else edge(a)),edge(na);yt=762 if n=='b_broad' else 800;mx=f(L+(xx-l)*(R-L)/(r-l));ng=cv2.remap(ng,mx,yy,cv2.INTER_LINEAR);na=cv2.remap(na.astype(f),mx,yy,cv2.INTER_LINEAR)
    # under the head: the plain neck, joined to this body below the jaw
    hd=cv2.dilate((h>.5).astype(np.uint8),EL(17));k=blur(np.maximum(hd,(yy<yt)),4);k=np.where(yy<yt,1,k)
    w=blur((a>.9)&(k<.2)&(yy<960)&(np.abs(xx-CX)<190),30);t=blur(np.where((a>.9)&(k<.2)&(yy<960)&(np.abs(xx-CX)<190),g-ng,0),30)/np.maximum(w,.02);ng=ng+t*np.clip(w*8,0,1)
    return g*(1-k)+ng*k,(a*(1-k)+na*k)*np.clip((yy-690)/20,0,1)
def stout(h,soft):
    """dwarves: a neck as wide as the jaw and high shoulders, muscular or soft"""
    g,a=body('b_sloped' if soft else 'b_broad',h);e=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));up=74 if soft else 60
    w=(1.13+.03*e((yy-900)/200)) if soft else (.98+.22*e((yy-735)/75)-.08*e((yy-860)/330))
    mx=CX+(xx-CX)/w;my=np.where(yy>790,1280-(1280-yy)*(490-up)/490,yy+up*np.clip((yy-700)/90,0,1)).astype(f)
    if soft: # the muscles are smoothed away, the outline stays
        k=np.clip(cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)/16-.4,0,1);m=blur(a,16);k*=.6;g=g*(1-k)+(blur(g*a,16)/np.maximum(m,.01)*.6+REF*.95*.4)*k
    q=lambda z:cv2.remap(z.astype(f),mx.astype(f),my,cv2.INTER_CUBIC);return q(g),q(a).clip(0,1)
def short(h,n):
    """gnomes: the Rounded or Sloped body on a neck as short and wide as a dwarf's; the shoulders keep their width"""
    g,a=frame(n,h);e=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));up=62;w=1+(.16 if n=='b_sloped' else .1)*(1-e((yy-800)/130));mx=(CX+(xx-CX)/w).astype(f)
    my=np.where(yy>790,1280-(1280-yy)*(490-up)/490,yy+up*np.clip((yy-700)/90,0,1)).astype(f);q=lambda z:cv2.remap(z.astype(f),mx,my,cv2.INTER_CUBIC);return q(g),q(a).clip(0,1)
def side(a,z,soft=0,far=636,start=745):
    """the outline of one side of a body, from under the jaw to where it leaves the picture: points [out from the middle, down]"""
    P=[]
    for y in range(start,1280,2):
        q=np.where(a[y]>.5)[0];P.append((abs((q[0] if z<0 else q[-1])-CX),y))
        if P[-1][0]>=far: break
    P=np.array(P,float);d=np.r_[0,np.hypot(*np.diff(P,axis=0).T)].cumsum();t=np.arange(0,d[-1],2.);P=np.c_[np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])]
    if soft: q=np.exp(-(np.arange(-90,91)/soft)**2/2);n=90;E=np.r_[2*P[0]-P[n:0:-1],P,2*P[-1]-P[-2:-n-2:-1]];P=np.c_[[np.convolve(E[:,i],q/q.sum(),'valid') for i in(0,1)]].T
    d=np.gradient(P,axis=0);d=np.c_[[np.convolve(np.pad(d[:,i],12,'edge'),np.ones(25)/25,'valid') for i in(0,1)]].T;w=np.degrees(np.arctan2(d[:,0],d[:,1])) # 0: straight down, 90: straight out
    j=int(np.argmax(w>42));c=j+30+int(np.argmax(w[j+30:]<42)) if (w[j+30:]<42).any() else len(P)-1;return P,j,c # where the neck meets the shoulder, and the shoulder the arm
def pairs(A,B,corner=0):
    """points on outline B and the same places on outline A, measured along the shoulder"""
    (P,j,c),(Q,m,e)=A,B;k=(c-j)/(e-m) if corner else min(1,(len(P)-1-j)/(len(Q)-1-m));at=lambda t:np.c_[[np.interp(t,np.arange(len(P)),P[:,i]) for i in(0,1)]].T
    i=np.unique(np.linspace(0,len(Q)-1,26).astype(int));t=np.where(i<m,j+(i-m),j+(i-m)*k)
    u=t.clip(0,len(P)-1);out=at(u);out[:,1]+=2*np.minimum(t,0);return Q[i],out
def bent(im,L,power=3):
    """a picture moved with its outline. L: pairs for the left and the right side"""
    y,x=np.mgrid[0:1281:32,0:1281:32].astype(float);D=np.zeros((2,)+x.shape);W=np.zeros_like(x)
    for z,(to,fro) in zip((-1,1),L):
        for q,p in zip(to,fro): w=1/(np.hypot(x-CX-z*q[0],y-q[1])**2+300)**(power/2);D+=w*np.array([z*(p[0]-q[0]),p[1]-q[1]])[:,None,None];W+=w
    D/=W;u=[cv2.remap(d.astype(f),xx/32,yy/32,cv2.INTER_CUBIC) for d in D];sx,sy=xx+u[0],yy+u[1];sy=np.where(u[1]>0,yy+u[1]*(1-np.clip((yy-1050)/229,0,1)**2),sy).astype(f);return [cv2.remap(i.astype(f),sx.astype(f),sy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for i in im]
# softer bodies: the painting they come from, how wide the neck and the shoulders become, how much the shoulders drop, how much of the muscle is smoothed away
GENTLE=dict(b_slender=('low',.9,.95,-34,.55),b_petite=('low',.87,.87,-46,.7),b_gentle=('b_sloped',.9,.95,8,.6),b_stoutslim=('b_soft',.88,.88,6,.6),b_shortslim=('b_short',.84,.88,4,.7))
def gentle(n,h):
    s,nw,sw,drop,soft=GENTLE[n];g,a=body('b_sloped',h) if s=='low' else frame(s,h);e=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1))
    k=soft*np.clip(cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)/16-.4,0,1);m=blur(a,14);g=g*(1-k)+(blur(g*a,14)/np.maximum(m,.01)*.65+REF*.95*.35)*k
    w=nw+(sw-nw)*e((yy-830)/220);mx=(CX+(xx-CX)/w).astype(f);my=(yy-drop*e((yy-800)/160)*(1-e((yy-1000)/280))).astype(f);q=lambda z:cv2.remap(z.astype(f),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return q(g),q(a).clip(0,1)
def frame(n,h):
    if n in GENTLE: return gentle(n,h)
    if n in('b_stout','b_soft'): return stout(h,n=='b_soft')
    if n in SHORT: return short(h,SHORT[n])
    g,a=body(n,h)
    if n=='b_sloped': # shoulders as high as the angular ones, with the corners rounded off
        t=body('b_angular',h)[1];g,a=bent((g,a),[pairs(side(a,z),side(t,z,24),1) for z in(-1,1)])
    if n in('b_sloped','b_angular'): # a slimmer neck; the shoulders keep their width
        e=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));mx=(CX+(xx-CX)/(1-.075*(1-e((yy-890)/190)))).astype(f);g,a=[cv2.remap(z.astype(f),mx,yy,cv2.INTER_CUBIC) for z in(g,a)];a=a.clip(0,1)
    return g,a
def cuts(h):
    """how clothes, painted on the Rounded body, are cut to the others: for each side of each neck [out, down, and the same place on Rounded]"""
    O={};A=[side(frame('base',h)[1],z,8,598) for z in(-1,1)]
    for i,n in enumerate(NECK):
        if n=='base': continue
        a=frame(n,h)[1];O[i+1]=[[[round(float(v),1) for v in(q[0]*K,(q[1]-Y0)*K,p[0]*K,(p[1]-Y0)*K)] for q,p in zip(*pairs(A[j],side(a,z,8,598)))] for j,z in enumerate((-1,1))]
    return O
def pointed(h):
    """human ears with the top drawn up to a point"""
    g=G('base');a=ear('base',h);G2,A2=g.copy(),a.copy();out=1-blur(cv2.erode((h>.5).astype(np.uint8),EL(3)),1)
    for z in(-1,1):
        ax=CX+z*(213+.06*np.clip(612-yy,0,80));t=np.clip((612-yy)/66,0,1);sy=np.where(yy<612,612-(612-yy)*.62,yy).astype(f);pin=np.clip(1-t**2*.93,.07,1);sx=(CX+z*213+(xx-ax)/pin).astype(f);m=((xx-CX)*z>120)&(yy<612)&(yy>535)
        wa=cv2.remap((a*out).astype(f),sx,sy,cv2.INTER_LINEAR);wg=cv2.remap(g.astype(f),sx,sy,cv2.INTER_LINEAR);keep=a*(1-out);A2=np.where(m,np.maximum(wa,keep),A2);G2=np.where(m&(wa>keep*.5),wg,G2)
    return G2,A2
def fit(h):
    """where every necklace ends on every neck: [height, left, right] on the page"""
    O={};N='f1 f2 f3 f5 f4 f6'.split()
    row=lambda a,y:(lambda q:(CX-q[0],q[-1]-CX))(np.where(a[int(y)]>.5)[0])
    S=[frame(n,h)[1] for n in NECK];A=[]
    for a in S: A.append(next((y for y in range(745,990) if sum(row(a,y+10))-sum(row(a,y-10))>14),930))
    for i,n in enumerate(N):
        m=necklace(n)[1];y=int(np.where((m>.5).sum(1)>2)[0][0])+4;l,r=row(m,y);t=[]
        for a,b in zip(S,A): q=min(b,A[1]+15)+(y-A[1])*(.4 if b<850 else 1);t.append([round((q-Y0)*K,1)]+[round(float(v*K),1) for v in row(a,q)])
        O[i+1]=[round((y-Y0)*K,1),round(float(l*K),1),round(float(r*K),1),t]
    return O
FANG=(lambda im:poly([(560+x/3,850+(250+y/3)*.93) for x,y in((188,180),(190,250),(200,310),(222,370),(255,430),(300,485),(345,520),(370,522),(345,480),(325,440),(312,380),(305,310),(312,250),(313,180))],.6))
def necklace(n): return thing(n,(yy>830)&~((np.abs(xx-CX)>128)&(yy<905)&(n=='f2')),more=FANG if n=='f1' else None,gap=900 if n=='f3' else 60,sq=dict(f1=.93,f2=.84,f5=.92).get(n,0))
def gold(im,a):
    """metal beads in the hair keep their own colour"""
    t=(im[...,1]>im[...,2]*.62)&(im[...,1]<im[...,2]*.9)&(hue(im)>.35)&(a>.5);m=big(cv2.morphologyEx(close(t,5),cv2.MORPH_OPEN,EL(5)),90);return blur(m,1)
def hair(n,cut=1,lo=.10,hi=.42):
    im=load(n)
    if n=='t_mohawk': im=cv2.remap(im,(CX+(xx-CX)/np.interp(yy,(100,300),(.92,.78))).astype(f),(yy-12).astype(f),cv2.INTER_CUBIC,borderValue=(253,253,253)).clip(0,255) # narrow enough to stand on the skull
    if n=='t_bun': im=cv2.remap(im,xx,np.where(yy<330,330-(330-yy)/.84,yy).astype(f),cv2.INTER_CUBIC,borderValue=(253,253,253)).clip(0,255) # a tall bun, made to fit
    a=dyed(im,lo,hi)*cut;im=im
    if n=='t_mohawk': _,L,S,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8));a*=blur(cv2.dilate((L==1+S[1:,4].argmax()).astype(np.uint8),EL(5)),1) # no loose specks
    g=even(lum(im),a);return tone(g,np.median(g[a>.9]) if (a>.9).any() else np.median(g[a>.5]),.8),a,im,gold(im,a)
# styles whose front edge grows out of the forehead. The others fall over it
GROWN='t_middle t_slick t_bun t_afro t_corn k_locs t_buzz k_straight k_wavy k_curls k_braid k_pony n_crown n_space x_crew x_faux x_undercut x_smallafro x_manbun x_topknot x_puff x_puffs x_curlybob x_asym x_lob x_flow x_swept x_sleek x_crowndown x_halfbun x_halfspace x_lowbun x_highpony x_curlpony x_pigtails x_braids x_dutch'.split()
def hairline(n,g,a,h):
    """the front edge thins out into single hairs, so the skin shows between them"""
    F=cv2.morphologyEx(((a<.5)&(h>.5)).astype(np.uint8),cv2.MORPH_OPEN,EL(41));_,L=cv2.connectedComponents(F);l=L[545,int(CX)]
    if not l: return g,a
    F=holes(L==l).astype(np.uint8);d=cv2.distanceTransform(1-F,cv2.DIST_L2,5)-cv2.distanceTransform(F,cv2.DIST_L2,5);short=n in('t_buzz','x_crew','x_faux','x_undercut')
    # which way the hair runs: away from the face, and further in along the painted strands
    q=blur(d,7);gx,gy=cv2.Sobel(q,cv2.CV_32F,1,0),cv2.Sobel(q,cv2.CV_32F,0,1);m=np.hypot(gx,gy)+1e-4;ux,uy=gx/m,gy/m;uy=uy-1.1*np.clip((np.abs(xx-CX)-90)/70,0,1);m=np.hypot(ux,uy)+1e-4;ux,uy=ux/m,uy/m # swept up and back at the temples
    w=(a>.9).astype(f);e=blur(g*w,1)/np.maximum(blur(w,1),.02);ix,iy=cv2.Sobel(e,cv2.CV_32F,1,0)*w,cv2.Sobel(e,cv2.CV_32F,0,1)*w;A,B,C=(blur(v,9) for v in(ix*ix,iy*iy,ix*iy));t=.5*np.arctan2(2*C,A-B)+np.pi/2;vx,vy=np.cos(t),np.sin(t);z=np.where(vx*ux+vy*uy<0,-1,1);k=np.clip((d+6)/26,0,1)*.85*np.clip(np.hypot(A-B,2*C)/(A+B+1),0,1);ux,uy=ux*(1-k)+vx*z*k,uy*(1-k)+vy*z*k;m=np.hypot(ux,uy)+1e-4;ux,uy=(ux/m).astype(f),(uy/m).astype(f)
    # noise, smeared along that way, is the hairs
    R=np.random.default_rng(3);N=blur(R.normal(0,1,(1280,1280)),.5);S=N.copy();mv=lambda v,x,y:cv2.remap(v.astype(f),x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    for z in(-1,1):
        x,y=xx.copy(),yy.copy()
        for i in range(4 if short else 15): x,y=x+z*1.3*mv(ux,x,y),y+z*1.3*mv(uy,x,y);S+=mv(N,x,y)
    b=(np.abs(d)<60);o=np.argsort(np.argsort(S[b]));r=np.zeros_like(S);r[b]=o/len(o)
    wide=np.interp(yy,(540,660),(1,.45));lo,hi=(-8*wide,22*wide) if short else (-14*wide,44*wide);t=np.clip((d+blur(R.normal(0,1,(1280,1280)),14)*160-lo)/(hi-lo),0,1);t=t*t*(3-2*t)
    hairs=np.clip((t*2-r)/1,0,1);on=(h>.5)*np.clip((720-yy)/40,0,1)*(d<60);on=blur(on,2)*(d<60)
    # the painter's pale rim gives way to the tone of the hair behind it, a little darker at the root
    deep=((a>.9)&(d>hi)).astype(f);tone_=blur(g*deep,16)/np.maximum(blur(deep,16),.004);rim=1-np.clip((d-hi*.35)/(hi*.9),0,1);v=tone_*.86+(r-.5)*34;g2=g*(1-rim)+v*rim;ok=np.clip(blur(deep,16)*40,0,1);g2=g*(1-ok)+g2*ok
    grow=np.maximum(a,np.clip((d-lo)/3,0,1)*(np.abs(d)<22)) # a few hairs reach past the old edge
    return g*(1-on)+g2*on,a*(1-on)+grow*hairs*on
def wispy():
    """see-through bangs, drawn hair by hair: they fan out from the crown in loose locks, longest at the temples"""
    R=np.random.default_rng(11);Z=4;ox,oy,w,h=CX-290,290,580,470;g=np.full((h*Z,w*Z),92,np.uint8);a=np.zeros_like(g);q=np.linspace(0,1,26)[:,None];hairs=[]
    def path(s,end):
        r=abs(s);z=np.sign(s);P=[(92*r,316+46*r*r),(166*r,392+34*r),(200*r**.95,480+44*r),(196*r**.92-22*max(0,r-.7)*3,end)]
        P=[np.array([CX+z*x,y]) for x,y in P];return (1-q)**3*P[0]+3*(1-q)**2*q*P[1]+3*(1-q)*q*q*P[2]+q**3*P[3]
    long=lambda r:np.interp(r,[0,.2,.45,.68,.85,1],[584,576,574,592,652,712])
    locks=np.sort(np.r_[np.linspace(-1,1,23)+R.normal(0,.024,23)])
    for c in locks:
        r=abs(c);L=long(r)+R.normal(0,12);tone_=R.normal(0,9);pull=R.uniform(.22,.6);sway=R.normal(0,5);n=int(R.uniform(22,34)+16*r)
        for _ in range(n):
            d=R.normal(0,.038);stray=R.random()<.14;short=R.random()<.52;e=L-abs(R.normal(0,(22+34*r) if not stray else 50))-(R.uniform(40,150) if short else 0);p0=path(np.clip(c+d,-1.06,1.06),e);p1=path(np.clip(c+d*(pull if not stray else 1.9),-1.06,1.06),e);t=q**1.5;p=p0*(1-t)+p1*t;p[:,0]+=sway*q[:,0]**2+R.normal(0,1.6)*np.sin(q[:,0]*3.1)
            hairs.append((R.random()+(.6 if stray else 0),p,tone_+R.normal(0,15),R.uniform(.8,1.25)*(.7 if stray else 1)))
    for _,p,v,k in sorted(hairs,key=lambda z:z[0]):
        S=np.int32(np.round((p-[ox,oy])*Z*16));f_=np.linspace(0,1,len(S))
        for m in range(len(S)-1):
            y=p[m,1];shine=26*np.exp(-((y-438)/34)**2)-20*np.exp(-((y-335)/36)**2);th=max(1,int(round(Z*1.6*k*(1-.74*f_[m]**1.4))));col=int(np.clip(108+v+shine,30,190))
            cv2.line(g,tuple(map(int,S[m])),tuple(map(int,S[m+1])),col,th,cv2.LINE_AA,4);cv2.line(a,tuple(map(int,S[m])),tuple(map(int,S[m+1])),255,th,cv2.LINE_AA,4)
    # colour spreads past the hairs' own edges, so they never get a pale rim
    m=(a>0).astype(f);b=blur(g*m,6)/np.maximum(blur(m,6),.02);g=np.where(a>0,g,np.where(blur(m,6)>.02,b,100)).astype(f)
    G=np.full((1280,1280),100,f);A=np.zeros((1280,1280),f);ds=lambda z:cv2.resize(z.astype(f),(w,h),interpolation=cv2.INTER_AREA);G[oy:oy+h,ox:ox+w]=ds(g);A[oy:oy+h,ox:ox+w]=ds(a)/255
    return tone(G,108,.8),A,np.dstack([G]*3),A*0
def thing(n,where=1,lo=.09,hi=.26,gap=500,least=60,more=None,sq=0):
    """jewellery and the like: anything with a colour of its own"""
    im=load(n)
    if sq: im=cv2.remap(im,xx,np.where(yy>850,850+(yy-850)/sq,yy).astype(f),cv2.INTER_CUBIC,borderValue=(150,150,150)).clip(0,255)
    s=hue(blur(im,.6));a=np.clip((s-lo)/(hi-lo),0,1)*where
    if more is not None: a=np.maximum(a,more(im)*where)
    c=holes(big(close(a>.5,5),least),gap);near=blur(cv2.dilate(c.astype(np.uint8),EL(3)),.8);return paint(im,2),np.maximum(np.clip(a,0,1)*near,np.clip(blur(c,.9)*1.4-.3,0,1))
def soft_cloth(im): return im.astype(f)
LOW=dict(c_gown=(165,262)) # clothes painted lower than the page shows: how far up the sides and the middle go
def garment(n,body0):
    im=load(n)
    if n in LOW:
        side,mid=LOW[n];t=np.clip((np.abs(xx-CX)-345)/140,0,1);up=mid+(side-mid)*t*t*(3-2*t)
        im=cv2.remap(im,((xx-CX)/1.148+638).astype(f),((yy+up)*.867-217).astype(f),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
    b=load('base');m=(hue(blur(im,1.2))>.13)|((solid(im)>.9)&(body0<.1)&(n not in LOW));m|=(np.abs(blur(lum(im),2)-blur(lum(b),2))>38)&(n=='a_fur')|((lum(im)<45)&(n not in LOW));m&=(yy>770)&((np.abs(xx-CX)>150)|(yy>890))
    m=cv2.morphologyEx(close(m,9),cv2.MORPH_OPEN,EL(7));k,L,S,_=cv2.connectedComponentsWithStats(m);m=np.isin(L,[i for i in range(1,k) if S[i,4]>.04*S[1:,4].max()]);m=holes(m,60000 if n[0]=='a' else 4000)
    if n=='c_noble': # a clean edge inside the collar
        e=(m>.5)&~((np.abs(xx-CX)<175)&(yy>898)&(lum(blur(im,1.5))<92)&(cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)<9));e=np.clip((blur(e,3.2)-.5)*5+.5,0,1);m=np.where((np.abs(xx-CX)<175)&(yy>898),e,m)
    a=np.clip(blur(m,1.2)*1.5-.35,0,1);a=np.minimum(a,np.maximum(solid(im),cv2.erode(m.astype(np.uint8),EL(9))))
    return bare_fur(im.astype(f),a) if n=='a_fur' else (soft_cloth(im),a)
def bare_fur(im,a):
    """the fur without the painted neck beside it, or the white paper between its tips"""
    v,sat=lum(im),im.max(2)-im.min(2);P=(np.array([(610,700),(630,712),(640,726),(660,751),(700,777),(706,803),(688,825),(640,845),(610,850)])/K+[X0,Y0]).astype(np.int32)
    skin=cv2.fillPoly(np.zeros((1280,1280),np.uint8),[P],1).astype(f);a=a*(1-blur(skin,.8)*np.clip((blur(v,.8)-34)/30,0,1))
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);tip=(d<26)*(yy<1010)*np.clip((v-85)/50,0,1)*np.clip((52-sat)/20,0,1);im=im*(1-tip[...,None])+f([30,42,56])*tip[...,None]
    return im.astype(f),a.astype(f)
# ---- casual clothes, cut from the painted cloak's cloth and the painted shirt's collar and laces
bzr=lambda P:np.concatenate([((1-q)**3*np.array(a)+3*(1-q)**2*q*np.array(b)+3*(1-q)*q*q*np.array(c)+q**3*np.array(d)) for (a,b,c,d) in P for q in [np.linspace(0,1,40)[:,None]]])
ramp=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)
GOLD=f([70,150,200]);CASUAL='w_linen w_tunic w_cape'.split()
def torso():
    """the body's own outline, a finger wider: (alpha, height of the shoulder at each x)"""
    m=(solid(load('base'))>.5)&(yy>790);m=cv2.dilate(m.astype(np.uint8),EL(15));a=np.clip(blur(m,1.2)*1.6-.3,0,1)
    return a,np.argmax(m,0).astype(f)
def cloth(top,sway=0.):
    """painted cloth from the cloak, stretched to hang from the shoulder line"""
    im=load('c_cloak');d=xx-CX;u=np.abs(d);side=np.where(d<0,-1,1)
    su=152+(u/640)**.95*480+sway*np.sin(yy/70+u/90)*6 # the clasp and what is under it are left out
    rim=np.interp(su,[96,140,240,340,440,500,540,580,610,640],[1140,1100,1066,1054,1062,1072,1084,1112,1150,1205])
    y=rim+np.clip((yy-top)/(1282-top),0,1)*(1276-rim)
    return cv2.remap(im,(CX+side*su).astype(f),y.astype(f),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
def dark(im,k): return im*(1-np.clip(k,0,1))[...,None]
def hem(im,a,w=3.2):
    """an inked edge all round"""
    d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);return dark(im,.82*(1-ramp(d,w*.4,w))+.28*(1-ramp(d,2,17)))
def neckhole(P): return poly(np.r_[[[P[0,0],500]],P,np.c_[2*CX-P[::-1,0],P[::-1,1]],[[2*CX-P[0,0],500]]])
def band(im,hole,w,col=GOLD,pat=True):
    """a woven border round the neckline"""
    d=cv2.distanceTransform((hole<.5).astype(np.uint8),cv2.DIST_L2,5);s=np.where((yy>1075)&(np.abs(xx-CX)<55),yy*1.,np.arctan2(yy-850,xx-CX)*300);tex=(lum(im)/max(1,np.median(lum(im)[(d>0)&(d<w)])))[...,None]
    im=dark(im,.42*(1-ramp(np.abs(d-w-3),1,9))*(d>w));inn=(1-ramp(d,w-1,w+1));im=im*(1-.45*inn[...,None])
    g=np.maximum(1-ramp(np.abs(d-4.5),2,3.4),1-ramp(np.abs(d-w+3),2,3.4))
    if pat: z=np.abs(((s/26)%1)-.5)*2;r=np.abs(d-w/2)/(w*.27);g=np.maximum(g,ramp(1-np.abs(z+r-.72)/.2,0,.6)*(r<1));g=np.maximum(g,ramp(1-(1-z+r)/.32,0,.5))
    g=np.clip(g,0,1)*(d>0);k=np.clip(.62+.38*tex,0,1.25);sh=(1+.3*np.sin(d*1.3))[...,None]*0+1
    im=im*(1-g[...,None])+col*k*sh*g[...,None];return dark(im,.6*(1-ramp(np.abs(d-w),.4,1.8))+.8*(1-ramp(d,.8,2.6))*(d>0)),d
def tunic(neck=1085,slit=0):
    a,top=torso();im=cloth(top[None]);P=bzr([((CX-196,800),(CX-190,955),(CX-128,neck),(CX,neck))]);h=neckhole(P)
    if slit: h=np.maximum(h,poly([(CX-15,neck-12),(CX+15,neck-12),(CX+2,slit),(CX-2,slit)]))
    return im,a,h
def cord(im,al,P,w,col):
    """a round twisted cord"""
    m=np.zeros((1280,1280),np.uint8);cv2.polylines(m,[np.int32(np.round(P*16))],0,255,1,cv2.LINE_8,4);d=cv2.distanceTransform(255-m,cv2.DIST_L2,5);a=np.clip(w+1-d,0,1);im=dark(im,.45*(1-ramp(d,w,w+9)));t=.55+.45*(1-(d/w)**2).clip(0,1);t=t*(.82+.18*np.sin((xx*.8+yy)*.55));ink=1-ramp(w-d,0,1.6)
    return im*(1-a[...,None])+(col*t[...,None]*(1-.75*ink[...,None]))*a[...,None],np.maximum(al,a)
def casual(n):
    if n=='w_linen':
        # the painted shirt, with cloth where the leather vest was
        im=load('c_shirt');a0=garment('c_shirt',solid(load('base')))[1];br=(im[...,2]>im[...,0]*.98)&(a0>.4)&~((np.abs(xx-CX)<112)&(yy>1110));br&=~((np.abs(xx-CX)<96)&(yy>1080))
        v=cv2.dilate(close(big(br,1500),25),EL(17));v=np.where((np.abs(xx-CX)<205)&(yy<1100),v*(np.abs(xx-CX)>188),v);v=blur(v,2.2).clip(0,1)*(a0>0)
        t=np.argmax(a0>.5,0).astype(f);q=np.arange(1280);ok=(np.abs(q-CX)>222);top=np.interp(q,q[ok],t[ok]).astype(f);c=cloth(top[None]-4,1.);a=a0;k=np.median(lum(im)[(xx<90)&(yy>1130)])/np.median(lum(c)[(yy>1050)&(a>.5)]);c=c*min(1.15,max(.9,k))
        out=im*(1-v[...,None])+c*v[...,None];al=np.where(v>.5,np.minimum(a0,1),a0)
        # shoulder seam and the shadow of the collar
        for s in(-1,1):
            q=bzr([((CX+s*521,1052),(CX+s*497,1110),(CX+s*468,1190),(CX+s*452,1290))]);m=np.zeros((1280,1280),np.uint8);cv2.polylines(m,[np.int32(q*16)],0,255,1,cv2.LINE_8,4);d=cv2.distanceTransform(255-m,cv2.DIST_L2,5);out=dark(out,(.62*(1-ramp(d,.6,2.6))+.25*(1-ramp(d,2,16)))*(al>.3))
        return hem(out,al,2.6)*v[...,None]+out*(1-v[...,None]),al
    if n in('w_tunic','w_cape'):
        im,a,h=tunic(1078 if n!='w_tunic' else 1062,1190 if n=='w_tunic' else 0);al=a*(1-h);im=hem(im,al);im,d=band(im,h,36 if n=='w_tunic' else 30,pat=n=='w_tunic')
        if n=='w_tunic': return im,al
        im=f([118,160,192])*(np.clip(lum(im)/62,0,1.32)**.85)[...,None] # undyed cloth, so it stands apart from the cape
        c=load('c_cloak');ca=garment('c_cloak',solid(load('base')))[1];leaf=ramp(hue(blur(c,1)),.3,.45)*(c[...,2]>c[...,0]*1.25)*(np.abs(yy-1084)<33)*(np.abs(xx-CX)<165)*(blur(lum(c),2)>48)
        brown=(c[...,2]>c[...,0])*(yy>1098)*(np.abs(xx-CX)<165)*(1-(leaf>.2));ca=ca*(1-blur(cv2.dilate(close(big(brown>0,60),9),EL(5)),.8).clip(0,1))
        # the two halves open from the clasp down
        q=np.abs(xx-CX);s=np.where(xx<CX,-1,1);sh=66*ramp(yy,955,1090)**1.5+210*ramp(yy,1090,1290);cm=cv2.remap(c,(xx-s*sh).astype(f),yy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);am=cv2.remap(ca,(xx-s*sh).astype(f),yy,cv2.INTER_LINEAR)*(q>sh-2)
        am=np.maximum(am,0)
        am=np.clip(am,0,1);body=(solid(load('base'))>.5);under=blur(np.roll(am,14,0),11)*(1-am);im=dark(im,.75*under)
        al2=np.maximum(al,am);out=im*(1-am[...,None])+cm*am[...,None]
        t=np.linspace(-1,1,80);P=np.c_[CX+t*74,1092+34*(1-t*t)];out,al2=cord(out,al2,P,4.6,f([90,170,215]))
        return out,al2
def scar(n):
    im=load(n);s=hue(blur(im,.6))*(im[...,0]>im[...,1]+4)*((im[...,0]>=im[...,2]-6));a=np.clip((s-.05)/.12,0,1);a=blur(big(a>.4,25)*a,.8);r=blur(a,1.2);e=np.roll(np.roll(r,2,0),2,1)-np.roll(np.roll(r,-2,0),-2,1);return 128+e*70,a*.9
NECK=['b_sloped','base','b_square','b_broad','b_angular','b_stout','b_soft','b_short','b_shorts','b_slender','b_petite','b_gentle','b_stoutslim','b_shortslim'];SHORT=dict(b_short='base',b_shorts='b_sloped')
HAIR=dict(top='t_middle t_side t_slick t_bun t_wind t_afro t_mohawk t_corn k_locs t_buzz k_straight k_wavy k_curls k_locs k_braid k_pony x_crew x_crop n_pixie n_quiff x_undercut x_faux x_curltop x_smallafro n_bob n_shag x_shaved n_crown n_space x_manbun x_topknot x_puff x_puffs x_curlybob x_asym x_lob x_flow x_swept x_sleek x_crowndown x_halfbun x_halfspace x_lowbun x_highpony x_curlpony x_pigtails x_braids x_dutch'.split(),bangs='g_blunt g_curtain g_swept g_choppy g_curly g_soft'.split(),sides='s_wavy s_straight s_twin s_single'.split(),beard='be_stubble be_tash be_goatee be_short be_long be_braid'.split(),horns='o_nubs o_swept o_tall o_ram o_broken o_antler'.split())
AURA=dict(v_halo=(.5,.43,900,330),v_sun=(.5,.47,800,345),v_stars=(.5,.46,930,340),v_wings=(.5,.5,1180,430),v_fire=(.5,.5,1000,420),v_circle=(.5,.5,1010,420))
def aura(n):
    """light painted on black: the brighter, the more solid. n: middle of the picture, width and middle on the maker's page"""
    im=load(n);u,v,w,cy=AURA[n];z=w/K/im.shape[1];im=cv2.warpAffine(im,f([[z,0,CX-u*im.shape[1]*z],[0,z,cy/K+Y0-v*im.shape[0]*z]]),(1280,1280),flags=cv2.INTER_AREA);L=im.max(-1);a=np.clip((L-14)/200,0,1)
    return im/np.maximum(L,40)[...,None]*np.maximum(L,175)[...,None],a
def job(j):
    p,i,n=j;P,h,h0=[np.load(f'{OUT}/shell.npz')[k] for k in'Phg'];r={};k=f'{p}{i}';s=lambda *a,**b:r.update([save(*a,**b)])
    if p=='head':
        if i==2: # smooth cheeks and jaw: the hatching below the eyes is melted into the light and shade, the outline stays
            d=cv2.distanceTransform((h>.5).astype(np.uint8),cv2.DIST_L2,5);w=np.clip((d-5)/9,0,1)*np.clip((yy-590)/60,0,1);b=blur(h0*h,13)/np.maximum(blur(h,13),.01);h0=h0*(1-w)+(b*.5+REF*.5+(h0-blur(h0,3))*.35)*w
        s(k,tone(h0,REF,MATTE),h)
    elif p=='neck': g,a=frame(n,h);s(k,tone(smooth(paint(g),25,.16),REF*.95,MATTE),a)
    elif p=='ears' and n=='ear_point': g,a=pointed(h);s(k,tone(smooth(g,8,.12),REF,MATTE),a)
    elif p=='ears': s(k,tone(smooth(G(n),8,.12),REF,MATTE),ear(n,h))
    elif p=='eyes':
        g,m,w,o=eye(i,h0);s(k,tone(g,REF,MATTE),m,92);s(k+'_w',w,o,92)
    elif p=='nose': g=smooth(paint(nobrow(n),2),10,.14);d=clone(g,h0,poly(NOSE));s(k,tone(d,REF,MATTE),soft(NOSE),92)
    elif p=='mouth':
        q,a,l,t,im,g=mouth(n,h0);s(k,tone(q,REF,MATTE),a,92)
        ys=np.where((l>.9).any(1))[0]
        if len(ys): lowlip=np.clip((yy-(ys[0]*.45+ys[-1]*.55))/6,0,1);g=g*(1-lowlip)+np.maximum(g,blur(g,7)*1.02)*lowlip # no dark flecks on the lower lip
        if (l>.9).any(): s(k+'_l',tone(g,np.median(g[l>.9]),.42),l,92)
        if (t>.5).any(): s(k+'_t',im,t,92)
    elif p=='brows': im=load(n);a=dyed(im,.10,.45,5,40);im=paint(im,2);a=a*(yy<625)*(yy>440)*(np.abs(xx-CX)<190)*(im[...,2]>im[...,1]*1.12);N,L,S,_=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8));ok=np.isin(L,[j for j in range(1,N) if S[j,4]>60 and (S[j,4]>600 or _[j,1]<540)]);a=a*cv2.dilate(ok.astype(np.uint8),EL(5))*np.clip((578-yy)/6,0,1);g=even(lum(im),a);s(k,tone(g,np.median(g[a>.8])),a,92)
    elif p=='aura': g,a=aura(n);s(k,g,a,92)
    elif p in HAIR:
        hd=cv2.erode((h>.5).astype(np.uint8),EL(3));cut=1
        if n=='k_locs' and i==9: q=hair('t_slick')[1];cut=np.clip((np.interp(yy,(330,560),(70,0))-cv2.distanceTransform((np.maximum(q,hd)<.5).astype(np.uint8),cv2.DIST_L2,5))/3+1,0,1)*(yy<800)
        if p in('top','bangs','horns') and not(p=='top' and i>10): cut=cut*np.clip((1000-yy)/20,0,1)
        if n=='g_soft': g,a,im,c=wispy()
        else: g,a,im,c=hair(n,cut,*((.05,.38) if n in('be_stubble','t_buzz') else ()))
        if n in GROWN: g,a=hairline(n,g,a,h)
        s(k,g,a)
        if n in('k_braid','x_braids','x_dutch'): c=c*(yy>1190)
        if n in('k_locs','k_braid','x_braids','x_dutch','s_single','be_braid') and i!=9: s(k+'_c',im,c)
        if p in('bangs','sides'):
            m=a>.4;y0=np.where(m.any(0),m.argmax(0),1280).astype(f);w=m.any(0).astype(f);t=np.convolve(y0*w,np.ones(41),'same')/np.maximum(np.convolve(w,np.ones(41),'same'),1);t=np.minimum(t+8,1200);t=np.where(np.convolve(w,np.ones(41),'same')>0,t,0)
            top=y0.min();e=np.clip((yy-np.minimum(t[None],top+70))/(120 if p=='bangs' else 130),0,1);e=1-e*e*(3-2*e);s(k+'_r',np.full_like(e,255),cv2.dilate(a.astype(f),EL(5))*e)
        if p=='top':
            for z,m in((k,np.maximum(a,h)),)+((('top0',h),) if i==1 else ()):
                m=big(m>.5,3000);hw=np.array([min(CX-v[0],v[-1]-CX) if len(v:=np.where(q)[0]) else 0 for q in m[:500]]);y=np.where(hw<158)[0][-1];r['crown'+z]=round(float(max(y+30,418)-Y0)*K,1)
        if p=='top': w=np.where((a[470:500]>.5).any(0))[0];r['wide'+k]=[round(float(v*K),1) for v in(CX-w[0],w[-1]-CX)] if len(w) else 0
        if p=='horns':
            q=[]
            for z in(-1,1):
                m=(a>.5)&((xx-CX)*z>0)&(h>.5);q+=[(float(xx[m].mean())-X0)*K,(float(np.percentile(yy[m],85))-Y0)*K,float(m.sum()**.5)*K*.55]
            r['root'+k]=[round(v,1) for v in q]
    elif p in('detail','mark'):
        im=load(n);s2=hue(blur(im,.5))*(im[...,0]>im[...,2]+3);lo,hi=(.06,.2) if n=='d_freckles' else (.15,.5);a=np.clip((s2-lo)/(hi-lo),0,1);a=blur(big(a>.3,12),.8).clip(0,1)*np.maximum(a,0)
        if n=='k5_runes': a=a*np.clip((blur(cv2.dilate(lum(im),EL(3)),.6)-120)/40,.12,1)
        g=even(lum(im),a);s(k,tone(g,np.median(g[a>.8]),.6) if n in('d_scales','k2_paint') else np.full_like(g,128),a)
    elif p=='scar': s(k,*scar(n))
    elif p=='earrings': s(k,*thing(n,(np.abs(xx-CX)>168)&(yy>590)&(yy<885),least=25,gap=60),q=88)
    elif p=='neckwear': s(k,*necklace(n),q=88)
    elif p=='hairpiece': s(k,*thing(n,(yy<640)&((yy<555)|(np.abs(xx-CX)>172)),gap=300),q=88)
    elif p=='eyewear':
        im,a=thing(n,yy<800,lo=.05,hi=.2,gap=60)
        if n!='w_patch': # thin wire: skin shows through the paint, so the gold is laid on again
            q=load(n);a=np.clip((hue(q)-.10)/.14,0,1)*(yy<800);a=np.clip(blur(big(a>.3,30)*a,.7)*1.35,0,1);im=f([52,132,190])[None,None]*(np.clip(lum(q)/135,.45,1.35)[...,None])
        N,L,S,_=cv2.connectedComponentsWithStats((a>.15).astype(np.uint8));a=a*cv2.dilate((L==1+S[1:,4].argmax()).astype(np.uint8),EL(5)) # only the piece itself, not the lashes behind it
        s(k,im,a,q=90)
    elif p=='piercing':
        x,y,w=dict(Septum=(639,719,28),Lip=(685,785,34),Stud=(671,681,16),Bar=(772,552,34))[n];s(k,*thing('p_all',np.hypot(xx-x,yy-y)<w,lo=.08,hi=.25,least=8,gap=30),q=90)
    elif p=='cloth': s(k,*(casual(n) if n in CASUAL else garment(n,solid(load('base')))),q=90)
    return r
PARTS=dict(eyes=[(e[0],'x') for e in shapes()],aura=[('Filigree halo','v_halo'),('Sunburst halo','v_sun'),],head=[('Head','x'),('Soft','x')],neck=list(zip(('Sloped','Rounded','Square','Broad','Angular','Stout, muscular','Stout, soft','Stout, rounded','Stout, sloped','Slender','Petite','Gentle curve','Stout, slender','Stout, petite'),NECK)),
 ears=list(zip(('Human','Small point','Elf','Long elf','Drooping','Upswept'),'base ear_point ear_elf ear_long ear_droop ear_up'.split())),
 brows=list(zip(('Arched','Natural','Thin','Angled','Bushy','Soft','Fierce','Worried'),'f1 f2 f3 f4 f5 f6 f7 f8'.split())),
 nose=list(zip(('Straight','Upturned','Classic','Button','Narrow','Large','Broad','Flat','Hooked'),'base f1 f2 f3 f4 f5 f6 f7 f8'.split())),
 mouth=list(zip(('Calm','Soft smile','Solemn','Pout','Smirk','Warm smile','Full','Stern','Parted','Grin','Fox teeth','One fang','Upper fangs','Lower fangs','Big tusks','Demon'),'base f1 f2 f3 f4 f5 f6 f7 f8 m_smile m_fox m_one m_upper m_lower m_tusk m_demon'.split())),
 top=list(zip(('Middle part','Side sweep','Slicked back','High bun','Windswept','Afro','Mohawk','Cornrows','Locs','Buzz cut','Long straight','Long wavy','Long curls','Long locs','Side braid','Ponytail','Crew cut','Textured crop','Pixie cut','Quiff','Undercut','Faux hawk','Curly top fade','Short afro','Wavy bob','Shag','Shaved side','Crown braid','Space buns','Man bun','Top knot','Afro puff','Two puffs','Curly bob','Uneven bob','Long bob','Shoulder waves','Swept-back waves','Long and swept back','Crown braid, hair down','Half-up bun','Half-up space buns','Low bun','High ponytail','Curly ponytail','Pigtails','Two braids','Cornrows and braids'),HAIR['top'])),
 bangs=list(zip(('Blunt','Curtain','Side-swept','Choppy','Curly','Wispy'),HAIR['bangs'])),
 sides=list(zip(('Wavy strands','Straight locks','Twin braids','Beaded braid'),HAIR['sides'])),
 beard=list(zip(('Stubble','Moustache','Goatee','Short beard','Long beard','Braided beard'),HAIR['beard'])),
 horns=list(zip(('Nubs','Swept','Tall','Ram','Broken','Antlers'),HAIR['horns'])),
 detail=[('Freckles','d_freckles'),('Scales','d_scales'),('Vitiligo','d_vitiligo'),('Stone cracks','d_stone')],
 mark=list(zip(('Leaves','War paint','Clan lines','Moon','Runes'),'k1_leaves k2_paint k3_clan k4_moon k5_runes'.split())),
 scar=list(zip(('Brow scar','Claw marks','Stitches'),'r_brow r_claw r_stitch'.split())),
 earrings=list(zip(('Hoops','Moon and star','Emeralds','Studs and cuff'),'f1 f2 f3 f4'.split())),
 neckwear=list(zip(('Fang','Sun','Emerald collar','Amber cord','Sapphire choker','Leather choker'),'f1 f2 f3 f5 f4 f6'.split())),
 hairpiece=list(zip(('Circlet','Crown','Flowers','Laurel'),'h_circlet h_crown h_flowers h_laurel'.split())),
 eyewear=list(zip(('Glasses','Patch','Monocle'),'w_glasses w_patch w_monocle'.split())),
 piercing=list(zip(('Septum ring','Lip ring','Nose stud','Brow bar'),('Septum','Lip','Stud','Bar'))),
 cloth=list(zip(('Robe','Shirt and vest','Noble coat','Cloak','Leather armor','Fur and chain','Plate armor','Ball gown','Laced shirt','Tunic','Cape over tunic'),'c_robe c_shirt c_noble c_cloak a_leather a_fur a_plate c_gown '.split()+CASUAL)))
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);P,h,h0,_=shell();np.savez(f'{OUT}/shell.npz',P=P,h=h,g=h0)
    J=[(p,i+1,s) for p,L in PARTS.items() for i,(n,s) in enumerate(L)];only=os.environ.get('ONLY')
    if only: J=[j for j in J if j[0] in only.split()]
    cv2.setNumThreads(1)
    old=json.load(open(OUT+'/box.json')) if only else {}
    with Pool(os.cpu_count()) as ex:
        for r in ex.map(job,J): old.update(r)
    old['fit']=fit(h);old['cut']=cuts(h)
    json.dump(old,open(OUT+'/box.json','w'))
    # the dragons and halos have their own art and stay as they are
    HERE=os.path.dirname(os.path.abspath(__file__));t=open(os.environ.get('PARTS',HERE+'/parts.js')).read();gr=lambda k:json.loads(t[t.index(k+'=')+len(k)+1:].split('\n')[0].rstrip(',;'))
    op,ob=gr('PARTS'),gr('BOX');bx={k:v for k,v in ob.items() if k.startswith('dragon')};ex={'wide':{},'root':{},'crown':{}}
    ft=old['fit']
    for k,v in old.items():
        if k in('fit','cut'): continue
        e=next((e for e in ex if k.startswith(e) and k[len(e):len(e)+4] in('horn',) or k.startswith(e+'top')),None)
        if e: ex[e][int(''.join(c for c in k if c.isdigit()))]=v
        else: bx[k]=v
    names={p:[n for n,_ in L] for p,L in PARTS.items()};names['head']=['Oval','Round','Square','Long','Heart','Diamond','Soft oval','Soft heart','Petite','Soft round']
    for k in op:
        if k not in names: names[k]=op[k] # the dragons', made by dragonParts.py
    d=lambda v:json.dumps(v,separators=(',',':'))
    open(OUT+'/parts.js','w').write('// made by human.py\nconst PARTS='+d(names)+',\n  BOX='+d(bx)+',\n  WIDE='+d(ex['wide'])+',\n  ROOT='+d(ex['root'])+',\n  CROWN='+d(ex['crown'])+',\n  FIT='+d(ft)+',\n  CUT='+d({**{k:v for k,v in gr('CUT').items() if k[0]=='d'},**old['cut']})+';\n')
