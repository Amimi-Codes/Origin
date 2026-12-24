"""Paints the portrait maker's layers. python3 make.py <Vellum Front-Facing html> <out dir>
Keeps the painted parts of the original set, gives them new heads, and adds the species parts in paint.py."""
import sys,os,json,re,base64,io,subprocess,tempfile
from concurrent.futures import ProcessPoolExecutor as Pool
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import numpy as np,cv2
from PIL import Image
import heads as H,eyes as E,paint as Z,body as B
OUT=sys.argv[2] if len(sys.argv)>2 else ''
load=H.load
A=lambda a:Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def affine(a,px,py,sx=1,sy=1,rot=0,dx=0,dy=0):
    """each side about its own pivot (given for the viewer's left), mirrored on the right"""
    o=np.zeros_like(a)
    for s in(-1,1):
        h=a.copy();h[:,(slice(512,None) if s<0 else slice(0,512))]=0
        c=(px,py) if s<0 else (1010-px,py);r=np.radians(-rot*s);M=np.array([[np.cos(r)*sx,-np.sin(r)*sy],[np.sin(r)*sx,np.cos(r)*sy]])
        t=np.array(c)-M@np.array(c)+np.array([dx*-s*-1 if 0 else dx*(-s),dy]);m=h.copy();m[...,:3]*=m[...,3:]/255
        m=cv2.warpAffine(m,np.c_[M,t].astype(np.float32),(1024,1024),flags=cv2.INTER_CUBIC);al=np.clip(m[...,3:],0,255);m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);m[...,3:]=al
        o=np.where(al>0,m,o)
    return np.clip(o,0,255)
def scale(a,k,px,py,ky=None):
    m=a.copy();m[...,:3]*=m[...,3:]/255;ky=ky or k
    m=cv2.warpAffine(m,np.float32([[k,0,px-k*px],[0,ky,py-ky*py]]),(1024,1024),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);al=np.clip(m[...,3:],0,255);m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);m[...,3:]=al;return np.clip(m,0,255)
def relative(a,warm=0):
    """the set's eyes, noses and lips have tan skin baked in: keep only their light and shade, so they sit on any skin"""
    tan=np.array([190,122,82],np.float32);al=a[...,3:]/255;t=a[...,:3]*al+tan*(1-al)
    lum=lambda c:c@np.array([.3,.55,.15],np.float32);q=lum(t)/lum(tan)
    dk=np.clip(.965-q,0,1)*1.08;lt=np.clip((q-1.03)*.72,0,1);red=np.clip((t[...,0]/np.maximum(t[...,1],1)-1.75)/1.6,0,1)*warm
    u=np.clip(dk*1.5,0,1)[...,None];ink=np.array([118,48,34],np.float32)*(1-u)+np.array([34,9,10],np.float32)*u
    ink=ink*(1-red[...,None]*.6)+np.array([176,44,48],np.float32)*red[...,None]*.6;k=np.clip(np.maximum(dk*(1+.5*(1-u[...,0])),red*.5),0,1)
    o=np.zeros_like(a);o[...,:3]=np.where((lt>k)[...,None],np.array([255,232,200],np.float32),ink);o[...,3]=np.maximum(k,lt)*255
    o[...,3]*=np.clip(cv2.GaussianBlur((a[...,3]>40).astype(np.float32),(0,0),3.5)*1.9-.75,0,1);return o
def bend(a,k):
    yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32);m=a.copy();m[...,:3]*=m[...,3:]/255
    m=cv2.remap(m,xx,yy+k*np.clip(np.abs(xx-512)/56,0,1.6)**2,cv2.INTER_CUBIC);al=np.clip(m[...,3:],0,255);m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);m[...,3:]=al;return np.clip(m,0,255)
def level(a,rot=0,right=0):
    """straighten a mouth: turn it level, then mirror its better half about its own middle, onto x=512"""
    m=a.copy();m[...,:3]*=m[...,3:]/255;m=cv2.warpAffine(m,cv2.getRotationMatrix2D((512,612),rot,1),(1024,1024),flags=cv2.INTER_CUBIC)
    xs=np.where(((m[...,3]>90)&(m[...,:3].sum(-1)<230)).sum(0)>1)[0];c=int(round((xs[0]+xs[-1])/2));m=np.roll(m,512-c,1)
    f=m[:,::-1].copy();f=np.roll(f,1,1);m=np.where((np.arange(1024)<512)[None,:,None]==(not right),m,f)
    al=np.clip(m[...,3:],0,255);m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);m[...,3:]=al;return np.clip(m,0,255)
