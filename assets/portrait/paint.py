# everything the original set didn't have
import numpy as np,cv2,math,random
from scipy.interpolate import splprep,splev
from eyes import INK,pts
RNG=np.random.default_rng(3)
def noise(s): 
    n=cv2.GaussianBlur(RNG.standard_normal((1024,1024)).astype(np.float32),(0,0),s);return n/n.std()
GR=noise(1)*.5+noise(4)*.5
def over(dst,rgb,a):
    a=np.clip(a,0,1)[...,None];A=dst[...,3:]/255;o=a+A*(1-a)
    dst[...,:3]=np.where(o>0,(np.array(rgb,np.float32)*a+dst[...,:3]*A*(1-a))/np.maximum(o,1e-4),0);dst[...,3:]=o*255
def curve(P,n=700):
    P=np.array(P,float);t,_=splprep(P.T,s=0,k=min(3,len(P)-1));u=np.linspace(0,1,n);x=np.array(splev(u,t)).T;d=np.gradient(x,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;return x,d
S=2
def tubes(list_,ridge=15,depth=.5):
    """list of (points, r0, r1, power, cut). returns fill alpha, line rgba"""
    H=1024*S;T=np.zeros((H,H),np.float32);Q=np.zeros((H,H),np.float32);N=np.zeros((H,H,2),np.float32);M=np.zeros((H,H),np.uint8);edge=np.zeros((H,H),np.float32)
    for P,r0,r1,pw,cut in list_:
        x,d=curve(P);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))]
        for k in range(len(x)):
            u=k/(len(x)-1)
            if u>cut: break
            r=(r1+(r0-r1)*(1-u**pw))*S
            if cut<1 and u>cut-.02: r*=max(.2,(cut-u)/.02)**.5
            cx,cy=x[k]*S;a,b=int(max(cx-r-2,0)),int(max(cy-r-2,0));c,e=int(min(cx+r+3,H)),int(min(cy+r+3,H))
            if c<=a or e<=b: continue
            Y,X=np.mgrid[b:e,a:c].astype(np.float32);X-=cx;Y-=cy;ds=np.hypot(X,Y);m=ds<=r
            s=(X*-d[k,1]+Y*d[k,0])/r
            T[b:e,a:c][m]=L[k]+0*ds[m];Q[b:e,a:c][m]=s[m];edge[b:e,a:c][m]=1-np.abs(s[m])
            N[b:e,a:c][m]=np.array([-d[k,1],d[k,0]]);M[b:e,a:c][m]=255
    f=cv2.resize(M,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    g=cv2.resize(GR,(H,H))
    lam=(N[...,0]*-.62+N[...,1]*-.78)*Q
    ph=T/ridge*2*np.pi+Q**2*2.2+g*.35;rg=np.sin(ph)
    dark=np.clip(.30-lam*.62+g*.05,0,.78)+np.clip(rg-.35,0,1)*depth
    lite=np.clip(lam-.28+g*.08,0,1)*.75*(1-np.clip(rg,0,1)*.6)+np.clip(-rg-.55,0,1)*.28*np.clip(lam+.5,0,1)
    dt=cv2.distanceTransform(M,cv2.DIST_L2,5)/S
    ink=np.clip(1-(dt-2.0)/1.2,0,1)
    rim=np.clip(1-np.abs(dt-5)/2.6,0,1)*(lam>.35)
    inner=((edge<.10)&(dt>3)).astype(np.float32)*.8
    o=np.zeros((H,H,4),np.float32);m=(M>0)
    over(o,(38,16,20),dark*m);over(o,(255,224,176),lite*m);over(o,(255,196,104),rim*m*.75);over(o,(30,12,12),np.maximum(ink,cv2.GaussianBlur(inner,(0,0),1))*m)
    o[...,:3]*=o[...,3:]/255;o=cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA);o[...,:3]=np.where(o[...,3:]>0,o[...,:3]/np.maximum(o[...,3:],1e-3)*255,0)
    return f*255,np.clip(o,0,255)
