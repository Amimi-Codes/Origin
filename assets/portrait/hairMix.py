"""More hairstyles, put together from the painted ones. Writes x_*.png next to them, for human.py: python3 hairMix.py [names]"""
import sys,os,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor as Pool
sys.argv,ARGS=[sys.argv[0]],sys.argv[1:]
from human import load,dyed,blur,big,even,f,xx,yy,CX,SRC
smooth=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
def lay(n):
    """one painted hairstyle: its colours, spread past its edge, and how much it covers"""
    im=load(n);a=dyed(im,*((.05,.38) if n=='t_buzz' else ()));a=a*blur(big(a>.3,2500),1.5).clip(0,.5)*2;w=(a>.85).astype(f);near=blur(im*w[...,None],3)/np.maximum(blur(w,3),1e-3)[...,None];k=np.clip((a-.75)/.25,0,1)[...,None];k=np.where(blur(w,3)[...,None]<.02,1,k);return im*k+near*(1-k),a
def warp(l,X,Y): return tuple(cv2.remap(m.astype(f),X.astype(f),Y.astype(f),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,255 if m.ndim==3 else 1) for m in l)
def move(l,dx=0,dy=0,sx=1,sy=None,o=(CX,600),rot=0):
    """scaled and turned about o, then shifted"""
    sy=sx if sy is None else sy;t=np.radians(rot);x=xx-dx-o[0];y=yy-dy-o[1];return warp(l,o[0]+(x*np.cos(t)+y*np.sin(t))/sx,o[1]+(-x*np.sin(t)+y*np.cos(t))/sy)
flip=lambda l:tuple(np.ascontiguousarray(cv2.warpAffine(m,f([[-1,0,2*CX],[0,1,0]]),(1280,1280))) for m in l)
cut=lambda l,m:(l[0],l[1]*m)
def over(*L):
    im,a=L[0];im=im.copy();a=a.copy()
    for i,b in L[1:]:
        # a soft shadow where one piece lies on another
        s=np.clip(blur(b,9)-b,0,1)*.45*(a>0);im=im*(1-s[...,None]);im=im*(1-b[...,None])+i*b[...,None];a=np.maximum(a,b)
    return im,a
def tips(l,at,rag=60,seed=1,soft=26,fine=1):
    """cut to a length: strands end in points, not on a line. at(x) is the length"""
    R=np.random.default_rng(seed);n=1280;v=np.zeros(n);x=np.arange(n)
    for w,h in((46,1),(17,.8*fine),(7,.55*fine)):
        c=0
        while c<n:
            d=w*R.uniform(.6,1.4);t=np.abs((x-c)/d);v=np.maximum(v*1.0,0)+0;v+=np.clip(1-t,0,1)*h*R.uniform(.2,1);c+=d*1.25
    v=v/v.max();e=at(x)+(v-.5)*2*rag
    # strands lean, so the points follow them
    y=np.where((yy-e[None])>0,0,1.)*np.clip((e[None]-yy)/4,0,1)
    return l[0]*(1-.25*smooth(-soft*3,0,yy-e[None]))[...,None],l[1]*y
def head(n,hem=640): return cut(lay(n),np.clip((hem-yy)/14,0,1)*(np.abs(xx-CX)<330))
def fade(top,line=470,soft=60,bz=.8):
    """cropped sides under longer hair"""
    b=lay('t_buzz');return over(cut(b,bz),top)
SK=np.load(os.path.join(os.path.dirname(SRC),'out','shell.npz'))['h']
behind=lambda l:cut(l,1-SK) # what the head hides
def pull(l,k,y0=600,y1=800,edge=150):
    """the lengths brought in towards the neck, without covering the cheeks"""
    d=np.abs(xx-CX);q=np.interp(yy,(y0,y1),(1,k));return warp(l,CX+np.sign(xx-CX)*np.where(d>edge,edge+(d-edge)/q,d),yy)
def bun(x,y,k,turn=0):
    """one bun of the pair, its middle at x,y"""
    l=lay('n_space');m=1-smooth(0,14,np.hypot((xx-843)/1.0,yy-306)-np.interp(np.arctan2(yy-306,xx-843),(-3.15,-1,1.2,1.9,3.15),(132,150,140,122,132)));return move(cut(l,m),x-843,y-306,k,o=(843,306),rot=turn)
def tail(x,y,sx,sy):
    """one tail of the pair, tied at x,y"""
    l=lay('n_pig');l=cut(l,smooth(838,846,xx+np.maximum(0,yy-380)*.5));return move(tips(l,lambda q:955+(q-853)*.3-np.abs(q-960)*.25,75,4),x-853,y-333,sx,sy,o=(853,333))
def braid():
    l=lay('k_braid');return cut(l,np.clip((xx*-1+575)/10,0,1)*smooth(690,740,yy))
def puff(cx,cy,r):
    """a ball of tight curls, from the afro"""
    s=r/150;l=lay('t_afro');q=move(l,cx-CX,cy-250,s,o=(CX,250));R=np.hypot(xx-cx,yy-cy);t=np.arctan2(yy-cy,xx-cx);e=r*(1+.03*np.sin(t*7+cx)+.022*np.sin(t*17+1)+.012*np.sin(t*37+2));return q[0]*(1-.32*smooth(.55,1.02,R/r))[...,None],q[1]*np.clip((e-R)/7,0,1)
