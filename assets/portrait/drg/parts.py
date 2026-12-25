# Makes the dragonborn pieces. Copy this folder to dr/ beside human.py, run dr/parts.py, then dr/install.py <assets/portrait>, and copy dr/out/*.webp there.
import sys,os
from sweep import *
from concurrent.futures import ProcessPoolExecutor as Pool
crop=lambda s,a,b:cv2.resize(s[int(a*700):int(b*700)],(101,700),interpolation=cv2.INTER_AREA)
HORN={1:crop(long[1][0],.19,.97),2:crop(long[2][0],.03,.79)}
HEAD={h:np.clip(cv2.morphologyEx(mask(f'dragon{h}h0'),cv2.MORPH_CLOSE,EL(9)),0,1) for h in(1,2)}
V=lambda *p:np.array(p,float)
AT={1:dict(near=V(404,262),far=V(572,214),w=58,ridge=[(668,318),(628,250),(583,208),(520,196),(450,203),(380,214),(322,240),(284,276),(268,335),(270,400),(282,480),(290,560),(285,630)],jaw=V(392,488),under=[(395,540),(440,570),(500,588),(570,594),(640,612),(690,622),(736,622)],chin=V(715,612),nose=V(728,412),brow=V(512,322),mid=[(745,418),(708,372),(668,318)],eye=V(568,383),ear=V(330,330)),
    2:dict(near=V(410,312),far=V(560,276),w=54,ridge=[(690,345),(640,308),(580,280),(510,264),(440,280),(392,312),(354,356),(330,412),(315,480),(309,560),(312,640),(320,710)],jaw=V(400,478),under=[(398,535),(430,572),(490,596),(560,618),(620,642),(665,658),(700,665),(730,655)],chin=V(702,655),nose=V(748,440),brow=V(520,372),mid=[(762,466),(735,410),(690,345)],eye=V(571,432),ear=V(345,430))}
def cells(h):
    """every scale of a painted head as its own number, the ink lines shared out between them"""
    fn=f'dr/cells{h}.npz'
    if os.path.exists(fn): q=np.load(fn);return q['L'],q['c']
    g=grey(f'dragon{h}h0');m=HEAD[h]>.5;b=blur(g,1.1);line=(b<blur(g,9)-6)|(b<58);line=cv2.morphologyEx(line.astype(np.uint8),cv2.MORPH_CLOSE,EL(3));d=cv2.distanceTransform(((line==0)&m).astype(np.uint8),cv2.DIST_L2,5)
    n,L,S,_=cv2.connectedComponentsWithStats((d>1.4).astype(np.uint8),connectivity=4);keep=S[:,4]>10;keep[0]=False;L=np.where(keep[L],L,0).astype(np.int32)
    w=np.dstack([np.clip(255-b*.0-line*255.,0,255).astype(np.uint8)]*3);L[~m]=n+1;L=cv2.watershed(w,L);L[L==-1]=0;L[L==n+1]=0
    k=np.bincount(L.ravel(),minlength=n+2);c=np.c_[np.bincount(L.ravel(),xx.ravel(),n+2),np.bincount(L.ravel(),yy.ravel(),n+2)]/np.maximum(k,1)[:,None];c[0]=-999;np.savez(fn,L=L,c=c);return L,c
def scales(h):
    """finer than cells: every small scale, and big plates in a few pieces"""
    fn=f'dr/scales{h}.npz'
    if os.path.exists(fn): q=np.load(fn);return q['L'],q['c']
    g=grey(f'dragon{h}h0');m=HEAD[h]>.5;b=blur(g,1.);v=blur(g,1.8)-blur(g,9);top=(cv2.dilate(v,EL(11))==v)&m&(v>0);n,L=cv2.connectedComponents(top.astype(np.uint8));L=L.astype(np.int32);L[~m]=n+1
    L=cv2.watershed(np.dstack([(255-b).clip(0,255).astype(np.uint8)]*3),L);L[(L==-1)|(L==n+1)]=0;k=np.bincount(L.ravel(),minlength=n+2);c=np.c_[np.bincount(L.ravel(),xx.ravel(),n+2),np.bincount(L.ravel(),yy.ravel(),n+2)]/np.maximum(k,1)[:,None];c[0]=-999;np.savez(fn,L=L,c=c);return L,c
def ofscale(h,F,soft=.9,by=None):
    """the scales for which F(x,y of the middle) holds, as a mask"""
    L,c=(by or cells)(h);on=F(c[:,0],c[:,1])&(c[:,0]>0);m=cv2.morphologyEx(on[L].astype(np.uint8),cv2.MORPH_CLOSE,EL(5));return blur(m,soft)