C=505
def mir(P): return [(2*C-x,y) for x,y in P]
def pair(P,r0,r1,pw=1.3,cut=1,cut2=None):
    P=[(C+x,y) for x,y in P];return [(mir(P),r0,r1,pw,cut),(P,r0,r1,pw,cut if cut2 is None else cut2)]
HORNS={
'Nubs':   (pair([(92,232),(108,192),(114,160),(106,132)],24,4,1.4),13),
'Swept':  (pair([(108,245),(150,180),(225,132),(310,122),(385,150)],31,3,1.2),15),
'Tall':   (pair([(98,240),(150,175),(178,110),(168,55),(132,18)],29,3,1.3),15),
'Ram':    (pair([(112,250),(175,170),(265,165),(322,235),(310,325),(245,350),(205,300),(238,262)],40,6,1.6),17),
'Broken': (pair([(108,245),(150,180),(225,132),(310,122),(385,150)],31,3,1.2,1,.42),15),
'Dragon': (pair([(150,285),(205,245),(285,215),(370,205)],22,3)+pair([(112,240),(160,165),(235,100),(325,62)],30,3),12),
'Antlers':(pair([(150,155),(205,140),(250,95)],10,3)+pair([(160,100),(120,65),(108,25)],10,3)+pair([(92,238),(135,185),(160,130),(165,75),(205,28)],16,4),40),
}
TUCK={'Nubs':(92,232,30),'Swept':(108,245,42),'Tall':(98,240,40),'Ram':(112,250,50),'Broken':(108,245,42),'Dragon':(112,240,42),'Antlers':(92,238,26)}
def tuck(n):
    x,y,r=TUCK[n];m=np.zeros((1024,1024),np.float32)
    for s in(-1,1): cv2.ellipse(m,(int(C+s*(x-6)),int(y+r*.42)),(int(r*1.35),int(r*.8)),-s*35,0,360,1,-1)
    return np.clip(cv2.GaussianBlur(m,(0,0),3)*1.0+noise(3)*.12*cv2.GaussianBlur(m,(0,0),5),0,1)*255
TUSKS={
'Small tusks':(pair([(33,622),(36,604),(33,588)],6.5,1.5,1.5),60),
'Big tusks':  (pair([(42,632),(52,602),(47,570)],11,2,1.5),60),
'Boar tusks': (pair([(52,634),(80,612),(84,574),(70,552)],12,2,1.4),60),
}
# ---- hair: overlapping locks, each with its own ink, shadow and shine -------
def hairline(r):
    """hair combed back grows out of the skin: thin and strandy at the edge, never a hard line"""
    f,l=r;P=[(-158,440),(-156,392),(-147,338),(-116,280),(-62,258),(0,264)];P=P+[(-x,y) for x,y in P[-2::-1]]
    m=np.full((1024,1024),255,np.uint8);cv2.fillPoly(m,[np.int32([(C+x,y) for x,y in P])],0);d=cv2.distanceTransform(m,cv2.DIST_L2,5)
    yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32);t=np.arctan2(yy-430,xx-C);R=np.random.RandomState(4).rand(720).astype(np.float32)
    k=np.clip((d-R[np.int32((t+np.pi)/(2*np.pi)*719)]*20)/22,0,1);k=cv2.GaussianBlur(k*k*(3-2*k),(0,0),.8);k[d>60]=1
    l=l.copy();l[...,3]*=k;return f*k,l