DY=24 # how far the mouth sits below where it was first painted
def lower(a):
    """beards open around the mouth, so they stretch down with it; the moustache stays under the nose"""
    y=np.arange(1024);s=(y-np.interp(y,[552,604,650,752],[0,DY,DY,0])).astype(np.float32);yy=np.repeat(s[:,None],1024,1);xx=np.repeat(np.arange(1024,dtype=np.float32)[None],1024,0)
    m=a.astype(np.float32).copy()
    if m.ndim==2: return cv2.remap(m,xx,yy,cv2.INTER_LINEAR)
    m[...,:3]*=m[...,3:]/255;m=cv2.remap(m,xx,yy,cv2.INTER_LINEAR);al=m[...,3:];m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);return m
def smooth(a):
    """noses were painted with hard patches up the bridge: keep the tip crisp and melt the rest into the skin"""
    yy=np.mgrid[0:1024,0:1024][0].astype(np.float32);k=np.clip((yy-512)/22,0,1)[...,None];m=a.copy();m[...,:3]*=m[...,3:]/255
    b=cv2.GaussianBlur(m,(0,0),7);b[...,:]*=.62;m=m*k*.92+b*(1-k);al=m[...,3:];m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);return m
def beast(n):
    import dragon;return dragon.split(HERE+'/drg/sheet.webp',*n)
def neck(a):
    yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32);u=np.clip((yy-690)/170,0,1);k=.8+.2*u*u*(3-2*u);m=a.copy();m[...,:3]*=m[...,3:]/255
    m=cv2.remap(m,505+(xx-512)/k+7,yy,cv2.INTER_CUBIC);al=np.clip(m[...,3:],0,255);m[...,:3]=np.where(al>0,m[...,:3]/np.maximum(al,1)*255,0);m[...,3:]=al;return np.clip(m,0,255)
def job(x):
    kind,n=x
    if kind=='dragon': return beast(n)
    import hashlib;p=f'{tempfile.gettempdir()}/{kind}-{n}-{hashlib.md5(open(Z.__file__,"rb").read()).hexdigest()}.npz'
    if not os.path.exists(p): f,l=paint(kind,n);np.savez(p,f=f,l=l)
    d=np.load(p);return d['f'],d['l']
def paint(kind,n):
    if kind=='horn': t,r=Z.HORNS[n];return Z.tubes(t,r)
    if kind=='tusk': t,r=Z.TUSKS[n];return Z.tubes(t,r,.1)
    return {'top':Z.HAIRTOP,'back':Z.HAIRBACK,'side':Z.HAIRSIDE}[kind][n]()