inside=lambda P:lambda x,y:np.array([cv2.pointPolygonTest(np.float32(P),(float(a),float(b)),False)>=0 for a,b in zip(x,y)])
def tuck(G,A,O,clean=1):
    """lets the scales O lie over a piece: one clean edge, no crumbs, an ink line and a little shade where they meet"""
    o=(O>.5).astype(np.uint8)
    if clean: o=cv2.morphologyEx(cv2.morphologyEx(o,cv2.MORPH_OPEN,EL(9)),cv2.MORPH_CLOSE,EL(13))
    n,L,S,_=cv2.connectedComponentsWithStats(((A>.4)&(o==0)).astype(np.uint8));m0,M,T,_=cv2.connectedComponentsWithStats((A>.4).astype(np.uint8))
    for i in range(1,n): # a crumb is what's cut off from a bigger rest of the same piece
        q=L==i;w=M==np.bincount(M[q]).argmax()
        if S[i,4]<.3*np.count_nonzero(w&(o==0)): o[q]=1
    if clean: r=((A>.4)&(o==0)).astype(np.uint8);r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_CLOSE,EL(31)),cv2.MORPH_OPEN,EL(5));o[(A>.4)&(r>0)]=0 # no notches
    for i in range(5*clean): o=(blur(o.astype(np.float32),2.2)>.5).astype(np.uint8)
    d=cv2.distanceTransform(1-o,cv2.DIST_L2,5);k=1-blur(o.astype(np.float32),.8)
    return G*(1-.35*np.exp(-d/9))*(1-.8*np.clip((3.2-d)/1.6,0,1)),A*k
class Part:
    def __init__(s,h): s.h,s.back,s.front,s.at=h,Page(),Page(),AT[h];s.over=s.jaw=None;s.far=Page()
    def save(s,n):
        g,a=s.far.done();more=[write(n+'f',g,a*(1-HEAD[s.h]))] if a.max()>0 else []
        g,a=s.back.done();a=a*(1-HEAD[s.h]);G,A=s.front.done();G,A=tuck(G,A,ofscale(s.h,s.over)*HEAD[s.h]) if s.over is not None else tuck(G,A,s.jaw,0) if s.jaw is not None else (G,A);o=a+A*(1-0);k=A+a*(1-A);g=(G*A+g*a*(1-A))/np.maximum(k,1e-3)
        return [write(n,g,k)]+more
rel=lambda o,P,k=1.:[tuple(o+np.array(p)*k) for p in P]
taper=lambda w,e=.75:[w*((1-t)**e*.985+.015) for t in np.linspace(0,1,14)]
def root(p,P,w):
    """the scales round the foot of a horn lie over it"""
    P=np.array(P,float);d=P[1]-P[0];d/=np.hypot(*d);o=p.at['near']+P[0]-d*w*.12;p.over=lambda x,y:((np.abs((x-o[0])*d[0]+(y-o[1])*d[1])<w*.30)|(((x-o[0])*d[0]+(y-o[1])*d[1])<0))&(np.hypot(x-o[0],y-o[1])<w*1.5)
def pair(p,P,w=1.,k=.86,far=None,end=None,flip=0,W=None):
    """the far horn behind the head, the near one in front"""
    a=p.at;s=HORN[p.h];w=a['w']*w;W=W or taper(1.)
    p.far.sweep(s,rel(a['far'],far or P,k),[v*w*k for v in W],flip=flip,dim=.86)
    p.front.sweep(s,rel(a['near'],P),[v*w for v in W],flip=flip,end=end);root(p,P,w)
def h_up(p): pair(p,[(8,8),(-46,-52),(-72,-120),(-56,-190),(-10,-246)],.86)
def h_swept(p): pair(p,[(8,4),(-70,-34),(-160,-26),(-246,20),(-318,92),(-352,150)],1.,far=[(8,4),(-60,-60),(-150,-84),(-250,-66),(-330,-14)],k=.9)
def h_bull(p): pair(p,[(8,6),(-70,-16),(-134,-62),(-146,-134),(-104,-196),(-40,-226)],.95,far=[(0,10),(58,-22),(106,-66),(112,-124),(78,-172),(36,-190)],k=.85)
def h_droop(p): pair(p,[(8,0),(-70,-52),(-156,-46),(-212,30),(-222,130),(-190,222),(-140,276)],1.05,far=[(0,10),(80,-20),(150,20),(182,100),(176,170)],k=.72)
def h_broken(p):
    P=[(8,6),(-74,-40),(-180,-52),(-280,-104),(-350,-190)];a=p.at;s=HORN[p.h];p.far.sweep(s,rel(a['far'],P,.86),[v*a['w']*.86 for v in taper(1.)],dim=.86);p.front.sweep(s,rel(a['near'],P),[v*a['w'] for v in taper(1.)],end=.42);root(p,P,a['w'])