def hair(fields,seed=1,under=(),wisps=()):
    """fields: (guide A, guide B, how many locks, width, order, taper) ; locks fall between the two guides"""
    R=random.Random(seed);H=1024*S;M=np.zeros((H,H),np.uint8);D=np.zeros((H,H),np.float32);Lg=np.zeros((H,H),np.float32)
    ip=lambda P:[np.round(np.array(P)*S*8).astype(np.int32)]
    fp=lambda B,P,v:cv2.fillPoly(B,ip(P),v,cv2.LINE_AA,3)
    for P in under: x,_=curve(list(P)+[P[0]],300);fp(M,x,255);fp(D,x,.62)
    def lock(P,w,t0=.10,tip=.8,light=1.):
        x,d=curve(P,70);u=np.linspace(0,1,70);n=np.c_[-d[:,1],d[:,0]]
        if (n[:,0]*(-.6 if x[:,0].mean()<C+20 else .6)+n[:,1]*-.8).mean()<0: n=-n  # the shown edge of each lock is the lit one
        ww=w/2*np.minimum(1,t0+u*3)*np.clip((1-u)/tip,0,1)**.62+.25
        a_,b_=x+n*ww[:,None],x-n*ww[:,None];poly=np.r_[a_,b_[::-1]]
        dep=float(np.clip((x[:,0].mean()-C)/1500+.08,0,.2))
        fp(M,poly,255);fp(D,poly,dep+R.uniform(0,.12));fp(Lg,poly,0.)
        fp(D,np.r_[x-n*ww[:,None]*.15,b_[::-1]],dep+R.uniform(.28,.42));fp(D,np.r_[x-n*ww[:,None]*.6,b_[::-1]],dep+.55)
        for k in range(max(2,int(w/5))):                                        # strands inside the lock
            q=R.uniform(-.8,.75);i,j=sorted((R.randint(0,40),R.randint(30,69)));
            if j-i<12: continue
            z=x[i:j]+n[i:j]*(ww[i:j]*q)[:,None];m=np.sin(np.linspace(0,np.pi,j-i))*R.uniform(.5,1.1);fp(D,np.r_[z+n[i:j]*m[:,None],(z-n[i:j]*m[:,None])[::-1]],dep+R.uniform(.35,.7))
        c=R.uniform(.22,.5);i,j=int(max(0,c-.2)*69),int((c+R.uniform(.12,.3))*69)
        for q,k in((R.uniform(.3,.6),1.),(R.uniform(-.1,.25),.6)):              # shine
            z=x[i:j]+n[i:j]*(ww[i:j]*q)[:,None];m=np.sin(np.linspace(0,np.pi,j-i))*max(.7,w*.075)*k
            P2=np.r_[z+n[i:j]*m[:,None],(z-n[i:j]*m[:,None])[::-1]];fp(D,P2,.0);fp(Lg,P2,light*R.uniform(.35,.75)*k)
        for e in(a_,b_): cv2.polylines(D,ip(e),False,.95,max(1,int(S*.9)),cv2.LINE_AA,3)
        fp(Lg,np.r_[a_+n*1.2,(a_-n*1.2)[::-1]],0.)
    mix=lambda a,b,t:tuple(a[i]*(1-t)+b[i]*t for i in(0,1))
    for A,B_,N,w,order,tip in fields:
        T=[(k+.5)/N for k in range(N)]
        T=T if order=='up' else T[::-1] if order=='down' else R.sample(T,N)
        for t in T:
            j=w*.22;lock([(lambda q:(q[0]+R.gauss(0,j*i/2.5),q[1]+R.gauss(0,j*i/2.5)))(mix(a,b,t)) for i,(a,b) in enumerate(zip(A,B_))],w*R.uniform(.7,1.2),tip=tip)
    for P,w in wisps: lock(P,w,tip=1.)
    D=cv2.GaussianBlur(D,(0,0),.8);Lg=cv2.GaussianBlur(Lg,(0,0),1.)
    dt=cv2.distanceTransform((M>127).astype(np.uint8),cv2.DIST_L2,5)/S;m=(M/255.).astype(np.float32)
    xx=np.mgrid[0:H,0:H][1].astype(np.float32)/S
    ink=np.clip(1-(dt-1.2)/1.2,0,1);rim=np.clip(1-np.abs(dt-4)/3.5,0,1)*np.clip((430-xx)/200,0,1)*(D<.35);tex=np.clip(cv2.resize(GR,(H,H))*.05,-.1,.1)
    o=np.zeros((H,H,4),np.float32);over(o,(28,10,10),np.clip(D+tex,0,.96)*m);over(o,(255,206,142),Lg*m*.62);over(o,(255,176,84),rim*m*.55);over(o,(26,9,10),ink*m*.95)
    o[...,:3]*=o[...,3:]/255;o=cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA);o[...,:3]=np.where(o[...,3:]>0,o[...,:3]/np.maximum(o[...,3:],1e-3)*255,0)
    return cv2.resize(M,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32),np.clip(o,0,255)
