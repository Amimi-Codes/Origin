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
def save(n,g,a,q=84):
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
NOSE=[(CX-28,566),(CX+28,566),(CX+32,640),(CX+58,668),(CX+88,700),(CX+84,738),(CX+50,750),(CX-50,750),(CX-84,738),(CX-88,700),(CX-58,668),(CX-32,640)]
MOUTH=[(CX-60,748),(CX+60,748),(CX+122,742),(CX+128,775),(CX+104,812),(CX+62,852),(CX+36,862),(CX-36,862),(CX-62,852),(CX-104,812),(CX-128,775),(CX-122,742)]
soft=lambda p,e=11,s=6:blur(cv2.erode((poly(p)>.5).astype(np.uint8),EL(e)),s)
REF=172. # plain skin
def shell():
    nb=load('noears');P=rim(nb);h=poly(P);g=G('noears');b=G('base');bl=G('blank')
    d=cv2.distanceTransform((h>.5).astype(np.uint8),cv2.DIST_L2,5);k=blur(np.clip((d-16)/14,0,1),2);g=g*(1-k)+b*k
    m=np.maximum.reduce([poly(NOSE),poly(MOUTH),poly(EYE),poly(flip(EYE)),poly([(CX+22,600),(CX+26,540),(CX+80,520),(CX+165,528),(CX+175,600)]),poly(flip([(CX+22,600),(CX+26,540),(CX+80,520),(CX+165,528),(CX+175,600)]))]);m=cv2.dilate((m>.5).astype(np.uint8),EL(7))
    return P,h,clone(bl,g,m*(d>8)),g
def nobrow(n):
    im=load(n);g=clean(lum(im));m=big((hue(im)>.3)&(im[...,2]>im[...,1]*1.25)&(yy<620)&(yy>450)&(im[...,1]<150),200)
    if not m.any(): return g
    return cv2.inpaint(g.clip(0,255).astype(np.uint8),cv2.dilate(m.astype(np.uint8),EL(9)),7,cv2.INPAINT_TELEA).astype(f)
def eyes(n):
    im=load(n);g=nobrow(n);r=[];C=[];W=np.zeros((1280,1280),f);I=W.copy()
    for s in(-1,1):
        near=(np.abs(xx-(CX+s*88))<62)&(yy>540)&(yy<650);t=hue(im)
        if n=='base': gx,gy,R=(555.5,597.5,15.5) if s<0 else(729.5,597.5,15.5) # grey eyes: placed by hand
        else:
            m=big(near&(t>.35)&(im[...,1]>im[...,2]*1.1),40);xs=np.where(m.sum(0)>2)[0];gx=(xs[0]+xs[-1])/2;R=(xs[-1]-xs[0]+1)/2;q=np.where(m[:,int(gx-R*.5):int(gx+R*.5)].sum(1)>1)[0];low=q[-1];gy=low-R+.5 if low-q[0]<2*R-3 else(q[0]+low)/2
        # the opening between the lids, column by column
        gb=blur(lum(im),.7);T={};B={}
        for dr in(-1,1):
            y=gy+R*.15
            for x in range(int(gx),int(gx+dr*78),dr):
                a=int(y);lim=52 if abs(x-gx)<R else 105
                u=a
                while u>a-34 and gb[u,x]>lim: u-=1
                v=a;
                while v<a+30 and gb[v,x]>(52 if abs(x-gx)<R else 118) and v-gy<R*1.05: v+=1
                if abs(x-gx)<R*.8: v=int(max(v,gy+min(R,abs(R**2-(x-gx)**2)**.5)))if v-gy>R*.55 else int(gy+R*.8);u=int(min(u,gy-R*.55))
                if v-u<5 and abs(x-gx)>R: break
                T[x]=u;B[x]=v
                if abs(x-gx)>R: y=.7*y+.3*(u+v)/2
        X=sorted(T);med=lambda D:np.convolve(np.pad([float(np.median([D[k] for k in X[max(0,i-4):i+5]])) for i in range(len(X))],3,'edge'),np.ones(7)/7,'valid')
        op=poly(np.r_[np.c_[X,med(T)+1.5],np.c_[X,med(B)-1.2][::-1]],.8);disc=np.clip(R+.5-np.hypot(xx-gx,yy-gy),0,1)
        W=np.maximum(W,op);I=np.maximum(I,op*disc);r+=[(gx-X0)*K,(gy-Y0)*K,R*K]
        # the painted pupil is filled in, so any pupil can be drawn on top
        ring=lum(im);rr=np.hypot(xx-gx,yy-gy);ref=np.median(ring[(rr>R*.55)&(rr<R*.8)&(op>.9)&(yy>gy)]);k=np.clip((R*.62-rr)/3,0,1);C.append((k,ref,disc))
    ir=lum(im)
    for k,ref,disc in C: ir=ir*(1-k)+ref*(1.02)*k
    ref=np.mean([c[1] for c in C]);m=np.maximum(soft(EYE,15,7),soft(flip(EYE),15,7))
    return g,m,W,I,ir,ref,r