def main():
    src=open(sys.argv[1]).read();os.makedirs(H.P,exist_ok=True)
    for n,d in re.findall(r'"(\w+)":"([A-Za-z0-9+/=]{200,})"',src[src.index('files={'):]): open(H.P+n+'.png','wb').write(base64.b64decode(d))
    # hair, horns and dragons are slow, so they're kept between runs
    os.makedirs(OUT,exist_ok=True);box={};names={}
    # heads and the parts painted here are centred on x=505, the original art on 512: one shift brings them together
    def new(n):
        k,i=re.match(r'([a-z]+)(\d*)',n).groups();i=int(i or 0)
        return k in('head','neck','ears','earrings','horns','tusks','fangs','mark','detail','scar','aura') or (k,i) in(('beard',1),('sides',4)) or i>dict(top=3,back=4).get(k,99)
    def save(n,a):
        a=np.array(a).astype(np.float32);ys,xs=np.where(a[...,3]>3)
        if not len(ys): ys=xs=np.array([0]) # nothing there, such as horns on a crested dragon
        x,y,r,b=xs.min(),ys.min(),xs.max()+1,ys.max()+1;A(a[y:b,x:r]).save(f'{OUT}/{n}.webp',quality=86,alpha_quality=90,method=5);box[n]=[int(v) for v in(x+7*new(n),y,r-x,b-y)]
    def fill(n,al):
        a=np.zeros((1024,1024,4),np.float32);a[...,:3]=255;a[...,3]=al;save(n+'_f',a)
    def put(part,name,line,al=None):
        L=names.setdefault(part,[]);L.append(name);k=f'{part}{len(L)}'
        if line is not None: save(k,line)
        if al is not None: fill(k,al)
    def old(part,name,k,f=lambda a:a):
        put(part,name,f(load(k+'_line')),f(load(k+'_fill'))[...,3])
    vec={}
    for g,D in dict(mark=Z.MARK,detail=Z.DETAIL,scar=Z.SCAR,aura=Z.HALO).items():
        for n,s in D.items(): vec[g+n]=E.svg(s)
    R=Z.random.Random(9);pt=''.join(f'<path d="M{x:.0f} {y:.0f}l{R.uniform(-1,1):.1f} {R.uniform(2,4.5):.1f}"/>' for x,y in((R.uniform(310,700),R.uniform(560,765)) for _ in range(3600)))
    vec['stubble']=E.svg('<mask id="q"><g filter="url(#b9)"><path d="M300 540Q330 640 400 690Q505 790 610 690Q680 640 710 540L730 800H280Z" fill="#fff"/><path d="M430 566Q505 550 580 566L574 594Q505 580 436 594Z" fill="#fff"/><ellipse cx="505" cy="618" rx="72" ry="24" fill="#000"/></g></mask><g mask="url(#q)"><path d="M280 540H730V800H280Z" fill="#fff" opacity=".22"/><g stroke="#fff" stroke-width="1.5" opacity=".75">'+pt+'</g></g>')
    tmp=tempfile.mkdtemp();json.dump(vec,open(tmp+'/v.json','w'));
    import dragon
    jobs=[('dragon',(d,h)) for d in dragon.HEADS for h in range(4)]+[('horn',n) for n in Z.HORNS]+[('tusk',n) for n in Z.TUSKS]+[('top',n) for n in Z.HAIRTOP]+[('back',n) for n in Z.HAIRBACK]+[('side',n) for n in Z.HAIRSIDE]
    p=subprocess.Popen(['node',HERE+'/rs.cjs',tmp+'/v.json',tmp])
    with Pool(4) as ex: res=dict(zip(jobs,ex.map(job,jobs)))
    assert p.wait()==0
    V=lambda n:np.array(Image.open(f'{tmp}/{n}.png').convert('RGBA')).astype(np.float32)
    EYES={k:E.parts(k,relative) for k in(1,2,3)}
    # heads
    F,L=load('head_shape_1_fill'),load('head_shape_1_line');Rs=H.polar_mask(F[...,3],512);heads={}
    ck=np.zeros((1024,1024),np.float32)
    for x in(375,640): cv2.ellipse(ck,(x,525),(75,55),0,0,360,1,-1)
    L[...,3]*=1-.62*cv2.GaussianBlur(ck,(0,0),18)
    # the painted skull keeps a hard edge where its ear and hairline were: melt the shading there, but not the outline
    fa=(F[...,3]>128).astype(np.float32);d=cv2.distanceTransform(fa.astype(np.uint8),cv2.DIST_L2,5);yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32)
    k=np.clip((d-5)/7,0,1)*np.clip((610-yy)/70,0,1)*np.clip(np.maximum(np.abs(xx-505)-118,(330-yy)*.8)/26,0,1);k=k[...,None]
    q=L.copy();q[...,:3]*=q[...,3:]/255;w=(d>5).astype(np.float32);b=cv2.GaussianBlur(q*w[...,None],(0,0),20)/np.maximum(cv2.GaussianBlur(w,(0,0),20),.02)[...,None]
    q=q*(1-k)+b*k*.85;L=np.dstack([np.where(q[...,3:]>0,q[...,:3]/np.maximum(q[...,3:],1)*255,0),q[...,3]]).clip(0,255)
    # one clean ink line over the crown, where the painted one was broken up
    def crown(l,po):
        e=np.zeros((1024,1024),np.uint8);cv2.polylines(e,[np.int32(np.round(po*16))],True,255,4,cv2.LINE_AA,4);v=H.mask(po);dd=cv2.distanceTransform((v>.5).astype(np.uint8),cv2.DIST_L2,5);w=np.clip((400-yy)/60,0,1)
        l=l.copy();l[...,3]*=1-w*np.clip((13-dd)/5,0,1);o=np.clip(e/255*w*v*.85,0,1)[...,None];al=l[...,3:]/255;t=o+al*(1-o);l[...,:3]=(np.array([48,20,18],np.float32)*o+l[...,:3]*al*(1-o))/np.maximum(t,1e-4);l[...,3:]=t*255;return l
    for n in H.SH:
        po=H.outline(n);Rt=H.polar(po,512).astype(np.float32);put('head',n,crown(H.warp(L,Rs,Rt),po),H.mask(po)*255);heads[n]=[round(float(v),1) for v in Rt]
    heads['src']=[round(float(v),1) for v in Rs]
    lobe=(296,545);IN=2
    # ears sit behind the head, so its outline covers their roots
    ear=lambda **k:(lambda a:affine(a,*lobe,**{'dx':IN,**k}))
    old('ears','Human','ears_1',ear());old('ears','Small point','ears_2',ear(sx=.66,sy=.8));old('ears','Elf','ears_2',ear());old('ears','Long elf','ears_3',ear())
    old('ears','Drooping','ears_3',ear(rot=-34,sx=.95));old('ears','Upswept','ears_2',ear(rot=14,sx=.98,sy=1.06))
    for n in B.BUILD: al,l=B.body(n);put('neck',n,l,al)
    for n,(k,kw) in E.VAR.items():
        lids,white,op,disc,iris=EYES[k];T=lambda a:affine(a,419,445,**{'dx':kw.get('dx',0),'rot':kw.get('rot',0),'sx':.9*kw.get('sx',1),'sy':.93*kw.get('sy',1)})
        put('eyes',n,T(lids));i=len(names['eyes']);save(f'eyes{i}_w',T(white));q=np.dstack([np.full((1024,1024,3),255,np.float32),op*disc*255]);save(f'eyes{i}_i_f',T(q))
        iris=iris.copy();iris[...,3]*=op;save(f'eyes{i}_i',T(iris))
        for j,u in enumerate(E.PUP): p=E.pupil(k,u);p[...,3]*=op;save(f'eyes{i}_p{j+1}',T(p))
    names['iris']=list(E.PUP)
    for n,k,kw in(('Arched',1,{}),('Natural',2,{}),('Bushy',3,{}),('Thin',1,dict(sy=.55,sx=.96)),('Soft',2,dict(sy=.8,rot=9,dy=-3)),('Worried',2,dict(sy=.75,rot=22,dy=-4))):
        old('brows',n,f'brows_{k}',lambda a:affine(a,412,385,**{'dx':-1,**kw,'sx':.95*kw.get('sx',1)}))
    for n,k,x,y in(('Upturned',1,.88,.9),('Straight',2,.86,.9),('Broad',3,.88,.9),('Button',1,.74,.72),('Narrow',2,.7,.92),('Flat',3,1.02,.84),('Large',3,1.08,1.1)): put('nose',n,smooth(relative(scale(load(f'nose_{k}'),x,510,560,y))))
    for n,k,x,y,c in(('Soft smile',1,.84,.9,0),('Solemn',2,.88,.9,2),('Grin',3,.82,.9,0),('Gentle',2,.94,.88,9),('Calm',1,.78,.86,-4),('Full',2,.92,1.14,6),('Thin',2,.96,.62,6),('Broad smile',1,1.0,.88,4)): put('mouth',n,np.roll(relative(bend(scale(level(load(f'mouth_{k}'),*((-15,1) if k==3 else ())),x,512,612,y),c),1),DY,0))
    for n in B.FANG: put('fangs',n,B.fangs(n))
    for g,D in dict(mark=Z.MARK,detail=Z.DETAIL,scar=Z.SCAR,aura=Z.HALO).items():
        for n in D: put(g,n,V(g+n))
    names['dragon']=list(dragon.HEADS);names['dhorns']=list(dragon.HORNS)
    for (_,(d,h)),q in [x for x in res.items() if x[0][0]=='dragon']:
        k=f'dragon{dragon.HEADS.index(d)+1}h{h}';save(k,q['line']);fill(k,q['skin']);fill(k+'_e',q['eye'])
        if h: fill(k+'_h',q['horn'])
    for n in Z.HORNS: f,l=res['horn',n];put('horns',n,l,f);t=np.zeros((1024,1024,4),np.float32);t[...,:3]=255;t[...,3]=Z.tuck(n);save(f'horns{len(names["horns"])}_t',t)
    for n in Z.TUSKS: f,l=res['tusk',n];put('tusks',n,np.roll(l,DY,0),np.roll(f,DY,0))
    for i,n in enumerate(('High bun','Windswept','Crop')): old('top',n,f'hair_top_{i+1}')
    for n in Z.HAIRTOP: f,l=res['top',n];put('top',n,l,f)
    for i,n in enumerate(('Short','Long','Curls')): old('back',n,f'hair_back_{i+1}')
    old('back','Big curls','hair_back_3',lambda a:scale(a,1.2,512,430))
    for n in Z.HAIRBACK: f,l=res['back',n];put('back',n,l,f)
    for i,n in enumerate(('Wisps','Loose','Ringlets')): old('sides',n,f'hair_sides_{i+1}')
    for n in Z.HAIRSIDE: f,l=res['side',n];put('sides',n,l,f)
    for i,n in enumerate(('Wisp','Swept','Wave')): old('bangs',n,f'bangs_{i+1}')
    for i,n in enumerate(('Single','Twin','Beaded')): old('sides',n+' braid'+('s' if i else ''),f'hair_attach_{i+1}')
    put('beard','Stubble',None,lower(V('stubble')[...,3]))
    def tash(a): a=a.copy();a[608:]=0;a[596:608,:,3]*=np.linspace(1,0,12)[:,None];a[:,:,3]*=np.clip((102-np.abs(np.arange(1024)-512))/10,0,1);return a
    old('beard','Moustache','facial_hair_2',lambda a:lower(tash(a)));old('beard','Jawline','facial_hair_1',lower);old('beard','Goatee','facial_hair_2',lower);old('beard','Full','facial_hair_3',lower)
    def braid(suf):
        b=load('hair_attach_3'+suf);M=np.float32([[.62,0,512-.62*751],[0,.62,712-.62*365]]);b[...,:3]*=b[...,3:]/255;b=cv2.warpAffine(b,M,(1024,1024),flags=cv2.INTER_AREA)
        o=A(np.dstack([b[...,:3]/np.maximum(b[...,3:],1)*255,b[...,3]]));o.alpha_composite(A(load('facial_hair_2'+suf)));return np.array(o).astype(np.float32)
    put('beard','Braided',lower(braid('_line')),lower(braid('_fill'))[...,3])
    for part,o,ns in(('cloth','base_clothing',('Coat','Cloak','Star robe')),('armor','armor',('Leather','Chain','Plate'))):
        for i,n in enumerate(ns): put(part,n,load(f'{o}_{i+1}'))
    for i,c in enumerate(('#4a1d18','#172724','#1d1b30')):
        vec={'c':E.svg(f'<path d="M358 708Q505 610 652 708L650 800H360Z" fill="{c}"/><path d="M358 710Q505 612 652 710" fill="none" stroke="{E.INK}" stroke-width="5"/><g filter="url(#b9)"><path d="M366 734Q505 650 646 734V810H366Z" fill="#000" opacity=".45"/></g>')}
        json.dump(vec,open(tmp+'/c.json','w'));subprocess.run(['node',HERE+'/rs.cjs',tmp+'/c.json',tmp],check=True);save(f'cloth{i+1}_b',V('c'))
    for i,n in enumerate(('Fang','Sun','Garnet')): put('neckwear',n,neck(load(f'jewelry_{i+1}')))
    for i,n in enumerate(('Hoops','Moon','Emerald')): put('earrings',n,affine(load(f'earrings_{i+1}'),*lobe,dx=IN))
    for i,n in enumerate(('Ruby stud','Septum','Lip ring')): put('piercing',n,np.roll(load(f'face_piercing_{i+1}'),DY if i==2 else 0,0))
    for i,n in enumerate(('Patch','Monocle','Arcane')): put('eyewear',n,load(f'eye_ornament_{i+1}'))
    for i,n in enumerate(('Flowers','Comb','Circlet')): put('hairpiece',n,load(f'hair_accessory_{i+1}'))
    b=re.search(r"\.stage\{[^}]*url\('data:image/\w+;base64,([^']+)'",src);Image.open(io.BytesIO(base64.b64decode(b[1]))).convert('RGB').resize((1024,1024)).save(f'{OUT}/map.webp',quality=80)
    open(OUT+'/parts.js','w').write('// made by make.py\nconst PARTS='+json.dumps(names,separators=(',',':'))+',\n  BOX='+json.dumps(box,separators=(',',':'))+',\n  HEADS='+json.dumps(heads,separators=(',',':'))+';\n')
if __name__=='__main__': main()