def flip(P): return [(2*C-x,y) for x,y in P]
o=lambda *p:[(C+x,y) for x,y in p]
def both_(F): return [g for a,b,*r in F for g in((a,b,*r),(flip(a),flip(b),*r))]
def bothw(F): return [g for p,w in F for g in((p,w),(flip(p),w))]
def buzz():
    R=random.Random(2);M=np.zeros((1024,1024),np.float32);x,_=curve(o((0,176),(-120,196),(-200,300),(-214,420),(-190,440),(-184,360),(-150,300),(-90,268),(0,258),(90,268),(150,300),(184,360),(190,440),(214,420),(200,300),(120,196),(0,176)),400);cv2.fillPoly(M,[np.round(x).astype(int)],1.)
    M=cv2.GaussianBlur(M,(0,0),7);L=np.zeros((2048,2048),np.float32)
    for _ in range(9000):
        X,Y=C+R.uniform(-216,216),R.uniform(172,445);a=math.atan2(Y-420,X-C)+R.gauss(0,.25);l=R.uniform(4,8);cv2.line(L,(int(X*2),int(Y*2)),(int((X+math.cos(a)*l)*2),int((Y+math.sin(a)*l)*2)),R.uniform(.3,.9),2,cv2.LINE_AA)
    L=cv2.resize(L,(1024,1024),interpolation=cv2.INTER_AREA);z=np.zeros((1024,1024,4),np.float32);over(z,(26,10,10),np.clip(L*.75+.15,0,1)*M*.8);return np.clip(M*(.45+.5*L),0,1)*255,z