def mouth(n,h0):
    im=load(n);g=clean(lum(im));m=poly(MOUTH);t=hue(im);red=(im[...,2]>im[...,1]*1.28)&(t>.22)&(yy>725)&(yy<880)&(np.abs(xx-CX)<140)
    if n=='base': red=poly([(541,771),(585,752),(622,741),(641,747),(660,741),(697,752),(741,771),(700,792),(668,806),(641,809),(614,806),(582,792)],1)*0>1
    lip=big(cv2.morphologyEx(close(red,3),cv2.MORPH_OPEN,EL(5)),300)&(yy<866);q=clone(g,h0,cv2.dilate(m.astype(np.uint8),EL(3))) if n!='base' else g
    hull=np.zeros((1280,1280),np.uint8)
    if lip.any(): p,_=cv2.findContours(lip.astype(np.uint8),0,2);p=np.vstack(p);inside=holes(close(lip,5),9000);hull=inside.astype(np.uint8)
    ivory=(im[...,2]>im[...,0]+12)&(lum(im)>120)&(t<.35)&(yy>650)&(yy<880)&(np.abs(xx-CX)<130)&~lip if n in TEETH else np.zeros_like(lip)
    ivory=big(cv2.morphologyEx(ivory.astype(np.uint8),cv2.MORPH_OPEN,EL(3)),40);ivory=holes(close(ivory,9),4000) if n=='m_tusk' else holes(ivory,120);keep=ivory|((hull>0)&~lip&(~red)) if n in TEETH else ivory
    if n=='m_shark': # no drips
        lip=cv2.morphologyEx(lip.astype(np.uint8),cv2.MORPH_OPEN,EL(13)).astype(bool)|(lip&(yy<815));core=big(cv2.morphologyEx((lip|(hull>0)).astype(np.uint8),cv2.MORPH_OPEN,EL(31)),2000);lip&=core;keep&=core;ivory&=core
    lipa=blur(lip&~keep,.9);ka=np.clip(blur(keep,1)*1.5-.3,0,1)
    a=np.maximum(soft(MOUTH),blur(cv2.dilate(ivory.astype(np.uint8),EL(9)),1.5));a=np.maximum(a,blur(cv2.dilate(lip.astype(np.uint8),EL(9)),2))
    return q,a,lipa,ka,im,lum(im)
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
    g,a=body('base' if soft else 'b_broad',h);e=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));up=52 if soft else 60
    w=(1.02+.30*e((yy-745)/125)-.10*e((yy-900)/300)) if soft else (.98+.22*e((yy-735)/75)-.08*e((yy-860)/330))
    mx=CX+(xx-CX)/w;my=np.where(yy>790,1280-(1280-yy)*(490-up)/490,yy+up*np.clip((yy-700)/90,0,1)).astype(f)
    if soft: # the muscles are smoothed away, the outline stays
        k=np.clip(cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)/16-.4,0,1);m=blur(a,16);k*=.8;g=g*(1-k)+(blur(g*a,16)/np.maximum(m,.01)*.6+REF*.95*.4)*k
    q=lambda z:cv2.remap(z.astype(f),mx.astype(f),my,cv2.INTER_CUBIC);return q(g),q(a).clip(0,1)
def frame(n,h): return stout(h,n=='b_soft') if n in('b_stout','b_soft') else body(n,h)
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
    a=dyed(im,lo,hi)*cut
    if n=='t_mohawk': _,L,S,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8));a*=blur(cv2.dilate((L==1+S[1:,4].argmax()).astype(np.uint8),EL(5)),1) # no loose specks
    g=even(lum(im),a);return tone(g,np.median(g[a>.9]) if (a>.9).any() else np.median(g[a>.5]),.8),a,im,gold(im,a)
def thing(n,where=1,lo=.09,hi=.26,gap=500,least=60,more=None,sq=0):
    """jewellery and the like: anything with a colour of its own"""
    im=load(n)
    if sq: im=cv2.remap(im,xx,np.where(yy>850,850+(yy-850)/sq,yy).astype(f),cv2.INTER_CUBIC,borderValue=(150,150,150)).clip(0,255)
    s=hue(blur(im,.6));a=np.clip((s-lo)/(hi-lo),0,1)*where
    if more is not None: a=np.maximum(a,more(im)*where)
    c=holes(big(close(a>.5,5),least),gap);near=blur(cv2.dilate(c.astype(np.uint8),EL(3)),.8);return im,np.maximum(np.clip(a,0,1)*near,np.clip(blur(c,.9)*1.4-.3,0,1))
