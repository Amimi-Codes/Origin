from lib import *
Z=2 # drawn at twice the size
def spline(P,n=160):
    """a smooth curve through points"""
    P=np.array(P,float);Q=np.r_[[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]];o=[]
    for i in range(1,len(Q)-2):
        t=np.linspace(0,1,60,endpoint=False)[:,None];a,b,c,d=Q[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.r_[np.vstack(o),P[-1:]];s=np.r_[0,np.hypot(*np.diff(o,axis=0).T)].cumsum();u=np.linspace(0,s[-1],n);return np.c_[np.interp(u,s,o[:,0]),np.interp(u,s,o[:,1])]
def normals(C): d=np.gradient(C,axis=0);d/=np.hypot(*d.T)[:,None]+1e-6;return np.c_[-d[:,1],d[:,0]]
def straighten(g,m,P,n=700):
    """a painted horn, unrolled: rows go from root to tip, columns across"""
    C=spline(P,n);r=np.arange(-90,91)
    for k in range(4):
        N=normals(C);X=C[:,None]+N[:,None]*r[None,:,None];v=cv2.remap(m.astype(f),X[...,0].astype(f),X[...,1].astype(f),cv2.INTER_LINEAR)>.5
        lo=np.array([90-(np.argmin(q[90::-1]) if q[90] and not q[:91].all() else 0) for q in v]);hi=np.array([90+(np.argmin(q[90:]) if q[90] and not q[90:].all() else 0) for q in v]);mid=(lo+hi)/2-90;w=(hi-lo)/2
        sm=lambda z:np.convolve(np.pad(z,20,'edge'),np.ones(41)/41,'valid');C=C+N*sm(mid)[:,None]
    N=normals(C);w=np.maximum(sm(w),1);S=np.linspace(-1,1,101);X=C[:,None]+N[:,None]*(S[None]*w[:,None])[...,None];return cv2.remap(g.astype(f),X[...,0].astype(f),X[...,1].astype(f),cv2.INTER_CUBIC),w
def look(im,x,y):
    n=len(x);k=-n%1000;q=lambda z:np.pad(z.astype(f),(0,k)).reshape(-1,1000);return cv2.remap(im,q(x),q(y),cv2.INTER_LINEAR).ravel()[:n]
class Page:
    """grey and how solid, painted back to front"""
    def __init__(s): s.g=np.full((1024*Z,1024*Z),128,f);s.a=np.zeros((1024*Z,1024*Z),f)
    def lay(s,g,a,y,x):
        h,w=a.shape;G=s.g[y:y+h,x:x+w];A=s.a[y:y+h,x:x+w];G[:]=G*(1-a)+g*a;A[:]=a+A*(1-a)
    def sweep(s,strip,P,W,flip=0,ink=2.4,end=None,span=(0,1),base=1,dim=1.):
        """strip along the curve P, with half-widths W from root to tip"""
        C=spline(P,260);w=np.interp(np.linspace(0,1,260),np.linspace(0,1,len(W)),W)
        m=np.zeros((1024*Z,1024*Z),np.uint8)
        for a,b,r in zip(C[:-1],C[1:],w): cv2.line(m,tuple(np.int32(a*Z)),tuple(np.int32(b*Z)),255,int(2*r*Z+7))
        ys,xs=np.where(m)
        if not len(ys): return
        p=np.c_[xs,ys].astype(f)/Z;i=np.empty(len(p),int)
        for k in range(0,len(p),40000): q=p[k:k+40000];i[k:k+40000]=((q[:,None]-C[None].astype(f))**2).sum(-1).argmin(1)
        N=normals(C);d=((p-C[i])*N[i]).sum(1);T=np.c_[N[:,1],-N[:,0]];al=((p-C[i])*T[i]).sum(1) # along, past the ends
        L=np.hypot(*np.diff(C,axis=0).T).sum();t=(i/259*L+al)/L;u=d/np.maximum(w[i],.01);u=-u if flip else u
        rad=np.maximum(w[i],.6);out=np.abs(d)-rad # outside is positive
        if base: out=np.maximum(out,-(t*L)-np.sqrt(np.clip(1-u**2,0,1))*rad*.35) # a rounded root
        cut=1.
        if end is not None: jag=end+np.interp(u,np.linspace(-1,1,9),[.0,.035,-.01,.05,.015,.06,.0,.04,-.01]);out=np.maximum(out,(t-jag)*L)
        out=np.where((t>1)&(end is None),np.hypot(d,(t-1)*L)-.6,out)
        a=np.clip(.5-out*Z,0,1);n,mm=strip.shape;v=look(strip,(u.clip(-1,1)*.97+1)/2*(mm-1),(span[0]+(span[1]-span[0])*t.clip(0,1))*(n-1))
        if end is not None: k=np.clip(((t-jag)*L+9)/3,0,1);v=v*(1-k)+(178+20*np.sin(u*17))*k
        k=np.clip((out+ink)/1.1,0,1)*np.clip(rad/2.5,.3,1);v=v*dim*(1-k)+26*k
        y0,x0=ys.min(),xs.min();G=np.zeros((ys.max()-y0+1,xs.max()-x0+1),f);AA=G.copy();G[ys-y0,xs-x0]=v;AA[ys-y0,xs-x0]=a;s.lay(G,AA,y0,x0)
    def done(s,behind=None):
        A=cv2.resize(s.a,(1024,1024),interpolation=cv2.INTER_AREA);G=cv2.resize(s.g*s.a,(1024,1024),interpolation=cv2.INTER_AREA)/np.maximum(A,1e-3);return G,A
R=np.random.default_rng(5)
long={h:straighten(grey(f'dragon{h}h1'),mask(f'dragon{h}h1_h'),P) for h,P in {1:[(404,256),(330,222),(216,222),(96,178),(18,92)],2:[(396,306),(350,250),(256,196),(140,132),(64,62)]}.items()}
def leaf():
    """a blade like scale: a ridge down the middle, fine grooves along it"""
    u=np.linspace(-1,1,101);t=np.linspace(0,1,700)[:,None];n=blur(R.normal(0,1,(700,101)),.9);n=cv2.GaussianBlur(n,(0,0),sigmaX=.7,sigmaY=40);n/=n.std();return (np.where(u<0,142,108)[None]+8*n-46*np.exp(-(u/.05)**2)[None]*(1-t)+14*np.exp(-((u+.12)/.07)**2)[None]-34*(1-t)**3+12*t).astype(f)
LEAF=leaf()
if __name__=='__main__':
    for h in(1,2): print(h,long[h][0].shape,long[h][1][[0,100,200,350,500,650]].round(1))
    cv2.imwrite('dr/s.png',np.hstack([long[1][0],long[2][0],LEAF]))