def h_nubs(p): pair(p,[(6,8),(-24,-26),(-58,-62),(-86,-104)],.82,k=.85,W=taper(1.,.6))
def h_four(p):
    a=p.at;s=HORN[p.h];o=a['ear']+V(34,30);p.back.sweep(s,rel(a['ear'],[(40,20),(-30,18),(-110,34),(-180,78),(-222,140)]),[v*30 for v in taper(1.)]);pair(p,[(8,8),(-46,-52),(-90,-116),(-100,-184),(-78,-240)],.8)
def h_spiral(p):
    t=np.linspace(0,1,13);P=[(8-215*q+0,6-215*q) for q in t];P=[(x+(-.7)*np.sin(q*15)*26*(1-q*.55)*min(1,q*5),y+.7*np.sin(q*15)*26*(1-q*.55)*min(1,q*5)) for (x,y),q in zip(P,t)];P=[(x*.78,y*1.08) for x,y in P];pair(p,P,.72)
def h_branch(p):
    a=p.at;s=HORN[p.h];tip=crop(s,.35,1)
    for pg,o,k,d in((p.far,a['far'],.84,.86),(p.front,a['near'],1.,1.)):
        M=[(8,6),(-60,-48),(-140,-82),(-214,-134),(-254,-212)]
        for q,P in((.30,[(-62,-50),(-54,-98),(-26,-142)]),(.5,[(-126,-78),(-122,-132),(-92,-182)]),(.72,[(-196,-118),(-250,-122),(-300,-104)])): pg.sweep(tip,rel(o,P,k),[v*17*k for v in taper(1.)],dim=d)
        pg.sweep(s,rel(o,M,k),[v*a['w']*.78*k for v in taper(1.,.62)],dim=d)
    root(p,[(8,6),(-60,-48)],a['w']*.78)
def along(P,n,a=0.,b=1.):
    C=spline(P,300);N=normals(C);T=np.gradient(C,axis=0);T/=np.hypot(*T.T)[:,None]
    for u in np.linspace(a,b,n): i=int(u*299);yield u,C[i],N[i],T[i]
def ridge(p,n,size,strip,w,lean,a=0.,b=1.,bend=.25,front=.36,peak=.4):
    """a row of blades from the brow over the skull to the nape"""
    L=list(along(p.at['ridge'],n,a,b))[::-1]
    for u,c,N,T in L:
        k=size*np.exp(-((u-peak)/.42)**2)*(1+.12*np.sin(u*57));d=-N if (N@V(-.3,-1))<0 else N;d=d+T*lean;d/=np.hypot(*d);c=c-d*10;e=c+d*k;m=(c+e)/2-T*k*bend*.5;pg=p.front if u<front else p.back
        e[1]=max(e[1],14);pg.sweep(strip,[c,m,e],[v*w*(k/size)**.6 for v in taper(1.,.7)],flip=1)
def c_spikes(p): ridge(p,13,86,crop(HORN[p.h],.4,1),17,.55)
def c_leaves(p):
    for q,(n,s,w,l,a,b) in enumerate(((9,132,27,.95,.12,1.),(8,104,24,.5,.06,.9),(7,74,20,.8,0,.7))): ridge(p,n,s,LEAF,w,l,a,b,.12)