def garment(n,body0):
    im=load(n);b=load('base');m=(hue(blur(im,1.2))>.13)|((solid(im)>.9)&(body0<.1));m|=(np.abs(blur(lum(im),2)-blur(lum(b),2))>38)&(n=='a_fur')|(lum(im)<45);m&=(yy>770)&((np.abs(xx-CX)>150)|(yy>890))
    m=cv2.morphologyEx(close(m,9),cv2.MORPH_OPEN,EL(7));k,L,S,_=cv2.connectedComponentsWithStats(m);m=np.isin(L,[i for i in range(1,k) if S[i,4]>.04*S[1:,4].max()]);m=holes(m,60000 if n[0]=='a' else 4000)
    a=np.clip(blur(m,1.2)*1.5-.35,0,1);return im,np.minimum(a,np.maximum(solid(im),cv2.erode(m.astype(np.uint8),EL(9))))
def scar(n):
    im=load(n);s=hue(blur(im,.6))*(im[...,0]>im[...,1]+4)*((im[...,0]>=im[...,2]-6));a=np.clip((s-.05)/.12,0,1);a=blur(big(a>.4,25)*a,.8);r=blur(a,1.2);e=np.roll(np.roll(r,2,0),2,1)-np.roll(np.roll(r,-2,0),-2,1);return 128+e*70,a*.9
