"""A dragon's head, sculpted as a distance field and lit like the rest of the set."""
import numpy as np,cv2,sys
f=np.float32
def V(*a): return np.array(a,f)
ln=lambda p:np.sqrt((p*p).sum(-1))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r): r=V(*r);q=(p-V(*c))/r;k=ln(q);return k*(k-1)/np.maximum(ln(q/r),1e-4)
def cap(p,a,b,ra,rb,sq=(1,1,1)):
    s=V(*sq);a,b=V(*a)*s,V(*b)*s;pa=p*s-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1);return (ln(pa-h[...,None]*ba)-(ra+(rb-ra)*h))/max(sq)
def chain(p,P,r0,r1,ridge=0):
    P=np.array(P,f);t=np.linspace(0,1,len(P));u=np.linspace(0,1,23);from scipy.interpolate import CubicSpline
    C=CubicSpline(t,P)(u).astype(f);d=None
    for i in range(22):
        x=cap(p,C[i],C[i+1],r0+(r1-r0)*u[i],r0+(r1-r0)*u[i+1]);d=x if d is None else np.minimum(d,x)
    return d
def box(p,c,h,r,taper=0,ax=2):
    """a rounded box that narrows towards +z"""
    q=p-V(*c);k=1-taper*np.clip((q[...,2]/h[2]+1)/2,0,1);a=np.stack([np.abs(q[...,0])-h[0]*k+r,np.abs(q[...,1])-h[1]*k+r,np.abs(q[...,2])-h[2]+r],-1)
    return ln(np.maximum(a,0))+np.minimum(a.max(-1),0)-r
def spike(p,a,d,L,r,bendy=.25):
    """a curved thorn: base a, direction d, length L"""
    a=V(*a);d=V(*d);d=d/ln(d);m=a+d*L*.55;e=a+d*L+V(0,bendy*L,-bendy*L*.6);x=cap(p,a,m,r,r*.55);return np.minimum(x,cap(p,m,e,r*.55,.004))