def c_plates(p): ridge(p,8,92,LEAF,38,.25,.02,1.,.0)
def shade_fan(pg,O,T,dark=0,scal=.13,cut=.0):
    """webbing between spines: O their roots, T their tips"""
    for i in range(len(T)-1)[::-1]:
        o1,o2,a,b=[np.array(q,float) for q in(O[i],O[i+1],T[i],T[i+1])];m=(a+b)/2;c=(o1+o2)/2;m2=m+(c-m)*scal*2;t=np.linspace(0,1,24)[:,None];a2=a+(o1-a)*.07;b2=b+(o2-b)*.07;E=(1-t)**2*a2+2*(1-t)*t*m2+t*t*b2
        Q=np.r_[[o1],E,[o2]];q=np.zeros((1024*Z,1024*Z),np.uint8);cv2.fillPoly(q,[np.int32(np.round(Q*Z*16))],255,cv2.LINE_AA,4);x,y,w,h=cv2.boundingRect(np.int32(Q*Z));x-=6;y-=6;w+=12;h+=12;x=max(x,0);y=max(y,0);al=q[y:y+h,x:x+w].astype(f)/255;Y,X=np.mgrid[y:y+al.shape[0],x:x+al.shape[1]].astype(f)/Z
        ln=lambda P,Q_:np.abs((X-P[0])*(Q_[1]-P[1])-(Y-P[1])*(Q_[0]-P[0]))/np.hypot(*(Q_-P));d1,d2=ln(o1,a),ln(o2,b);v=d1/(d1+d2+1e-3);r=np.hypot(X-c[0],Y-c[1])/np.hypot(*(m-c))
        n=cv2.GaussianBlur(R.normal(0,1,al.shape).astype(f),(0,0),2.2);n/=n.std();g=112-dark+30*np.cos(v*np.pi)+16*(r-.5)+5*n
        # folds that run out from the root, and a few veins
        g-=20*np.exp(-((v-.5-.05*np.sin(r*5))/.035)**2)*np.clip(r*1.6-.2,0,1);g-=11*np.exp(-((v-.27)/.03)**2)*np.clip(r*2-.9,0,1);g-=11*np.exp(-((v-.75)/.03)**2)*np.clip(r*2-.9,0,1)
        g=g-30*np.exp(-(r/.35)**2);D=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)/Z;k=np.clip((2.2-D)/1.1,0,1);g=g*(1-k)+28*k;pg.lay(g,al,y,x)
def c_sail(p):
    L=list(along(p.at['ridge'],11,.0,.98));O=[];T=[]
    for u,c,N,T_ in L:
        k=132*np.exp(-((u-.45)/.4)**2)+12;d=-N if (N@V(-.3,-1))<0 else N;d=d+T_*.6;d/=np.hypot(*d);O.append(c-d*12);e=c+d*k;e[1]=max(e[1],16);T.append(e)
    i=4
    for pg,a,b in((p.back,3,11),(p.front,0,4)):
        shade_fan(pg,O[a:b],T[a:b])
        for o,t in list(zip(O[a:b],T[a:b]))[::-1]: pg.sweep(LEAF,[o,(o+t)/2,t+(t-o)*.06],[v*6.5 for v in taper(1.,.5)],flip=1)
def strands(pg,roots,n,length,seed=3,wide=1.5):
    q=np.random.default_rng(seed);H=[]
    for _ in range(n):
        u=q.random();c,d,T,k=roots(u);l=length*k*q.uniform(.6,1.1);s=np.clip(q.normal(0,.13),-.2,.2);d=V(d[0]*np.cos(s)-d[1]*np.sin(s),d[0]*np.sin(s)+d[1]*np.cos(s));e=c+d*l+T*l*q.uniform(.25,.5);H.append((q.random()+.8*u,[c+q.normal(0,4,2),c+d*l*.55,e],np.clip(q.normal(118,24),50,200),q.uniform(.7,1.3)))
    g=pg.g;a=pg.a
    for _,P,v,w in sorted(H,key=lambda z:-z[0]):
        C=np.int32(spline(P,18)*Z*16)
        for i in range(17):
            th=max(1,int(round(Z*wide*w*(1.5-1.3*i/17)*1.3)));col=float(np.clip(v-34*np.exp(-(i/4)**2)+18*np.exp(-((i-9)/3)**2),30,210));cv2.line(g,tuple(map(int,C[i])),tuple(map(int,C[i+1])),col,th,cv2.LINE_AA,4);cv2.line(a,tuple(map(int,C[i])),tuple(map(int,C[i+1])),1.,th,cv2.LINE_AA,4)
def rim(pg):
    A=(pg.a>.5).astype(np.uint8);k=blur(cv2.dilate(A,EL(5)),.8);m=k>pg.a;pg.g=np.where(pg.a>.02,pg.g,34);pg.g=np.where(m,pg.g*pg.a+34*(1-pg.a),pg.g).astype(f);pg.a=np.maximum(pg.a,k)
def c_mane(p):
    C=spline(p.at['ridge'],300);N=normals(C);T=np.gradient(C,axis=0);T/=np.hypot(*T.T)[:,None]
    def at(a,b):
        def r(u):
            u=a+(b-a)*u;i=int(u*299);d=-N[i] if (N[i]@V(-.3,-1))<0 else N[i];d=d+T[i]*.5;return C[i]-d*8,d/np.hypot(*d),T[i],1.15*np.exp(-((u-.42)/.5)**2)
        return r
    strands(p.back,at(.3,1),900,104);strands(p.front,at(.0,.36),420,96,4);rim(p.back);rim(p.front)