NECK=['b_sloped','base','b_square','b_broad','b_angular','b_stout','b_soft']
HAIR=dict(top='t_middle t_side t_slick t_bun t_wind t_afro t_mohawk t_corn k_locs t_buzz k_straight k_wavy k_curls k_locs k_braid k_pony'.split(),bangs='g_blunt g_curtain g_swept g_choppy g_curly g_soft'.split(),sides='s_wavy s_straight s_twin s_single'.split(),beard='be_stubble be_tash be_goatee be_short be_long be_braid'.split(),horns='o_nubs o_swept o_tall o_ram o_broken o_antler'.split())
def job(j):
    p,i,n=j;P,h,h0=[np.load(f'{OUT}/shell.npz')[k] for k in'Phg'];r={};k=f'{p}{i}';s=lambda *a,**b:r.update([save(*a,**b)])
    if p=='head': s(k,tone(h0,REF,MATTE),h)
    elif p=='neck': g,a=frame(n,h);s(k,tone(g,REF*.95,MATTE),a)
    elif p=='ears' and n=='ear_point': g,a=pointed(h);s(k,tone(g,REF,MATTE),a)
    elif p=='ears': s(k,tone(G(n),REF,MATTE),ear(n,h))
    elif p=='eyes':
        g,m,W,I,ir,ref,e=eyes(n);d=clone(g,h0,cv2.dilate((np.maximum(poly(EYE),poly(flip(EYE)))>.5).astype(np.uint8),EL(3)));s(k,tone(d,REF,MATTE),m,88);s(k+'_w',np.dstack([lum(load(n)).clip(0,238)]*3)*f([1,.985,.97][::-1])[None,None],W,88);s(k+'_i',tone(ir,ref,.9),I,90);r['eye'+k]=[round(float(v),1) for v in e]
    elif p=='nose': g=nobrow(n);d=clone(g,h0,poly(NOSE));s(k,tone(d,REF,MATTE),soft(NOSE),88)
    elif p=='mouth':
        q,a,l,t,im,g=mouth(n,h0);s(k,tone(q,REF,MATTE),a,88)
        if (l>.9).any(): s(k+'_l',tone(g,np.median(g[l>.9]),.42),l,88)
        if (t>.5).any(): s(k+'_t',im,t,88)
    elif p=='brows': im=load(n);a=dyed(im,.10,.45,5,40)*(yy<625)*(yy>440)*(np.abs(xx-CX)<190)*(im[...,2]>im[...,1]*1.12);g=even(lum(im),a);s(k,tone(g,np.median(g[a>.8])),a,88)
    elif p in HAIR:
        hd=cv2.erode((h>.5).astype(np.uint8),EL(3));cut=1
        if n=='k_locs' and i==9: q=hair('t_slick')[1];cut=np.clip((np.interp(yy,(330,560),(70,0))-cv2.distanceTransform((np.maximum(q,hd)<.5).astype(np.uint8),cv2.DIST_L2,5))/3+1,0,1)*(yy<800)
        if p in('top','bangs','horns') and not(p=='top' and i>10): cut=cut*np.clip((1000-yy)/20,0,1)*(np.clip((yy-335)/50,0,1) if n=='g_soft' else 1)
        if n=='g_soft': # thin strands: every gap between them stays open
            im=load(n);q=hue(im)*(im[...,2]>im[...,0]+12);w=np.clip((yy-400)/40,0,1)*np.clip((105-np.abs(xx-CX))/40,0,1);along=lambda z:cv2.GaussianBlur(z.astype(f),(0,0),sigmaX=.8,sigmaY=9)*w+blur(z,.7)*(1-w)
            q=along(q);l=along(lum(im));a=np.clip((q-.35)/.24,0,1)*blur(cv2.dilate(big(q>.24,200).astype(np.uint8),EL(3)),.7)*cut;im=np.dstack([l*w+lum(im)*(1-w)]*3);g=even(lum(im),a);s(k,tone(g,np.median(g[a>.9]),.8),a);return r
        g,a,im,c=hair(n,cut,*((.05,.38) if n in('be_stubble','t_buzz') else ()));s(k,g,a)
        if n=='k_braid': c=c*(yy>1190)
        if n in('k_locs','k_braid','s_single','be_braid') and i!=9: s(k+'_c',im,c)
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
    elif p=='blush':
        q=np.zeros_like(xx)
        for z in(-1,1):
            u=(xx-(CX+z*112));v=(yy-706);c,t=np.cos(z*-.45),np.sin(z*-.45);q+=np.exp(-((u*c+v*t)/62)**2-((v*c-u*t)/34)**2)
        q+=.32*np.exp(-((xx-CX)/30)**2-((yy-712)/20)**2);rs=np.random.RandomState(3);nz=blur(rs.randn(1280,1280),1.4);nz/=nz.std();s(k,np.full_like(q,128),q*.62*(1+.10*nz))
    elif p=='scar': s(k,*scar(n))
    elif p=='earrings': s(k,*thing(n,(np.abs(xx-CX)>168)&(yy>590)&(yy<885),least=25,gap=60),q=88)
    elif p=='neckwear': s(k,*necklace(n),q=88)
    elif p=='hairpiece': s(k,*thing(n,(yy<640)&((yy<555)|(np.abs(xx-CX)>172)),gap=300),q=88)
    elif p=='eyewear':
        im,a=thing(n,yy<800,lo=.05,hi=.2,gap=60)
        if n!='w_patch': # thin wire: skin shows through the paint, so the gold is laid on again
            q=load(n);a=np.clip((hue(q)-.10)/.14,0,1)*(yy<800);a=np.clip(blur(big(a>.3,30)*a,.7)*1.35,0,1);im=f([52,132,190])[None,None]*(np.clip(lum(q)/135,.45,1.35)[...,None])
        s(k,im,a,q=90)
    elif p=='piercing':
        x,y,w=dict(Septum=(639,719,28),Lip=(685,785,34),Stud=(671,681,16),Bar=(772,552,34))[n];s(k,*thing('p_all',np.hypot(xx-x,yy-y)<w,lo=.08,hi=.25,least=8,gap=30),q=90)
    elif p=='cloth': s(k,*garment(n,solid(load('base'))),q=86)
    return r