TOPU=o((0,168),(-110,176),(-190,250),(-214,360),(-204,430),(-186,400),(-170,330),(-110,284),(0,262),(110,284),(170,330),(186,400),(204,430),(214,360),(190,250),(110,176))
HAIRTOP={
'Middle part':lambda:hair(both_([(o((6,146),(-110,156),(-206,240),(-242,370),(-226,500)),o((-4,236),(-66,262),(-140,304),(-184,390),(-196,480)),17,34,'up',.55)]),2,[TOPU],bothw([(o((-4,238),(-50,268),(-110,300),(-150,350),(-160,420)),11),(o((-30,152),(-80,132),(-130,146),(-160,180)),9),(o((-218,400),(-238,470),(-222,530),(-240,580)),13)])),
'Slicked back':lambda:hairline(hair(both_([(o((-150,322),(-196,330),(-224,370),(-226,440)),o((-192,410),(-204,410),(-212,430),(-214,462)),7,24,'down',.7),(o((-84,246),(-122,222),(-150,190),(-150,168)),o((-146,322),(-190,306),(-216,300),(-222,300)),15,26,'down',.75),(o((-96,262),(-122,240),(-150,220),(-170,215)),o((-152,340),(-184,326),(-210,320),(-224,330)),7,15,'mix',.9),(o((-8,262),(-12,226),(-16,186),(-12,146)),o((-92,256),(-118,222),(-128,186),(-112,152)),12,27,'down',.75)]),3,[o((0,160),(-110,170),(-190,240),(-214,350),(-206,430),(-192,400),(-172,336),(-120,276),(-60,256),(0,266),(60,256),(120,276),(172,336),(192,400),(206,430),(214,350),(190,240),(110,170))],bothw([(o((-70,170),(-100,146),(-140,152)),7),(o((-206,410),(-218,450),(-210,484)),8)]))),
'Mohawk':lambda:hair([(o((-26,300),(-60,210),(-104,130),(-120,50)),o((26,300),(60,210),(104,130),(120,50)),13,40,'mix',.9),(o((-22,318),(-44,240),(-62,140),(-70,30)),o((22,318),(44,240),(62,140),(70,30)),12,38,'mix',.9)],4,[o((-30,320),(-58,230),(-60,170),(0,150),(60,170),(58,230),(30,320),(0,332))],[(o((-16,300),(-10,250),(-24,140),(-14,16)),36),(o((18,300),(24,240),(20,130),(34,22)),34),(o((0,306),(-12,330),(-2,360),(-14,380)),13)]),
'Side sweep':lambda:hair([(o((96,176),(170,190),(214,280),(224,420)),o((104,250),(150,290),(182,360),(196,440)),9,32,'up',.6),(o((104,170),(0,142),(-150,190),(-236,300),(-238,450)),o((104,252),(40,300),(-70,320),(-160,350),(-206,450)),17,40,'up',.6)],6,[TOPU],[(o((100,250),(50,300),(-40,336),(-120,350),(-170,400)),13),(o((60,150),(0,124),(-70,136),(-120,166)),10),(o((-220,400),(-246,470),(-232,540),(-250,580)),14)]),
'Buzz cut':buzz,
}
LONG=o((0,170),(-150,190),(-236,320),(-258,560),(-276,800),(-290,1040),(290,1040),(276,800),(258,560),(236,320),(150,190))
HAIRBACK={
'Straight':lambda:hair(both_([(o((-40,180),(-190,230),(-262,420),(-280,700),(-318,985)),o((-40,300),(-90,420),(-120,620),(-130,800),(-120,1030)),17,46,'up',.45)]),5,[LONG],bothw([(o((-236,400),(-286,560),(-292,740),(-330,900)),15),(o((-250,600),(-300,760),(-306,880),(-352,960)),12)])),
'Bob':lambda:hair(both_([(o((-30,180),(-190,220),(-262,400),(-270,560),(-232,690)),o((-30,300),(-80,400),(-110,520),(-116,620),(-100,712)),15,44,'up',.5)]),6,[o((0,170),(-150,190),(-238,320),(-250,520),(-225,650),(0,680),(225,650),(250,520),(238,320),(150,190))],bothw([(o((-240,440),(-284,560),(-272,650),(-236,716)),14)])),
'Ponytail':lambda:hair([(o((70,200),(210,170),(318,280),(346,470),(338,650),(372,850)),o((110,270),(180,310),(222,440),(236,620),(300,870)),14,38,'mix',.6)],7,[o((90,200),(220,190),(300,300),(318,470),(312,700),(280,720),(240,560),(214,400),(150,290))],[(o((300,280),(366,400),(352,520),(394,620)),13),(o((330,560),(380,690),(352,790),(400,880)),13),(o((240,560),(236,680),(268,780),(236,860)),12)]),
}
HAIRSIDE={
'Straight locks':lambda:hair(both_([(o((-186,320),(-232,400),(-244,560),(-226,800)),o((-172,350),(-186,470),(-196,620),(-210,770)),5,24,'up',.6)]),8,(),bothw([(o((-178,360),(-166,440),(-174,540),(-164,610)),8)])),
}
# ---- vector parts ---------------------------------------------------------
def m2(s,t=''): return f'<g {t}>{s}</g><g transform="translate(1010 0) scale(-1 1)" {t}>{s}</g>'
def scales(x0,y0,x1,y1,w,h,ink=.6):
    s='';r=0;y=y0
    while y<y1:
        x=x0-(w/2 if r%2 else 0)
        while x<x1:
            s+=f'<path d="M{x} {y}q{w*.06} {h*.95} {w/2} {h*1.15}q{w*.44} {-h*.2} {w/2} {-h*1.15}" fill="#2a0f12" fill-opacity=".13" stroke="#241012" stroke-opacity="{ink}" stroke-width="1.7"/><path d="M{x+w*.16} {y+h*.25}q{w*.06} {h*.5} {w*.3} {h*.68}" fill="none" stroke="#ffe3b0" stroke-opacity=".38" stroke-width="1.8" stroke-linecap="round"/>'
            x+=w
        y+=h*.78;r+=1
    return s