# ---- cheeks, chin, nose and brow
def face(p): j=p.at['jaw'];p.over=inside([j+V(30,-130),j+V(22,-60),j+V(18,0),j+V(40,70),j+V(300,150),j+V(400,0),j+V(300,-200),j+V(120,-200)])
EDGE={1:[(395,535),(400,545),(425,547),(418,558),(440,566),(455,562),(443,578),(455,584),(478,576),(482,588),(500,588),(503,596),(512,597),(530,588),(541,596),(560,596),(570,588),(578,600),(592,600),(604,594),(625,610)],2:[(388,537),(420,530),(430,545),(408,562),(440,556),(452,566),(440,585),(470,577),(470,598),(500,588),(505,603),(520,603),(520,613),(545,602),(553,622),(572,624),(590,622),(594,638),(615,632),(622,642),(637,650)]}
def jawline(p):
    """what hangs from the jaw comes out from under it"""
    E=EDGE[p.h];x,y=E[-1];o=cv2.fillPoly(np.zeros((1024,1024),np.uint8),[np.int32(E+[(x,300),(E[0][0],300)])],1);o[300:y+34,x:]=1;p.jaw=o*mask(f'dragon{p.h}h0')
def fan(p,O,T,w=6.,z='front',**k):
    pg=getattr(p,z);O=[V(*o) for o in O];T=[V(*t) for t in T];shade_fan(pg,O,T,**k)
    for o,t in zip(O,T): pg.sweep(LEAF,[o,(o+t)/2,t+(t-o)*.07],[v*w for v in taper(1.,.5)],flip=1)
def k_fins(p):
    j=p.at['jaw'];face(p);fan(p,[j+V(34,-96),j+V(24,-62),j+V(18,-26),j+V(20,10),j+V(30,46)],[j+V(-126,-196),j+V(-182,-112),j+V(-190,-16),j+V(-148,76),j+V(-72,132)],7.)
    h=p.at['brow'];O=[(690,300),(700,330),(712,362)] if p.h==1 else [(690,350),(706,380),(722,410)];fan(p,O,[V(*O[0])+V(62,-112),V(*O[1])+V(98,-62),V(*O[2])+V(92,-4)],5.,'back',dark=14)
def k_spikes(p):
    j=p.at['jaw'];face(p);s=crop(HORN[p.h],.3,1)
    for o,e,w in(((40,-104),(-70,-176),15),((30,-66),(-108,-108),18),((22,-24),(-118,-30),19),((24,18),(-98,46),17),((40,54),(-52,104),14)): o=j+V(*o);e=j+V(*e);p.front.sweep(s,[o,(o+e)/2+V(0,8),e],[v*w for v in taper(1.)])
def k_leaves(p):
    j=p.at['jaw'];face(p)
    for k,q in enumerate((1.,.78,.56)):
        for i,a in enumerate(np.linspace(118,238,7)+k*9): a=np.radians(a);d=V(np.cos(a),np.sin(a)*-1 if 0 else np.sin(a));d=V(np.cos(a),-np.sin(a)*-1);o=j+V(44,-26)+d*V(22,64);e=o+V(np.cos(a)*1.1-.35,np.sin(a)*.9)*118*q*(1-.1*abs(i-3)/3);p.front.sweep(LEAF,[o,(o+e)/2+V(0,-6),e],[v*17*q for v in taper(1.,.6)],flip=1)
def k_tusks(p):
    j=p.at['jaw'];s=HORN[p.h];p.front.sweep(s,rel(j,[(60,14),(0,44),(-74,52),(-146,22),(-190,-44)]),[v*31 for v in taper(1.)]);face(p)
def under(p,n,a,b): return along(p.at['under'],n,a,b)
def n_spikes(p):
    jawline(p)
    s=crop(HORN[p.h],.3,1)
    for (u,c,N,T),l in zip(under(p,6,.5,.97),(40,54,66,78,92,74)): e=c+V(-.22,1)*l;p.front.sweep(s,[c-V(0,12),(c+e)/2+V(5,0),e],[v*(8+l*.09) for v in taper(1.)])
def n_barbels(p):
    jawline(p)
    for i,(x,l) in enumerate(((-80,150),(-4,190),(-42,220))): U=np.array(p.at['under'],float);x+=p.at['chin'][0]+10;o=V(x,np.interp(x,U[:,0],U[:,1])-16);p.front.sweep(LEAF,rel(o,[(0,0),(-6,l*.3),(12,l*.6),(-8,l*.85),(-30,l)]),[v*11 for v in taper(1.,.8)],flip=1)
def n_horn(p):
    jawline(p);c=V(*((702,622) if p.h==1 else (702,664)));p.front.sweep(HORN[p.h],rel(c,[(-8,-34),(0,34),(26,84),(72,112)]),[v*31 for v in taper(1.)])