PARTS=dict(head=[('Head','x')],neck=list(zip(('Sloped','Rounded','Square','Broad','Angular','Stout, muscular','Stout, soft'),NECK)),
 ears=list(zip(('Human','Small point','Elf','Long elf','Drooping','Upswept'),'base ear_point ear_elf ear_long ear_droop ear_up'.split())),
 eyes=list(zip(('Almond','Winged','Hooded','Doe','Sly','Tired','Soft','Smoky','Gentle','Wide','Narrow','Wise'),'base f1 f2 f3 f4 f5 f6 f7 f8 e_round e_narrow e_old'.split())),
 brows=list(zip(('Arched','Natural','Thin','Angled','Bushy','Soft','Fierce','Worried'),'f1 f2 f3 f4 f5 f6 f7 f8'.split())),
 nose=list(zip(('Straight','Upturned','Classic','Button','Narrow','Large','Broad','Flat','Hooked'),'base f1 f2 f3 f4 f5 f6 f7 f8'.split())),
 mouth=list(zip(('Calm','Soft smile','Solemn','Pout','Smirk','Warm smile','Full','Stern','Parted','Grin','Fox teeth','One fang','Upper fangs','Vampire','Lower fangs','Small tusks','Big tusks','Demon','Sharp teeth'),'base f1 f2 f3 f4 f5 f6 f7 f8 m_smile m_fox m_one m_upper m_vampire m_lower m_half m_tusk m_demon m_shark'.split())),
 top=list(zip(('Middle part','Side sweep','Slicked back','High bun','Windswept','Afro','Mohawk','Cornrows','Locs','Buzz cut','Long straight','Long wavy','Long curls','Long locs','Side braid','Ponytail'),HAIR['top'])),
 bangs=list(zip(('Blunt','Curtain','Side-swept','Choppy','Curly','Soft'),HAIR['bangs'])),
 sides=list(zip(('Wavy strands','Straight locks','Twin braids','Beaded braid'),HAIR['sides'])),
 beard=list(zip(('Stubble','Moustache','Goatee','Short beard','Long beard','Braided beard'),HAIR['beard'])),
 horns=list(zip(('Nubs','Swept','Tall','Ram','Broken','Antlers'),HAIR['horns'])),
 detail=[('Freckles','d_freckles'),('Blush','x'),('Scales','d_scales'),('Vitiligo','d_vitiligo'),('Stone cracks','d_stone')],
 mark=list(zip(('Leaves','War paint','Clan lines','Moon','Runes'),'k1_leaves k2_paint k3_clan k4_moon k5_runes'.split())),
 scar=list(zip(('Brow scar','Claw marks','Stitches'),'r_brow r_claw r_stitch'.split())),
 earrings=list(zip(('Hoops','Moon and star','Emeralds','Studs and cuff'),'f1 f2 f3 f4'.split())),
 neckwear=list(zip(('Fang','Sun','Emerald collar','Amber cord','Sapphire choker','Leather choker'),'f1 f2 f3 f5 f4 f6'.split())),
 hairpiece=list(zip(('Circlet','Crown','Flowers','Laurel'),'h_circlet h_crown h_flowers h_laurel'.split())),
 eyewear=list(zip(('Glasses','Patch','Monocle'),'w_glasses w_patch w_monocle'.split())),
 piercing=list(zip(('Septum ring','Lip ring','Nose stud','Brow bar'),('Septum','Lip','Stud','Bar'))),
 cloth=list(zip(('Robe','Shirt and vest','Noble coat','Cloak','Leather armor','Fur and chain','Plate armor'),'c_robe c_shirt c_noble c_cloak a_leather a_fur a_plate'.split())))
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);P,h,h0,_=shell();np.savez(f'{OUT}/shell.npz',P=P,h=h,g=h0)
    J=[('blush' if n=='Blush' else p,i+1,s) for p,L in PARTS.items() for i,(n,s) in enumerate(L)];only=os.environ.get('ONLY')
    if only: J=[j for j in J if j[0] in only.split()]
    cv2.setNumThreads(1)
    old=json.load(open(OUT+'/box.json')) if only else {}
    with Pool(4) as ex:
        for r in ex.map(job,J): old.update(r)
    if 'blush2' in old: old['detail2']=old.pop('blush2');os.replace(OUT+'/blush2.webp',OUT+'/detail2.webp')
    old['fit']=fit(h)
    json.dump(old,open(OUT+'/box.json','w'))
    # the dragons and halos have their own art and stay as they are
    HERE=os.path.dirname(os.path.abspath(__file__));t=open(os.environ.get('PARTS',HERE+'/parts.js')).read();gr=lambda k:json.loads(t[t.index(k+'=')+len(k)+1:].split('\n')[0].rstrip(',;'))
    op,ob=gr('PARTS'),gr('BOX');bx={k:v for k,v in ob.items() if k.startswith(('dragon','aura'))};ex={'eye':{},'wide':{},'root':{}}
    ft=old['fit']
    for k,v in old.items():
        if k=='fit': continue
        e=next((e for e in ex if k.startswith(e) and k[len(e):len(e)+4] in('eyes','topt','horn') or k.startswith(e+'top')),None)
        if e: ex[e][int(''.join(c for c in k if c.isdigit()))]=v
        else: bx[k]=v
    names={p:[n for n,_ in L] for p,L in PARTS.items()};names['head']=['Oval','Round','Square','Long','Heart','Diamond']
    for k in('iris','aura','dragon','dhorns'): names[k]=op[k]
    d=lambda v:json.dumps(v,separators=(',',':'))
    open(OUT+'/parts.js','w').write('// made by human.py\nconst PARTS='+d(names)+',\n  BOX='+d(bx)+',\n  EYES='+d(ex['eye'])+',\n  WIDE='+d(ex['wide'])+',\n  ROOT='+d(ex['root'])+',\n  FIT='+d(ft)+';\n')