def masked(s,shapes,id='mm'): return f'<mask id="{id}"><g filter="url(#b9)" fill="#fff">{shapes}</g></mask><g mask="url(#{id})">{s}</g>'
# tapered brush stroke through points
def brush(P,w,t0=.15,t1=.05):
    x,d=curve([(float(a),float(b)) for a,b in P],40);u=np.linspace(0,1,40);ww=w/2*np.minimum(1,np.minimum(t0+u*4,t1+(1-u)*2.2));n=np.c_[-d[:,1],d[:,0]]
    return f'<path d="{pts([*map(tuple,x+n*ww[:,None]),*map(tuple,(x-n*ww[:,None])[::-1])])}"/>'
B=lambda w,*p,**k:brush([(C+x,y) for x,y in p],w,**k)
def leaf(x,y,a,l,w): return f'<path transform="translate({C+x} {y}) rotate({a})" d="M0 0Q{l*.35} {-w} {l} 0Q{l*.35} {w} 0 0ZM{l*.08} 0L{l*.8} 0" fill-rule="evenodd"/><path transform="translate({C+x} {y}) rotate({a})" d="M0 0H{l*.8}" stroke="#0004" stroke-width="1.5"/>'
def g(s): return f'<g fill="#fff">{s}</g>'
MARK={ # white, tinted while drawing
'Stripes':g(m2(B(15,(-212,520),(-165,512),(-122,520))+B(14,(-200,556),(-158,545),(-120,550))+B(12,(-184,592),(-150,580),(-122,582))+B(15,(-196,330),(-160,350),(-128,352))+B(13,(-206,366),(-180,380),(-160,384)))+B(16,(0,200),(3,250),(0,322))+m2(B(12,(-34,206),(-30,250),(-22,296)))),
'War paint':g(m2(B(15,(-150,505),(-138,560),(-150,625))+B(15,(-118,512),(-108,555),(-116,600)))+B(17,(0,646),(1,690),(0,740),t0=.7)),
'Eye band':g(f'<path opacity=".85" d="M290 412Q390 384 505 408Q620 384 722 412L720 486Q640 512 560 486Q505 470 450 486Q370 512 292 486Z"/>'),
'Clan lines':g(m2(B(11,(-20,190),(-64,270),(-60,330),(-104,352))+B(9,(-52,196),(-104,262),(-104,310),(-146,340))+B(9,(-204,420),(-180,520),(-150,590),(-104,690))+B(8,(-186,560),(-158,630),(-120,690))+f'<circle cx="{C-84}" cy="372" r="5"/><circle cx="{C-128}" cy="664" r="5"/>')+B(9,(0,190),(0,250),(0,300))),
'Moon':g(f'<path d="M{C+2} 250A34 34 0 1 0 {C+2} 318A42 42 0 0 1 {C+2} 250Z" transform="rotate(-90 505 284)"/>'+m2(f'<circle cx="{C-52}" cy="292" r="5.5"/><circle cx="{C-76}" cy="306" r="4"/><circle cx="{C-96}" cy="322" r="3"/>')),
'Leaves':g(B(6,(-206,440),(-184,360),(-140,280),(-80,220),t0=.6)+''.join(leaf(*a) for a in[(-200,415,-100,50,17),(-190,378,-10,54,17),(-184,360,-128,56,18),(-168,326,-20,58,18),(-158,306,-140,58,19),(-138,276,-8,62,19),(-124,258,-126,56,18),(-100,238,8,58,17),(-84,222,-66,46,15)])),
'Runes':g(m2(f'<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M352 516v40m0-32l18-10m-18 24l18-10M340 574l26 0m-13-12v40m-12-14l24 0M362 624l0 34m0-34l16 12-16 10"/></g>')+f'<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M505 236v72M505 254l-22 20 22 18 22-18zM462 268v28M548 268v28"/></g>'),
'Celestial cracks':g(m2(B(6,(-212,452),(-180,496),(-186,530),(-148,570),(-150,606))+B(4,(-184,528),(-160,520),(-138,532))+B(4,(-150,572),(-124,590)))+B(6,(-40,188),(-30,230),(-52,262),(-32,300),(-44,336))+B(4,(-50,262),(-84,282),(-92,310))+B(4,(-32,300),(-8,312))),
'Whisker dots':g(m2(''.join(f'<ellipse cx="{C-x}" cy="{y}" rx="{r}" ry="{r*1.25}"/>' for x,y,r in[(170,500,6),(146,512,7),(120,520,6),(158,536,6),(132,546,7),(188,392,5),(178,366,6),(160,344,5),(24,250,5)]))+f'<ellipse cx="{C}" cy="238" rx="6" ry="9"/><ellipse cx="{C}" cy="268" rx="5" ry="7"/>'),
}
R=random.Random(5)
def freck():
    s=''
    for _ in range(150):
        x=R.gauss(0,95);y=505+R.gauss(0,20)+abs(x)*.05;r=R.uniform(1.2,3.1);s+=f'<ellipse cx="{C+x:.0f}" cy="{y:.0f}" rx="{r:.1f}" ry="{r*.85:.1f}" opacity="{R.uniform(.3,.7):.2f}"/>'
    for _ in range(26): s+=f'<circle cx="{C+R.gauss(0,90):.0f}" cy="{R.uniform(230,350):.0f}" r="{R.uniform(1,2.1):.1f}" opacity=".4"/>'
    return f'<g fill="#6a2a16">{s}</g>'