def n_beard(p):
    jawline(p)
    C=spline(p.at['under'],300)
    def r(u): u=.5+.47*u;c=C[int(u*299)];return c-V(0,9),V(-.2,1.),V(.04,0),.35+.85*np.exp(-((u-.84)/.15)**2)
    strands(p.front,r,760,128,9,1.5);rim(p.front)
def n_leaves(p):
    jawline(p)
    for q,n,l in((1.,6,96),(.7,5,64)):
        for (u,c,N,T) in under(p,n,.42,.96): e=c+V(-.38,1)*l*(.7+.4*u);p.front.sweep(LEAF,[c-V(0,12),(c+e)/2+V(6,0),e],[v*15*q for v in taper(1.,.6)],flip=1)
def n_fin(p):
    jawline(p)
    P=list(under(p,6,.36,.97));fan(p,[c-V(0,10) for _,c,_,_ in P],[c+V(-.3,1)*l for (_,c,_,_),l in zip(P,(34,62,88,104,100,66))],5.)
def b_nose(p): o=p.at['nose'];p.front.sweep(HORN[p.h],rel(o,[(-14,14),(8,-36),(6,-88),(-20,-136)]),[v*25 for v in taper(1.)])
def b_twin(p):
    o=p.at['nose'];s=HORN[p.h];m=[V(*q) for q in p.at['mid']]
    p.front.sweep(s,rel(m[2]*.55+m[1]*.45,[(-10,14),(4,-34),(-6,-80),(-34,-118)]),[v*21 for v in taper(1.)]);b_nose(p)
def b_brow(p):
    Q=[]
    s=crop(HORN[p.h],.2,1);b=p.at['brow'];L=[(-92,-14,74,14),(-50,-14,92,17),(-4,-8,104,19),(44,12,84,16)] if p.h==1 else [(-84,18,70,14),(-44,0,90,17),(2,-2,102,19),(48,14,82,16)]
    for x,y,l,w in L: o=b+V(x,y);Q.append(o+V(5,7));e=o+V(-.62,-.78)*l;p.front.sweep(s,[o+V(6,8),(o+e)/2+V(-5,5),e],[v*w for v in taper(1.)])
    p.over=lambda x,y:np.any([(np.hypot(x-q[0],y-q[1])<24)&((x-q[0])*.62+(y-q[1])*.78>-7) for q in Q],0)
def b_bridge(p):
    s=crop(HORN[p.h],.35,1);P=[V(*q) for q in p.at['mid']]
    for (u,c,N,T),l in list(zip(along(P,6),(30,40,48,56,62,66)))[::-1]: d=N if N[1]<0 else -N;d=d+T*.45;d/=np.hypot(*d);p.front.sweep(s,[c-d*9,c+d*l*.5,c+d*l],[v*(6+l*.13) for v in taper(1.)])
# ---- markings: whole scales take the second colour
def near_line(P,w):
    C=spline(P,120);return lambda x,y:np.hypot(x[:,None]-C[None,:,0],y[:,None]-C[None,:,1]).min(1)<w
fine=lambda h,F:ofscale(h,F,.9,scales)
def mark(kind,h):
    a=AT[h];q=np.random.default_rng(4);L,c=scales(h);n=len(c);rnd=q.random(n);e=a['eye'];ridge_=spline(a['ridge'],200);top=lambda x,y:np.hypot(x[:,None]-ridge_[None,:,0],y[:,None]-ridge_[None,:,1]).min(1)
    if kind=='mask':
        P=[e+V(*o) for o in((-190,-24),(-120,-52),(-40,-40),(30,-34),(96,8),(120,46),(70,40),(20,44),(-50,52),(-120,30))];return fine(h,inside(P))
    if kind=='stripes':
        S=[]
        for u,p0,N,T in along(a['ridge'],9,.08,.97): d=N if N@V(.5,.8)>0 else -N;S.append(near_line([p0-d*10,p0+d*70-T*8,p0+d*(150-40*abs(u-.5))+T*18],13))
        return fine(h,lambda x,y:np.any([s_(x,y) for s_ in S],0)&~(np.hypot(x-e[0],y-e[1])<52))
    if kind=='dapple': return fine(h,lambda x,y:(rnd<np.where(y<e[1]+30,.30,.20))&(np.hypot(x-e[0],y-e[1])>40))
    if kind=='ombre': return fine(h,lambda x,y:rnd<np.clip(1.25-top(x,y)/95,0,1))
    if kind=='belly':
        P=[(425,600),(600,600),(612,690),(585,800),(590,900),(620,1030),(400,1030),(405,850),(425,700)] if h==1 else [(470,618),(560,632),(610,660),(612,720),(580,860),(560,1030),(430,1030),(440,860),(432,720)]
        J=a['under'];M=inside([J[0],*J,(790,560),(770,540),(640,555),(520,535)] if h==1 else [J[0],*J,(770,610),(765,590),(660,592),(560,560),(470,530)]);I=inside(P);return fine(h,lambda x,y:I(x,y)|M(x,y))
    if kind=='blaze':
        m=[V(*o) for o in a['mid']];B=[m[0]+V(4,20),*m]+[V(*o) for o in a['ridge'][1:5]];N1=near_line(B,34);return fine(h,N1)
    if kind=='tears':
        A1=near_line([e+V(-14,24),e+V(-22,80),e+V(-60,130)],14);A2=near_line([e+V(26,24),e+V(44,62),e+V(40,110)],10);A3=near_line([e+V(-50,14),e+V(-110,44),e+V(-140,90)],11);return fine(h,lambda x,y:A1(x,y)|A2(x,y)|A3(x,y))
    if kind=='veins': # colour in the grooves between the scales, strongest round the brow and down the neck
        g=grey(f'dragon{h}h0');v=np.clip((blur(g,7)-blur(g,.9)-4)/18,0,1);n_=blur(q.normal(0,1,(1024,1024)),34);n_/=n_.std();return blur(v,.8)*np.clip(n_*1.1+.55,0,1)*(np.hypot(xx-e[0],yy-e[1])>34)*np.clip((cv2.distanceTransform((HEAD[h]>.5).astype(np.uint8),cv2.DIST_L2,5)-5)/5,0,1)
