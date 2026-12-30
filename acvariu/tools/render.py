# Motorul de desen / The drawing engine. Autor / Author: Hunys with Claude AI, MIT.
import numpy as np, random
from PIL import Image, ImageDraw, ImageFilter
W,H=780,1688
rng=np.random.default_rng(5)
def noise(w,h,s):
    a=Image.fromarray((rng.random((max(2,h//s),max(2,w//s)))*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)
    return np.asarray(a,float)/255-.5
def fbm(w,h,s): return noise(w,h,s)+.5*noise(w,h,max(1,s//2))+.25*noise(w,h,max(1,s//4))
def img(rgb,a): return Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype(np.uint8),'RGBA')
def mix(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def ramp(u,pts): 
    x=[p[0] for p in pts]; return np.stack([np.interp(u,x,[p[1][k] for p in pts]) for k in range(3)],-1)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def background(top,mid,bot,caus=1.0):
    y=np.linspace(0,1,H)[:,None]*np.ones((1,W))
    c=ramp(y,[(0,top),(.45,mid),(1,bot)])
    X,Y=np.meshgrid(np.arange(W),np.arange(H))
    ray=np.zeros((H,W))
    for x0,w,s in ((120,45,.5),(330,25,.35),(470,70,.45),(700,35,.4)):
        ray+=s*np.exp(-(((X+Y*.22-x0-90)/w)**2))
    c=c+ (ray*np.clip(1-y*1.15,0,1))[...,None]*np.array([90,110,90])*caus
    c+=fbm(W,H,90)[...,None]*14
    return Image.fromarray(np.clip(c,0,255).astype(np.uint8)).convert('RGBA')
def leaf(layer,x,y,h,w,bend,col):
    S=2; m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
    t=np.linspace(0,1,40)
    cx=x+bend*t**2+np.sin(t*5+x)*8*t; cy=y-h*t
    wd=w*np.sin(np.pi*(t*.88+.12))**.8
    pts=list(zip(cx-wd,cy))+list(zip(cx+wd,cy))[::-1]
    d.polygon(pts,fill=255)
    X,Y=np.meshgrid(np.arange(W),np.arange(H))
    tt=np.clip((y-Y)/h,0,1); off=(X-np.interp(tt,t,cx))/(np.interp(tt,t,wd)+1)
    sh=.55+.55*tt+np.where(off<0,.16,-.12)+np.exp(-(off/.09)**2)*.35+fbm(W,H,7)*.22+np.sin(tt*90+np.abs(off)*9)*.035
    rgb=np.array(col,float)*sh[...,None]
    layer.alpha_composite(img(rgb,np.asarray(m,float)/255*.97))
def plants(scene,xs,h,w,cols,blur,n,y=1420,seed=1):
    r=random.Random(seed); L=Image.new('RGBA',(W,H))
    for x in xs:
        for _ in range(n):
            leaf(L,x+r.uniform(-45,45),y+r.uniform(-20,30),h*r.uniform(.45,1),w*r.uniform(.7,1.2),r.uniform(-90,90),r.choice(cols))
    scene.alpha_composite(L.filter(ImageFilter.GaussianBlur(blur)) if blur else L)
def pebble(scene,x,y,a,b,col):
    w,h=int(a*2)+4,int(b*2)+4
    X,Y=np.meshgrid((np.arange(w)-w/2)/a,(np.arange(h)-h/2)/b); r=X*X+Y*Y
    z=np.sqrt(np.clip(1-r,0,1)); l=np.clip(-.35*X-.7*Y+.62*z,0,1)
    rgb=np.array(col,float)*(.3+.95*l)[...,None]+(l**14)[...,None]*55+(rng.random((h,w))-.5)[...,None]*30
    scene.alpha_composite(img(rgb,np.clip((1-r)*5,0,1)),(int(x-w/2),int(y-h/2)))
def gravel(scene,cols,y0,size,n):
    ImageDraw.Draw(scene).polygon([(0,y0),(200,y0-35),(430,y0+5),(W,y0-25),(W,H),(0,H)],fill=tuple(int(v*.45) for v in cols[0])+(255,))
    r=random.Random(9)
    ys=sorted(r.uniform(y0-20,H) for _ in range(n))
    for y in ys:
        s=size*r.uniform(.55,1.5)*(.6+(y-y0)/(H-y0))
        pebble(scene,r.uniform(10,W-30),min(max(y,y0-20),H-30),s,s*r.uniform(.55,.8),r.choice(cols))
def stone(scene,cx,base,rw,rh,col):
    X,Y=np.meshgrid(np.arange(W),np.arange(H))
    nx=(X-cx)/rw; ny=(Y-base)/rh
    edge=nx*nx+ny*ny+fbm(W,H,90)*.6+fbm(W,H,30)*.1
    m=np.clip((1-edge)*25,0,1)*(Y<base+10)
    hgt=np.sqrt(np.clip(1-edge,0,1))*120+fbm(W,H,60)*55+fbm(W,H,18)*9
    gy,gx=np.gradient(hgt); nz=1/np.sqrt(gx**2+gy**2+1)
    l=np.clip((.4*gx+.75*gy+.55)*nz,0,1)
    rgb=np.array(col,float)*(.22+1.25*l)[...,None]+fbm(W,H,4)[...,None]*18
    scene.alpha_composite(img(rgb,m))

def cr(pts,closed=False,n=14):
    p=np.array(pts,float)
    p=np.vstack([p[-1],p,p[0],p[1]]) if closed else np.vstack([p[0],p,p[-1]])
    out=[]
    for i in range(1,len(p)-2):
        a,b,c,d=p[i-1],p[i],p[i+1],p[i+2]
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(p[-2])
    return [tuple(q) for q in out]
def fin(F,pts,root,col,alpha,rays=26):
    w,h=F.size; m=Image.new('L',(w,h),0); ImageDraw.Draw(m).polygon(cr(pts,True),fill=255)
    m=np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)),float)/255
    X,Y=np.meshgrid(np.arange(w),np.arange(h))
    ang=np.arctan2(Y-root[1],X-root[0]); d=np.hypot(X-root[0],Y-root[1]); dm=d[m>.5].max()
    st=(.5+.5*np.cos(ang*rays*2.6+np.sin(d/23)*1.2))**6
    a=m*alpha*(1-.5*smooth(d/dm,.35,1))*(1+st*.2)*(1+fbm(w,h,18)*.35)
    rgb=np.array(col,float)*(.95+st*.28+fbm(w,h,30)*.3)[...,None]
    F.alpha_composite(img(rgb,a))
def fish(scene,x,y,L,top,bot,colors,finc,flip=False,pattern=None,fins='std',angle=0,blur=0):
    S=2; l=L*S; w,h=int(l*2.1),int(l*1.9); ox,oy=int(l*.25),h//2
    F=Image.new('RGBA',(w,h))
    P=lambda u,v:(ox+u*l,oy+v*l)
    top=cr(top); bot=cr(bot)
    U=[p[0] for p in top]
    tv=lambda u:np.interp(u,U,[p[1] for p in top]); bv=lambda u:np.interp(u,[p[0] for p in bot],[p[1] for p in bot])
    from math import sin,pi
    def poly(a): return [P(u,v) for u,v in a]
    tail={'std':[(.93,-.04),(1.18,-.2),(1.34,-.22),(1.28,-.06),(1.3,.08),(1.35,.22),(1.17,.19),(.93,.05)],
          'betta':[(.92,-.07),(1.1,-.38),(1.34,-.52),(1.56,-.38),(1.63,-.1),(1.58,.16),(1.64,.36),(1.42,.54),(1.16,.44),(.92,.08)],
          'angel':[(.93,-.05),(1.15,-.19),(1.42,-.26),(1.33,0),(1.44,.25),(1.15,.19),(.93,.05)]}[fins]
    fin(F,poly(tail),P(.88,0),finc,.8)
    if fins=='betta':
        fin(F,poly([(.34,tv(.34)+.03),(.45,-.4),(.68,-.54),(.93,-.45),(1.05,-.26),(.82,tv(.82))]),P(.55,0),finc,.82)
        fin(F,poly([(.34,bv(.34)-.03),(.46,.45),(.66,.66),(.9,.62),(1.08,.34),(.84,bv(.84))]),P(.5,0),finc,.82)
        fin(F,poly([(.27,.14),(.3,.34),(.27,.55),(.35,.36),(.34,.14)]),P(.29,.1),finc,.85,8)
    elif fins=='angel':
        fin(F,poly([(.28,tv(.28)+.02),(.62,-.62),(.98,-.86),(.8,-.5),(.78,-.22),(.8,tv(.8))]),P(.5,0),finc,.62)
        fin(F,poly([(.32,bv(.32)-.02),(.66,.64),(1.02,.88),(.82,.5),(.78,.22),(.8,bv(.8))]),P(.5,0),finc,.62)
        d=ImageDraw.Draw(F); d.line(poly([(.3,.24),(.36,.52),(.47,.74),(.62,.92)]),fill=tuple(finc)+(200,),width=5,joint='curve')
    else:
        fin(F,poly([(.3,tv(.3)+.02),(.46,tv(.46)-.16),(.68,tv(.68)-.1),(.74,tv(.74)+.02)]),P(.5,0),finc,.75,16)
        fin(F,poly([(.55,bv(.55)-.02),(.66,bv(.66)+.13),(.82,bv(.82)+.09),(.8,bv(.8)-.02)]),P(.55,0),finc,.75,14)
    X,Y=np.meshgrid((np.arange(w)-ox)/l,(np.arange(h)-oy)/l)
    T=tv(X); B=bv(X); c=(T+B)/2; hh=np.maximum((B-T)/2,1e-4); v=(Y-c)/hh
    inside=np.clip((1-np.abs(v))*hh*l/1.5,0,1)*((X>=U[0])&(X<=U[-1]))
    nz=np.sqrt(np.clip(1-v*v,0,1))
    base=colors(X,v)
    if pattern: base=pattern(X,v,base)
    lit=np.clip(-.62*v+.72*nz,0,1)
    shade=.62+.55*lit
    body=smooth(X,.2,.3)*(1-smooth(X,.9,.99))
    cell=.026
    gx=X/cell; gy=(Y)/(cell*.8); gx=gx+(np.floor(gy)%2)*.5
    fx=gx%1-.5; fy=gy%1-.5; rr=np.hypot(fx+.12,fy)
    scale=(smooth(rr,.36,.52)*-.09+np.clip(-fx-fy,0,1)*.06)*body
    spark=np.asarray(Image.fromarray((rng.random((h//7,w//7))*255).astype(np.uint8)).resize((w,h),Image.NEAREST),float)/255
    rgb=base*(shade*(1+scale+fbm(w,h,16)*.16))[...,None]
    spec=np.exp(-((v+.42)/.17)**2)*nz*body
    rgb+=(spec*(75+spark*30*body))[...,None]
    rgb+=(smooth(np.abs(v),.75,1)*(v<0))[...,None]*np.array([45,60,60])
    gill=np.exp(-((X-(.27-.09*v*v))/.006)**2)*(np.abs(v)<.8)
    rgb*=(1-.3*gill)[...,None]; rgb+=(np.exp(-((X-(.29-.09*v*v))/.008)**2)*(np.abs(v)<.7)*30)[...,None]
    F.alpha_composite(img(rgb,inside))
    fin(F,poly([(.3,.04),(.45,.04),(.53,.13),(.47,.2),(.36,.14)]),P(.3,.05),finc,.5,10)
    mouth(F,X,Y,l)
    ex,ey=.135,float((tv(.135)+bv(.135))/2-(bv(.135)-tv(.135))*.12); er=.05
    dx=(X-ex)/er; dy=(Y-ey)/er; r=np.hypot(dx,dy)
    eye=ramp(r,[(0,(4,4,6)),(.52,(8,8,10)),(.6,(225,180,85)),(.84,(140,120,90)),(1,(40,34,30)),(3,(40,34,30))])
    eye=mix(eye,np.full(eye.shape,255.),np.clip((.2-np.hypot(dx+.28,dy+.3))*er*l/2,0,1)*.9)
    F.alpha_composite(img(eye,np.clip((1.04-r)*er*l/1.5,0,1)))
    F=F.resize((w//S,h//S),Image.LANCZOS)
    px,py=ox//S+L//2, oy//S
    if flip: F=F.transpose(Image.FLIP_LEFT_RIGHT); px=F.width-px
    F=F.rotate(angle,resample=Image.BICUBIC,center=(px,py))
    if blur: F=F.filter(ImageFilter.GaussianBlur(blur))
    sc=Image.new('RGBA',(W,H)); sc.paste(F,(int(x-px),int(y-py))); scene.alpha_composite(sc)
def finish(scene,name):
    X,Y=np.meshgrid(np.arange(W),np.arange(H))
    a=np.asarray(scene.convert('RGB'),float)
    vig=1-.38*(((X-W/2)/(W*.75))**2+((Y-H/2)/(H*.75))**2)
    a=a*vig[...,None]+rng.normal(0,2.6,(H,W))[...,None]
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
    d=Image.new('RGBA',(W,H)); dr=ImageDraw.Draw(d); r=random.Random(2)
    for _ in range(260):
        px,py=r.uniform(0,W),r.uniform(0,1300); s=r.uniform(.6,2.2)
        dr.ellipse([px,py,px+s,py+s],fill=(220,240,230,r.randint(30,110)))
    for k in range(24):
        px=700+r.uniform(-16,16); py=200+k*42+r.uniform(-10,10); s=r.uniform(3,10)
        dr.ellipse([px-s,py-s,px+s,py+s],fill=(220,250,255,28),outline=(230,250,255,120),width=1)
        dr.ellipse([px-s*.5,py-s*.6,px-s*.1,py-s*.2],fill=(255,255,255,210))
    im.alpha_composite(d); im.convert('RGB').save(f'/home/claude/acvariu/real/{name}.png')


flat=lambda stops: (lambda X,v: ramp(v,stops))
def mouth(F,X,Y,l):
    A=np.array(F).astype(float); rgb=A[...,:3]; al=A[...,3]
    u=np.clip(X,-.02,.09); vm=.012+.30*u+1.6*u*u; end=.062
    fade=(1-smooth(X,end*.55,end))*(X>-.03); d=Y-vm
    g=lambda o,w: np.exp(-((d-o)/w)**2)
    rgb*=(1+fade*(.22*g(-.013,.008)+.26*g(.016,.009)-.20*g(-.030,.008)-.24*g(.036,.010)))[...,None]
    rgb[:]=mix(rgb,np.zeros(rgb.shape)+np.array([245,135,85.]),np.clip(fade*(g(-.012,.010)+g(.014,.011)),0,1)*.28)
    rgb[:]=mix(rgb,np.zeros(rgb.shape)+np.array([92,34,14.]),g(0,.0036)*(1-smooth(X,end*.7,end*1.1))*.72)
    al*=1-np.clip((np.clip(.009-(X+.015)*.35,0,None)-np.abs(d))*l/1.5,0,1)
    A[...,:3]=np.clip(rgb,0,255); A[...,3]=al
    F.paste(Image.fromarray(A.astype(np.uint8),'RGBA'))
