# Desenează peștii și decorul / Draws the fish and the scenery. Autor / Author: Hunys with Claude AI, MIT.
# Folosire / Usage: python3 tools/gen_art.py   (numpy + Pillow)
import os
here=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here,'render.py')).read())
OUT=os.path.join(here,'..','app','src','main','assets')
def blank(): return Image.new('RGBA',(W,H))
def save(im,name,maxw=None):
    im=im.crop(im.getbbox())
    if maxw and im.width>maxw: im=im.resize((maxw,round(im.height*maxw/im.width)),Image.LANCZOS)
    im.save(os.path.join(OUT,name+'.png'),optimize=True)
def chub(k):
    top=[(-.012,.016),(-.006,-.014),(.008,-.048),(.035,-.108),(.12,-.21),(.28,-.28),(.48,-.27),(.68,-.17),(.86,-.065),(1,-.065)]
    bot=[(-.012,.016),(-.004,.052),(.012,.084),(.042,.13),(.14,.23),(.3,.29),(.5,.27),(.68,.17),(.86,.07),(1,.065)]
    return [(u,v*(k if u>.05 else 1)) for u,v in top],[(u,v*(k if u>.05 else 1)) for u,v in bot]
def sprite(name,prof,colors,finc,L,**kw):
    sc=blank(); fish(sc,W//2,H//2,L,prof[0],prof[1],colors,finc,**kw); save(sc,name)
# goldfish
sprite('gold',chub(1.12),flat([(-1,(226,88,20)),(-.35,(255,132,28)),(.25,(255,176,52)),(1,(255,232,170))]),(255,150,50),360)
# angelfish / scalar
def angel(X,v,base):
    for x0,w,k in ((.43,.055,1),(.74,.045,.9)):
        base=mix(base,np.full(base.shape,0.)+np.array([52,48,70.]),np.exp(-((X+v*.02-x0)/w)**4)*k)
    return mix(base,np.full(base.shape,0.)+np.array([255,214,90.]),smooth(-v,.45,.9)*.8)
ap=([(-.012,.016),(-.006,-.014),(.008,-.048),(.035,-.11),(.13,-.25),(.3,-.38),(.48,-.42),(.68,-.3),(.86,-.09),(1,-.07)],
    [(-.012,.016),(-.004,.052),(.012,.085),(.05,.14),(.17,.27),(.34,.37),(.52,.39),(.7,.26),(.86,.09),(1,.07)])
sprite('angel',ap,flat([(-1,(208,200,190)),(-.4,(240,235,224)),(0,(253,251,245)),(1,(255,238,232))]),(255,226,160),330,pattern=angel,fins='angel')
# neon
def neon(X,v,base):
    base=mix(base,ramp(v,[(-1,(20,180,225)),(1,(110,245,255))]),smooth(X,.1,.2)*(1-smooth(X,.8,.92))*np.exp(-((v+.2)/.22)**4))
    return mix(base,ramp(v,[(-1,(245,50,70)),(1,(255,90,90))]),smooth(X,.4,.55)*smooth(v,.08,.34))
sprite('neon',chub(.72),flat([(-1,(70,110,130)),(-.3,(140,180,190)),(.3,(230,238,235)),(1,(250,248,240))]),(205,238,245),300,pattern=neon)
# betta
def betta(X,v,base):
    return mix(base,ramp(v,[(-1,(20,60,150)),(1,(120,30,120))]),smooth(X,.55,.95)*.6+np.clip(fbm(X.shape[1],X.shape[0],40),0,1)*.6)
sprite('betta',chub(.68),flat([(-1,(24,30,100)),(-.3,(40,80,200)),(.3,(70,120,225)),(1,(150,90,170))]),(214,40,86),320,pattern=betta,fins='betta')
# guppy
def guppy(X,v,base):
    return mix(base,np.full(base.shape,0.)+np.array([255,120,40.]),smooth(X,.55,.85))
sprite('guppy',chub(.66),flat([(-1,(90,130,110)),(-.2,(160,195,170)),(.4,(225,230,200)),(1,(250,245,220))]),(255,110,60),300,pattern=guppy,fins='betta')
# harlequin / rasbora
def harl(X,v,base):
    return mix(base,np.full(base.shape,0.)+np.array([30,24,34.]),smooth(X,.45,.56)*np.clip(1-np.abs(v-.15)/(.75*(1-smooth(X,.5,1))+.12),0,1))
sprite('harl',chub(.8),flat([(-1,(150,90,60)),(-.2,(235,150,100)),(.4,(250,195,145)),(1,(240,220,200))]),(235,95,45),300,pattern=harl)
# plants
def plant(name,cols,h,w,n,seed):
    sc=blank(); plants(sc,[390],h,w,cols,0,n,y=1400,seed=seed); save(sc,name,260)
plant('plant_green',[(116,196,70),(150,214,82),(92,170,64)],620,30,13,8)
plant('plant_red',[(232,100,100),(248,140,118),(200,76,90)],440,27,13,9)
plant('plant_tall',[(100,184,66),(76,158,62)],880,26,9,11)
# rocks
sc=blank()
for x,y,a,b,col in ((330,1330,130,100,(138,150,160)),(470,1375,95,68,(160,150,146)),(230,1385,70,48,(120,134,148))): pebble(sc,x,y,a,b,col)
save(sc,'rocks')
# castle
sc=blank(); d=ImageDraw.Draw(sc)
def block(x0,y0,x1,y1,col):
    w,h=x1-x0,y1-y0; X=np.linspace(-1,1,w)[None,:]*np.ones((h,1))
    lit=.55+.55*np.clip(1-(X+.35)**2*.6,0,1)
    rgb=np.array(col,float)*lit[...,None]+fbm(w,h,6)[...,None]*40
    a=np.ones((h,w))
    for yy in range(0,h,28):
        rgb[yy:yy+3]*=.72
        for xx in range((yy//28%2)*22,w,44): rgb[yy:yy+28,xx:xx+3]*=.75
    sc.alpha_composite(img(rgb,a),(x0,y0))
col=(214,176,150)
block(290,1190,490,1380,col); block(230,1110,310,1380,col); block(470,1080,550,1380,col)
for x0,y0,x1 in ((230,1110,310),(470,1080,550),(290,1190,490)):
    for x in range(x0,x1-15,34): block(x,y0-24,x+20,y0,col)
d=ImageDraw.Draw(sc)
for cx,cy,r in ((390,1320,38),(270,1180,15),(510,1150,15)):
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(36,22,40,255)); d.rectangle([cx-r,cy,cx+r,cy+r*1.6],fill=(36,22,40,255))
save(sc,'castle',300)
# treasure chest
sc=blank()
block(300,1280,480,1380,(150,92,46)); d=ImageDraw.Draw(sc)
d.chord([300,1225,480,1335],180,360,fill=(172,108,52,255),outline=(70,40,18,255),width=5)
for x in (320,384,448): d.rectangle([x,1245,x+14,1380],fill=(240,196,72,255))
d.rectangle([300,1275,480,1290],fill=(240,196,72,255)); d.ellipse([374,1288,408,1322],fill=(255,222,110,255),outline=(120,86,20,255),width=4)
save(sc,'chest',220)
# gravel strip
sc=blank(); gravel(sc,[(214,180,140),(186,150,120),(236,210,170),(160,130,110),(204,160,140),(150,170,160)],1290,12,1300)
sc.crop((0,1240,W,H)).save(os.path.join(OUT,'gravel.png'),optimize=True)
# icon
ic=background((140,215,215),(56,140,150),(18,70,72)).crop((0,0,W,W))
g=Image.open(os.path.join(OUT,'gold.png')).convert('RGBA'); g=g.resize((700,round(g.height*700/g.width)),Image.LANCZOS)
ic.alpha_composite(g,(40,(W-g.height)//2)); ic.resize((192,192),Image.LANCZOS).save(os.path.join(here,'..','app','src','main','res','mipmap-xxxhdpi','ic_launcher.png'))