MARKS=(('Stripes','stripes'),('Mask','mask'),('Blaze','blaze'),('Dapple','dapple'),('Crown','ombre'),('Belly','belly'),('Tear lines','tears'),('Veins','veins'))
def scars(i,h):
    """old cuts: a pale ridge with a dark edge, grey as the other parts"""
    a=AT[h];e=a['eye'];pg=Page();S={0:[[e+V(-34,-96),e+V(-6,-30),e+V(6,36),e+V(-8,104)]],1:[[e+V(-150+q*34,20+q*9),e+V(-128+q*34,74+q*8),e+V(-118+q*34,132+q*3)] for q in range(3)],2:[[V(*a['mid'][0])+V(-34,-10),V(*a['mid'][0])+V(-52,34),V(*a['mid'][0])+V(-40,86)],[V(*a['mid'][1])+V(-34,6),V(*a['mid'][1])+V(-64,52),V(*a['mid'][1])+V(-60,96)]]}[i]
    for P in S: pg.sweep(SC,P,[1.4,4.6,5.6,4.4,1.],ink=1.4)
    g,k=pg.done();o=np.ones_like(k);d=np.hypot(xx-e[0],(yy-e[1])*1.2);k=k*np.clip((d-26)/6,0,1);return g,k
SC=np.repeat(np.interp(np.linspace(-1,1,101),[-1,-.3,.2,.6,1],[60,205,176,96,50])[None],700,0).astype(f)
PARTS=dict(dhorns=[('Long',0),('Curled',0),('Crown',0),('Upswept',h_up),('Swept back',h_swept),('Bull',h_bull),('Drooping',h_droop),('Broken',h_broken),('Nubs',h_nubs),('Four horns',h_four),('Spiral',h_spiral),('Branching',h_branch)],
 dcrest=[('Spikes',c_spikes),('Plates',c_plates),('Sail fin',c_sail),('Leafy frill',c_leaves),('Mane',c_mane)],
 dcheek=[('Fins',k_fins),('Spikes',k_spikes),('Leafy frill',k_leaves),('Jaw horns',k_tusks)],
 dchin=[('Spikes',n_spikes),('Barbels',n_barbels),('Chin horn',n_horn),('Beard',n_beard),('Leafy frill',n_leaves),('Fin',n_fin)],
 dbrow=[('Nose horn',b_nose),('Two nose horns',b_twin),('Brow spikes',b_brow),('Bridge spikes',b_bridge)],
 dmark=[(n,k) for n,k in MARKS],dscar=[('Eye scar',0),('Claw marks',1),('Muzzle cuts',2)])
def write(n,g,k):
    from PIL import Image;ys,xs=np.where(k>.012);x,y,r,b=xs.min(),ys.min(),xs.max()+1,ys.max()+1;q=np.dstack([g,g,g,k*255]).clip(0,255).astype(np.uint8)[y:b,x:r];Image.fromarray(q).save(f'dr/out/{n}.webp',quality=90,alpha_quality=90,method=5);return n,[int(v) for v in(x,y,r-x,b-y)]