STY={
 'Horned':dict(horn=[[(.30,.50,-.10),(.42,.72,-.50),(.56,.90,-.92),(.66,1.12,-1.26),(.70,1.40,-1.48)]],r=(.135,.012),crest=.7),
 'Crested':dict(horn=[],r=(.1,.01),crest=1.25),
 'Ram-horned':dict(horn=[[(.32,.48,-.15),(.58,.74,-.48),(.94,.58,-.66),(1.0,.14,-.52),(.84,-.10,-.20),(.74,.02,.02)]],r=(.155,.03),crest=.75),
}
def field(p,st,part):
    q=p.copy();q[...,0]=np.abs(q[...,0])
    if part=='neck':
        d=cap(p,(0,.05,-.62),(0,-1.55,-.50),.52,.66);d=smin(d,ell(p,(0,-1.75,-.6),(1.3,.5,.7)),.35)
        m=np.clip((.33-np.abs(p[...,0]))/.05,0,1)*(p[...,2]>-.5);y=p[...,1]/.15;fr=y-np.floor(y);d=d-.04*m*(1-fr)**1.5
        for i in range(5): d=smin(d,spike(p,(0,.1-.3*i,-1.12),(0,.4,-1),.3,.09),.05)
        return d,np.zeros(d.shape,np.int8)
    c=st['crest']
    skull=ell(q,(0,.08,-.34),(.56,.52,.68))
    # a deep, blunt muzzle: flat top, straight sides
    up=box(q,(0,.055,.46),(.36,.25,.60),.13,.34);d=smin(skull,up,.16)
    d=smin(d,cap(q,(.0,.30,.02),(.0,.215,.90),.13,.085),.09)                 # bridge
    d=smin(d,ell(q,(.13,.14,1.0),(.105,.095,.12)),.05)                       # nostril mounds
    d=smax(d,-ell(q,(.165,.135,1.10),(.034,.045,.075)),.02)
    d=smin(d,cap(q,(0,-.10,1.05),(.20,-.115,1.01),.05,.055),.05)
    d=smin(d,cap(q,(.20,-.115,1.01),(.40,-.10,.22),.055,.075),.05)           # upper lip
    d=smin(d,ell(q,(.40,-.12,-.16),(.23,.32,.36)),.12)                        # jaw muscle
    d=smin(d,cap(q,(.27,.06,.62),(.48,.02,.10),.07,.10),.10)                  # cheekbone
    # socket under a heavy, angry brow
    d=smax(d,-ell(q,(.40,.235,.30),(.15,.085,.17)),.05)
    d=smin(d,cap(q,(.125,.285,.50),(.47,.475,-.02),.075,.115),.035)
    d=smin(d,ln(q-V(.355,.215,.30))-.118,.045)                              # lids, with a slanted slit between them
    w=q-V(.43,.212,.36);a_=np.array([.80,.0,-.60],f);b_=np.array([.60,0,.80],f);u=w@a_;v=w[...,1]-.34*u;d=smax(d,-(np.sqrt((u/.092)**2+(v/.036)**2+((w@b_)/.13)**2)-1)*.036,.010)
    d=smin(d,cap(q,(.17,.285,.47),(.50,.385,.02),.045,.075),.02)             # the brow hangs over the eye
    jaw=box(q,(0,-.30,.34),(.335,.165,.64),.12,.42);jaw=smin(jaw,ell(q,(.30,-.26,-.18),(.27,.24,.36)),.12)
    jaw=smin(jaw,cap(q,(.0,-.38,.86),(.0,-.44,.80),.10,.10),.08)
    jaw=smin(jaw,cap(q,(0,-.27,.80),(.12,-.265,.94),.125,.105),.07)
    jaw=smin(jaw,cap(q,(0,-.225,.985),(.17,-.225,.94),.09,.085),.05)
    # closed mouth: the lips meet in a line that climbs towards the cheek
    d2=smin(d,jaw,.012)
    g=None;L_=[(.0,-.155,1.10),(.17,-.165,1.05),(.265,-.185,.82),(.335,-.185,.52),(.42,-.13,.24),(.51,-.02,.06)]
    for a,b in zip(L_,L_[1:]): x=cap(q,a,b,.020,.020);g=x if g is None else np.minimum(g,x)
    d2=smax(d2,-g,.018)
    sp=None
    def add(*a):
        nonlocal sp;x=spike(q,*a);sp=x if sp is None else np.minimum(sp,x)
    # layered thorns: over the brow, down the cheek, along the jaw, a crest on top
    for a,dr,L,r in [((.44,.46,.08),(.5,.55,-.9),.24,.065),((.50,.42,-.12),(.7,.45,-1),.34,.08),((.40,.55,-.18),(.4,.8,-1),.36*c,.08),((.24,.58,-.02),(.2,.8,-.9),.24*c,.065),
                     ((.52,.22,-.30),(.9,.25,-1),.36,.08),((.55,.05,-.34),(1,0,-1),.38,.08),((.54,-.14,-.30),(1,-.25,-1),.34,.08),((.50,-.30,-.22),(.9,-.5,-1),.30,.075),
                     ((.36,-.38,-.02),(.6,-.9,-.7),.22,.06),((.27,-.40,.20),(.4,-1,-.5),.17,.055),((.22,-.39,.45),(.3,-1,-.4),.14,.05),((.11,-.36,.82),(.2,-1,-.1),.20,.05),((.0,-.38,.90),(0,-1,.05),.26,.06),
                     ((.46,.02,.02),(.8,-.1,-.8),.15,.05),((.45,-.16,.06),(.8,-.4,-.7),.14,.05),((.34,.60,-.42),(.35,.8,-1),.44*c,.09),((.50,.38,-.50),(.8,.4,-1),.42*c,.09),
                     ((0,.48,.18),(0,.8,-.8),.15*c,.05),((0,.58,-.05),(0,.9,-.8),.24*c,.065),((0,.62,-.30),(0,.9,-.9),.36*c,.08),((0,.58,-.58),(0,.8,-1),.44*c,.09),((.17,.33,.40),(.1,.8,-.7),.09,.04)]: add(a,dr,L,r)
    d2=smin(d2,sp,.03)
    m=np.where(sp<d2+.012,4,0).astype(np.int8)
    e=ln(q-V(.355,.215,.30))-.106
    m=np.where(e<d2,1,m);d2=np.minimum(d2,e)
    k=box(q,(0,-.19,.52),(.29,.07,.52),.05,.4);m=np.where(k<d2,5,m);d2=np.minimum(d2,k) # dark inside the mouth
    t=None
    for z,x,L,r in((1.03,.175,.105,.030),(.90,.235,.05,.02),(.76,.275,.065,.022),(.62,.31,.045,.018),(.48,.345,.05,.018)):
        k=cap(q,(x+.018,-.15,z),(x+.022,-.16-L,z+.01),r,.004);t=k if t is None else np.minimum(t,k)
    k=cap(q,(.245,-.24,.93),(.262,-.12,.945),.026,.004);t=np.minimum(t,k)
    m=np.where(t<d2,2,m);d2=np.minimum(d2,t)
    h=None
    for i,P in enumerate(st['horn']): x=chain(q,P,*st['r']);h=x if h is None else np.minimum(h,x)
    if h is not None: h=h+np.sin(ln(q-V(.3,.4,.2))*52)*.0035;m=np.where(h<d2,3,m);d2=np.minimum(d2,h)
    return d2,m