def blotch(cx,cy,rx,ry,n=14):
    P=[(cx+rx*math.cos(a/n*6.283)*R.uniform(.72,1.2),cy+ry*math.sin(a/n*6.283)*R.uniform(.72,1.2)) for a in range(n)];x,_=curve(P+[P[0]],90);return f'<path d="{pts(map(tuple,x))}"/>'
CH=''.join(f'<ellipse cx="{C+s*x}" cy="{y}" rx="{a}" ry="{b}"/>' for s in(-1,1) for x,y,a,b in[(172,500,44,70),(150,600,34,50),(186,350,34,60)])
DETAIL={
'Freckles':freck(),
'Blush':m2(f'<g filter="url(#b9)"><g filter="url(#b9)"><ellipse cx="{C-140}" cy="528" rx="52" ry="26" fill="#d0453f" opacity=".34"/></g></g>'+''.join(f'<path d="M{C-x} 522l-7 15" stroke="#a03630" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>' for x in(158,142,126))),
'Scales':masked(scales(270,190,750,770,30,24),CH+f'<ellipse cx="{C}" cy="228" rx="120" ry="34"/>'),
'Full scales':masked(scales(270,176,750,780,28,22),'<rect x="200" y="100" width="700" height="800"/>'+''.join(f'<ellipse cx="{C+s*98}" cy="449" rx="54" ry="24" fill="#000"/>' for s in(-1,1))),
'Vitiligo':f'<g fill="#f6dcc4" opacity=".8">{blotch(420,452,66,46)}{blotch(610,640,60,38)}{blotch(560,238,50,34)}{blotch(668,500,30,50)}{blotch(392,640,22,26)}{blotch(505,585,40,18)}</g>',
'Stone skin':m2(''.join(f'<g transform="translate({C-x} {y})"><ellipse rx="{r}" ry="{r*.78}" fill="#2a1a20" opacity=".4" cx="2" cy="3"/><ellipse rx="{r}" ry="{r*.78}" fill="#c9bfc0" opacity=".16"/><path d="M{-r*.6} {-r*.3}Q0 {-r*.8} {r*.5} {-r*.35}" stroke="#fff3dc" stroke-width="2" fill="none" opacity=".7"/><ellipse rx="{r}" ry="{r*.78}" fill="none" stroke="#241418" stroke-width="1.8" opacity=".5"/></g>' for x,y,r in[(40,226,13),(72,250,16),(104,276,14),(132,308,17),(158,344,13),(176,380,10),(22,204,9),(178,520,10),(162,552,13),(140,586,10),(128,612,8)])),
'Age lines':m2(f'<g fill="{INK}" opacity=".5">'+B(3,(-40,570),(-66,600),(-72,640))+B(2.4,(-128,480),(-98,492),(-66,484))+B(2,(-160,452),(-176,462),(-184,476))+B(2,(-160,446),(-180,448),(-192,454))+'</g>')+f'<g fill="{INK}" opacity=".45">'+B(2.6,(-92,318),(0,308),(92,318))+B(2.2,(-74,296),(0,286),(74,296))+B(2.6,(-14,392),(-11,410),(-13,428))+B(2.6,(14,392),(11,410),(13,428))+'</g>',
}
def scar(P,w):
    return f'<g fill="#5a1a18" opacity=".55" transform="translate(2 1.5)">{B(w*1.5,*P)}</g><g fill="#f0b8a0" opacity=".95">{B(w,*P)}</g>'