def lifted(h,i):
    g=grey(f'dragon{h}h{i+1}');m=mask(f'dragon{h}h{i+1}_h');near=cv2.dilate((m>.5).astype(np.uint8),EL(9))>0;return g,np.maximum(m,blur(near&(g<62)&(page(f'dragon{h}h{i+1}')[...,3]>90),.6)).clip(0,1)
def job(j):
    k,i,h=j;n=f'dragon{h}_{k}{i+1}'
    if k=='dhorns' and i<3:
        g,a=lifted(h,i);P={(1,0):'top',(2,0):[(130,0),(180,90),(300,150),(395,228),(447,272),(452,300),(600,300),(600,0)],(1,1):[(493,90),(493,143),(515,160),(549,190),(552,230),(552,420),(760,420),(760,90)],(2,1):[(529,0),(529,600),(1000,600),(1000,0)]}.get((h,i))
        if not P: return [write(n,g,a)]
        if P=='top': c,L=cv2.connectedComponents((a>.1).astype(np.uint8));z=(L==np.bincount(L[60:200,300:420][a[60:200,300:420]>.9]).argmax()).astype(f) # the upper of two
        else: z=cv2.fillPoly(np.zeros((1024,1024),np.uint8),[np.int32(P)],1).astype(f)
        return [write(n,g,a*(1-z)),write(n+'f',g,a*z)]
    if k=='dmark': return [write(n,np.full((1024,1024),128,f),mark(PARTS[k][i][1],h)*HEAD[h])]
    if k=='dscar': return [write(n,*scars(i,h))]
    p=Part(h);PARTS[k][i][1](p);return p.save(f'dragon{h}_{k}{i+1}')
def view(k,h,box):
    S=cv2.imread('/dev/null');b=grey(f'dragon{h}h0');m=HEAD[h];o=[]
    for i,q in enumerate(PARTS[k]):
        if not q: continue
        n=f'dragon{h}_{k}{i+1}';im=cv2.imread(f'dr/out/{n}.webp',-1).astype(f);x,y,w,H=box[n];g=(b*m+215*(1-m))[...,None]*np.where(m[...,None]>.5,V(.5,.55,1.),V(.75,.95,1.));a=im[...,3:]/255;tc=V(.75,.75,.8) if k=='dhorns' else V(.6,.7,1.3);g[y:y+H,x:x+w]=g[y:y+H,x:x+w]*(1-a)+((b[y:y+H,x:x+w,None]*V(1.1,.9,.35)) if k=='dmark' else im[...,:1]*tc)*a;o.append(cv2.resize(g[:760].clip(0,255).astype(np.uint8),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
    return o
if __name__=='__main__':
    os.makedirs('dr/out',exist_ok=True);[(cells(h),scales(h)) for h in(1,2)];only=sys.argv[1:] or list(PARTS);J=[(k,i,h) for k in only for i,q in enumerate(PARTS[k]) if q for h in(1,2)];cv2.setNumThreads(1);bf='dr/out/box.json';box=json.load(open(bf)) if os.path.exists(bf) else {}
    with Pool(4) as ex: box.update(q for l in ex.map(job,J) for q in l)
    json.dump(box,open(bf,'w'))
    for k in only:
        o=view(k,1,box)+view(k,2,box);c=min(6,len(o)//2);o+=[o[0]*0]*(-len(o)%c);cv2.imwrite(f'dr/v_{k}.jpg',np.vstack([np.hstack(o[i:i+c]) for i in range(0,len(o),c)]))
    # what the page needs to know
    sys.argv=sys.argv[:1];sys.path.insert(0,'.');os.environ.setdefault('FACE','/home/user/DndCharacterCreation/portraitFace.js');import human as H
    base=np.load('hum/out/shell.npz')['h'];b=H.frame('base',base)[1];cut={}
    for h,lo in((1,650),(2,690)):
        t=cv2.warpAffine(HEAD[h].astype(f),f([[1/H.K,0,H.X0],[0,1/H.K,H.Y0]]),(1280,1280),borderMode=cv2.BORDER_REPLICATE);cut[f'd{h}']=[[[round(float(v),1) for v in(q[0]*H.K,(q[1]-H.Y0)*H.K,p[0]*H.K,(p[1]-H.Y0)*H.K)] for q,p in zip(*H.pairs(H.side(b,z,8,598),H.side(t,z,8,598,int(lo/H.K+H.Y0))))] for z in(-1,1)]
    json.dump(dict(names={k:[q[0] for q in L] for k,L in PARTS.items()},cut=cut),open('dr/out/meta.json','w'));print({k:[v[0][0],v[1][0]] for k,v in cut.items()})