def voro(p,s,seed=0):
    s=np.broadcast_to(np.asarray(s,f),(p.shape[0],1));p=p/s;b=np.floor(p);d1=np.full(p.shape[0],9,f);d2=d1.copy();ii=np.zeros(p.shape[0],f);vv=np.zeros_like(p)
    for x in(-1,0,1):
        for y in(-1,0,1):
            for z in(-1,0,1):
                c=b+V(x,y,z);h=np.sin(c@np.array([[127.1,269.5,113.5],[311.7,183.3,271.9],[74.7,246.1,124.6]],f)+seed)*43758.5453;h=h-np.floor(h)
                w=p-(c+.18+.64*h);d=ln(w);n=d<d1;d2=np.where(n,d1,np.minimum(d2,d));ii=np.where(n,h[:,0],ii);vv=np.where(n[:,None],w,vv);d1=np.where(n,d,d1)
    return d1,d2-d1,ii,vv
def rot(yaw,pitch):
    a,b=np.radians(yaw),np.radians(pitch);Y=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]],f);X=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]],f);return (X@Y).astype(f)
def render(name,part,N=1024,yaw=40,pitch=9):
    st=STY[name];R=rot(yaw,pitch) if part=='head' else rot(yaw*.45,0);unit=N/1024*318;cx,cy=N*(464 if part=='head' else 505)/1024,N*(470 if part=='head' else 440)/1024
    yy,xx=np.mgrid[0:N,0:N].astype(f);X=(xx-cx)/unit;Y=-(yy-cy)/unit
    F=4.6 # perspective
    import paint as Z
    ro=V(0,0,F);rd=np.stack([X,Y,np.full_like(X,-F)],-1).reshape(-1,3);rd/=ln(rd)[:,None]
    t=np.full(N*N,F-1.9,f);live=np.arange(N*N);hit=np.zeros(N*N,bool);mat=np.zeros(N*N,np.int8)
    W=lambda P:P@R   # world -> head space
    for i in range(70):
        P=ro+rd[live]*t[live,None];d,m=field(W(P),st,part);t[live]+=d*.8;h=d<.0016;hit[live[h]]=True;mat[live[h]]=m[h]
        live=live[(~h)&(t[live]<F+2.2)]
        if not len(live): break
    I=np.where(hit)[0];P=ro+rd[I]*t[I,None];M=mat[I];Q=W(P)
    e=.0022;n=np.stack([field(W(P+V(*(e*np.eye(3)[k]))),st,part)[0]-field(W(P-V(*(e*np.eye(3)[k]))),st,part)[0] for k in range(3)],-1);n/=ln(n)[:,None]+1e-6
    ao=np.zeros(len(I),f)
    for h in(.03,.08,.17,.3): ao+=np.clip(h-field(W(P+n*h),st,part)[0],0,1)/h*.27
    # scales: fine on the muzzle, big plates on the cheek and neck, each one domed
    Qa=Q.copy();Qa[:,0]=np.abs(Qa[:,0]);back=np.clip((.62-Qa[:,2])/.9,0,1)
    # the size changes in steps, so the pattern never smears
    lv=np.digitize(back,(.28,.62)) if part=='head' else np.full(len(I),1);v1=np.zeros(len(I),f);v2=v1.copy();vi=v1.copy();vv=np.zeros((len(I),3),f)
    for l,sz in enumerate((.036,.054,.080)):
        k=lv==l
        if k.any(): v1[k],v2[k],vi[k],vv[k]=voro(Qa[k]*V(1,1.15,.85),sz,l)
    vv[:,0]*=np.sign(Q[:,0])
    skin=(M==0)|(M==4);belly=np.zeros(len(I),bool)
    if part=='neck': belly=np.abs(Q[:,0])<.33
    img=lambda a,fillv=0.:(lambda z:(z.__setitem__(I,a),z.reshape(N,N))[1])(np.full(N*N,fillv,f))
    on=(M==0)&~belly;nb=n+(vv+V(0,.10,0))@R.T*(.36*on)[:,None];nb/=ln(nb)[:,None]
    key=V(-.55,.62,.62);key/=ln(key);fl=V(.75,.1,.5);fl/=ln(fl)
    dif=nb@key;lam=np.clip(dif,0,1);fill=np.clip(nb@fl,0,1);hv=key-rd[I];hv/=ln(hv)[:,None];spec=np.clip((nb*hv).sum(-1),0,1)**26
    fres=np.clip(1+(n*rd[I]).sum(-1),0,1)
    mott=cv2.GaussianBlur(cv2.resize(Z.noise(16),(N,N)),(0,0),1).ravel()[I];L=.10+1.12*lam+.24*fill+.05*mott*(M!=2);L*=np.clip(1.1-ao*.95,.25,1.1);L+=(vi-.5)*.13*on;L-=.05*(M==4);L=np.where(M==5,.06,L);L*=1-.45*np.clip((Q[:,1]+.95)/.5,0,1)*(part=='neck');L=np.where(ln(Qa-V(.165,.135,1.09))<.044,.07,L)
    G=cv2.resize(Z.GR,(N,N)).ravel()[I]
    def paint(L): # flat strokes with soft edges instead of a smooth gradient
        a=img(L);m=(img(np.ones(len(I),f))>0).astype(f);b=cv2.bilateralFilter(cv2.medianBlur(a,5),7,.16,N/170);v=b.ravel()[I]+G*.030;k=6.5;q=v*k;fr=q-np.floor(q);v=(np.floor(q)+np.clip((fr-.5)*2.2+.5,0,1))/k
        return .55*v+.45*L
    crease=np.clip(1-v2/.20,0,1)*on*(.75+.25*np.clip(mott,-1,1))
    L=paint(L)
    dk=np.clip(1.0-L,0,1)*1.08+crease*.55;lt=np.clip(L-.90,0,1)*1.0+np.clip(spec-.2,0,1)*np.where(M==4,.10,np.where(M==0,.22,.45))
    rim=np.clip(fres-.55,0,1)*2*np.clip(-n[:,0]+.1,0,1)*np.clip(n[:,1]+.6,0,1)
    o=np.zeros((N,N,4),f)
    over=Z.over
    # paler throat and lips, dark along the spine, sun-bleached thorn tips
    pale=np.clip((-Q[:,1]-.10)/.35,0,1)*.30*(M==0) if part=='head' else belly*.16
    dkb=np.clip((n@R)[:,1]-.45,0,1)*np.clip(.55-Q[:,2],0,1)*.38*skin if part=='head' else np.zeros(len(I),f)
    tipc=np.clip(np.abs(Q[:,0])-.60,0,.4)*1.3*(M==4)+np.clip(Q[:,1]-.72,0,.4)*1.1*(M==4)
    # brushed colour: warm light on top, plum in the shade, so the hide isn't one flat colour
    big=np.clip(cv2.GaussianBlur(cv2.resize(Z.noise(16)[:256,:256],(N,N),interpolation=cv2.INTER_CUBIC),(0,0),N/200).ravel()[I]-.25,0,1)*1.4
    over(o,(222,150,84),img((np.clip(lam-.35,0,1)*.34*big*(skin&~belly)).astype(f)));over(o,(58,22,62),img((np.clip(.62-lam,0,1)*.38*skin).astype(f)))
    over(o,(240,206,156),cv2.GaussianBlur(img(pale.astype(f)),(0,0),N/170));over(o,(38,18,34),img(dkb));over(o,(232,208,170),img(np.clip(tipc,0,.5)))
    over(o,(34,12,16),img(np.clip(dk,0,.93)));over(o,(255,226,184),img(np.clip(lt,0,.8)));over(o,(255,196,116),img(np.clip(rim*1.0,0,.8)))
    # painted ink where one form passes in front of another
    dep=img(t[I],F+2.5);hm=img(np.ones(len(I),f));blur=lambda a:cv2.GaussianBlur(a,(0,0),N/1024*.9)
    lap=dep-cv2.erode(dep,np.ones((3,3)));ink=np.clip((blur(lap)-.02)/.05,0,1)
    er=hm-cv2.erode(hm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));mm=img(M.astype(f)+1);me=(cv2.dilate(mm,np.ones((3,3)))-cv2.erode(mm,np.ones((3,3)))>0)*hm
    over(o,(26,8,10),np.clip(np.maximum(np.maximum(ink,blur(er)*1.3),blur(me.astype(f))*.75),0,1)*(hm>0)*.92)
    a=lambda c:blur(img(c.astype(f)))*255
    out=dict(skin=blur(hm)*255,horn=a(M==3),tooth=a(M==2),eye=a(M==1),line=np.clip(o,0,255));out['line'][...,3]*=hm
    # pupils
    ey=np.zeros((N,N),f)
    if part=='head':
        for sx in(-1,1):
            c=V(sx*.355,.215,.30);d_=V(sx*.85,.0,1);d_/=ln(d_);side=np.cross(d_,V(0,1,0));side/=ln(side);r=Q-c;u=(r@side)/.016;v=(r[:,1])/.070
            g=(M==1)&((r@d_)>.03);ey+=img((np.clip(1.25-(u*u+v*v),0,1)*3).clip(0,1)*g)
    out['pupil']=np.clip(ey,0,1)*255
    return out
if __name__=='__main__':
    n,N=sys.argv[1],int(sys.argv[2]);import time;t0=time.time()
    h=render(n,'head',N);k=render(n,'neck',N);print(time.time()-t0)
    import paint as Z
    o=np.zeros((N,N,4),f);o[...,:3]=(225,205,165);o[...,3]=255
    for q in(k,h):
        Z.over(o,(60,96,170),q['skin']/255);Z.over(o,(90,80,84),q['horn']/255);Z.over(o,(236,224,196),q['tooth']/255);Z.over(o,(240,190,60),q['eye']/255);Z.over(o,(20,8,8),q['pupil']/255)
        l=q['line'];a=l[...,3:]/255;o[...,:3]=l[...,:3]*a+o[...,:3]*(1-a)
    cv2.imwrite(f'pic/dr_{n}.png',o[...,2::-1].astype(np.uint8))