SCAR={
'Brow scar':scar([(62,320),(82,400),(88,440)],6)+scar([(96,484),(104,520),(100,558)],6),
'Cheek scar':scar([(-172,500),(-130,540),(-92,556)],6)+''.join(scar([(-a-6,b-12),(-a+5,b+13)],3) for a,b in[(152,518),(128,538),(108,550)]),
'Claw marks':''.join(scar([(180-i*30,372+i*8),(140-i*26,470+i*14),(110-i*16,590+i*12)],7) for i in range(3)),
'Lip scar':scar([(30,560),(26,600),(38,650)],5),
}
HALO={
'Halo':'<g fill="none"><circle cx="505" cy="330" r="300" stroke="#ffd87a" stroke-width="34" opacity=".5" filter="url(#b9)"/><circle cx="505" cy="330" r="300" stroke="#8a5218" stroke-width="17"/><circle cx="505" cy="330" r="300" stroke="#e9b64e" stroke-width="12"/><circle cx="505" cy="330" r="302" stroke="#fff3c0" stroke-width="3.5"/></g>',
'Sunburst':'<g filter="url(#b9)"><circle cx="505" cy="330" r="290" fill="#ffd87a" opacity=".3"/></g>'+''.join(f'<path transform="rotate({a*15} 505 330)" d="M{505-(9 if a%2 else 13)} 52L505 {20 if a%2 else -34} {505+(9 if a%2 else 13)} 52Z" fill="#e9b64e" stroke="#7a4512" stroke-width="2.5"/>' for a in range(24))+'<circle cx="505" cy="330" r="268" fill="none" stroke="#7a4512" stroke-width="13"/><circle cx="505" cy="330" r="268" fill="none" stroke="#f0c25c" stroke-width="8"/>',
'Stars':''.join(f'<g transform="translate({505+320*math.cos(a):.0f} {330+290*math.sin(a):.0f}) scale({s})"><circle r="26" fill="#ffe08a" opacity=".5" filter="url(#b9)"/><path d="M0 -26L6 -6 26 0 6 6 0 26-6 6-26 0-6-6Z" fill="#fff0b8" stroke="#a86f1e" stroke-width="2"/></g>' for a,s in((-2.95,.7),(-2.6,1.2),(-2.2,.8),(-1.85,1.4),(-1.45,.8),(-1.05,1.25),(-.7,.75),(-.35,1.2),(0,.7))),
'Embers':''.join(f'<g transform="translate({R.randint(60,960)} {R.randint(40,700)}) rotate({R.randint(0,90)})"><circle r="{r*3}" fill="#ff7a2a" opacity=".5" filter="url(#b5)"/><path d="M0 {-r*1.6}L{r} 0 0 {r*1.6} {-r} 0Z" fill="#ffc46a"/></g>' for r in [R.uniform(2.5,8) for _ in range(46)]),
}