S=dict(
 crew=lambda:fade(cut(move(lay('n_pixie'),0,22,.80,.62,o=(CX,262)),1-smooth(420,460,yy))),
 crop=lambda:fade(tips(lay('n_pixie'),lambda x:np.interp(np.abs(x-CX),(120,175,230),(640,500,455)),30)),
 curltop=lambda:fade(move(lay('g_curly'),0,-62)),
 faux=lambda:fade(move(lay('t_mohawk'),0,14,.78,.5,o=(CX,372))),
 undercut=lambda:fade(cut(lay('t_slick'),1-smooth(405,470,yy))),
 smallafro=lambda:(lambda l:cut(l,1-SK*smooth(560,620,yy)))((lambda R:warp(lay('t_afro'),CX+(xx-CX)*R,470+(yy-470)*R))((lambda r:np.interp(r,(0,195,300),(0,195,385))/np.maximum(r,1))(np.hypot(xx-CX,(yy-470)*.92)))),
 curlybob=lambda:warp(pull(lay('k_curls'),.78,560,900),xx,np.interp(yy,(0,480,900,1280),(0,480,1130,1500))),
 asym=lambda:tips(move(lay('k_straight'),0,0,.94,1,o=(CX,500)),lambda x:np.where(x<CX,815,935-(x-CX)*.1),24,5),
 shaved=lambda:warp(lay('n_shaved'),xx,yy-24*smooth(-40,120,CX+120-xx)*smooth(560,420,yy)-10),
 pigtails=lambda:tips(lay('n_pig'),lambda x:np.where(np.abs(x-CX)>150,955+(np.abs(x-CX)-212)*.3-np.abs(np.abs(x-CX)-320)*.25,1280),75,4),
 lob=lambda:tips(move(lay('k_straight'),0,0,.94,1,o=(CX,500)),lambda x:905+np.abs(x-CX)*.12,30),
 flow=lambda:tips(pull(lay('k_wavy'),.72),lambda x:900-np.abs(x-CX)*.12,46,3,fine=.3),
 swept=lambda:over(tips(pull(lay('k_wavy'),.62),lambda x:920-np.abs(x-CX)*.1,46,6,fine=.3),cut(lay('t_slick'),1-smooth(560,640,yy))),
 sleek=lambda:over(lay('k_straight'),cut(lay('t_slick'),1-smooth(540,640,yy))),
 crowndown=lambda:over(lay('k_wavy'),cut(lay('n_crown'),1-smooth(560,620,yy))),
 halfbun=lambda:over(behind(bun(CX,262,.8,-75)),lay('k_wavy')),
 halfspace=lambda:over(lay('k_wavy'),bun(CX+165,300,.72),flip(bun(CX+165,300,.72))),
 manbun=lambda:over(bun(CX,262,.8,-75),cut(lay('t_slick'),1-smooth(610,650,yy))),
 topknot=lambda:over(bun(CX,232,1,-75),head('k_pony',660)),
 lowbun=lambda:over(behind(bun(CX+165,805,.95)),head('k_pony',660)),
 highpony=lambda:over(cut(behind(tail(CX+34,312,1.3,.98)),smooth(-10,10,xx-CX-np.interp(yy,(600,780,960),(40,150,255)))),cut(lay('t_slick'),1-smooth(610,650,yy))),
 curlpony=lambda:over(behind(warp(cut(lay('k_curls'),(yy>600)*(xx>CX+20)),(lambda c:c+(xx-c)/np.interp(yy,(640,700,800),(.3,.6,1)))(np.interp(yy,(640,800),(815,860))),yy-10)),head('k_pony',660)),
 puff=lambda:over(puff(CX,232,140),cut(lay('t_slick'),1-smooth(610,650,yy))),
 puffs=lambda:over(head('k_pony',660),puff(CX-190,310,112),puff(CX+190,310,112)),
 braids=lambda:over(braid(),flip(braid()),cut(head('k_braid',690),1)),
 dutch=lambda:over(braid(),flip(braid()),cut(lay('t_corn'),1-smooth(640,700,yy))),
)
def make(k):
    cv2.setNumThreads(1);im,a=S[k]();b=load('base');a=a[...,None];cv2.imwrite(f'{SRC}/x_{k}.png',(b*(1-a)+im*a).clip(0,255).astype(np.uint8));return k
if __name__=='__main__':
    K=[k for k in S if not ARGS or k in ARGS]
    with Pool(os.cpu_count()) as ex: list(ex.map(make,K))
    if os.environ.get('SHEET'):
        o=np.full((-(-len(K)//6)*330,6*330,3),255,np.uint8)
        for i,k in enumerate(K): m=cv2.resize(cv2.imread(f'{SRC}/x_{k}.png'),(330,330),interpolation=cv2.INTER_AREA);cv2.putText(m,k,(6,20),0,.6,(0,0,0),2);o[i//6*330:i//6*330+330,i%6*330:i%6*330+330]=m
        cv2.imwrite(os.environ['SHEET'],o)
