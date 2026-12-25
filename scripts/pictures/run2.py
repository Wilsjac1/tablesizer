import sys; sys.path.insert(0,'/tmp/pics')
import lib, kit2, bpy, os, shutil
lib.FLAT.update({'saddle':('#80604a',.55,.06,6),'felt':('#5f6850',1,.1,5),'blackleather':('#33302d',.5,.06,6),'felt2':('#55603f',.9,0,1),'oxblood':('#7a3b32',.5,0,1),'glow':('#fff4dc',.6,0,1),'pear':('#7c805c',.6,.03,4),
 'smoke':('#c9c4b8',.15,0,1),'plaster':('#eee7da',.95,.03,2),'glass':('#262524',.18,0,1),'brass':('#a8966f',.35,0,1),'mirror':('#d9d6cf',.04,0,1)})
def M(n):
    m=lib.mat(n)
    if n=='mirror': b=m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value=1
    if n=='glow': b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.9,.7,1); b.inputs['Emission Strength'].default_value=.8
    return m
kit2.MAT=M
SS=lambda i:1.5 if '-f' in sys.argv and i!='eventspace' else 1
import scenes2, json, numpy as np
from PIL import Image, ImageFilter
def post(id,ss,gain=.6,maxpx=1100,save=True):
    im=Image.open(f'/tmp/pics/work/{id}_raw.png').convert('RGBA'); a=np.asarray(im).astype(np.float32); al=a[...,3]; rx,ry=im.size
    near=np.asarray(Image.fromarray(((al>=250)*255).astype('uint8')).filter(ImageFilter.MaxFilter(23 if id=='runner' else 5)))>0
    obj=np.clip((a[...,:3].sum(-1)-20)/50,0,1)*near; sh=np.clip((al-20)*255/230,0,255)*gain
    al=np.where(al>=250,255,obj*al+(1-obj)*sh); a[...,:3]*=np.where(near,1,0)[...,None]; a[...,3]=al; a[...,:3]*=al[...,None]/255
    ch=[Image.fromarray(a[...,i]).resize((round(rx/ss),round(ry/ss)),Image.LANCZOS) for i in range(4)]; b=np.stack([np.asarray(c) for c in ch],-1); al=np.clip(b[...,3:],0,255)
    rgb=np.where(al>.5,b[...,:3]*255/np.maximum(al,.5),0); im=Image.fromarray(np.concatenate([np.clip(rgb,0,255),al],-1).round().astype('uint8'),'RGBA')
    im=im.crop(im.getchannel('A').point(lambda q:255 if q>2 else 0).getbbox()); inches=round(im.width/6.02,1)
    if max(im.size)>maxpx: q=maxpx/max(im.size); im=im.resize((round(im.width*q),round(im.height*q)),Image.LANCZOS)
    bg=Image.new('RGBA',im.size,'#e6e3dc'); bg.alpha_composite(im); bg.convert('RGB').save(f'/tmp/pics/work/{id}_view.png')
    if save:
        q=90; p=f'/home/user/tablesizer/img/family/{id}.webp'
        while True:
            im.save(p,quality=q,method=6,alpha_quality=90)
            if os.path.getsize(p)<118000 or q<50: break
            q-=5
        json.dump([inches,*im.size],open(f'/tmp/pics/{id}.json','w')); print(id,inches,im.size,os.path.getsize(p)//1024,'KB q',q,flush=True)
if '-p' in sys.argv:
    for i in sys.argv[2:]: post(i,1.5)
    sys.exit()
fin='-f' in sys.argv; ids=[a for a in sys.argv[1:] if a[0]!='-']
for i in ids:
    try:
        lib.begin(); kit2.CACHE.clear(); kit2.R.seed(7); getattr(scenes2,i)()
        lib.render(i,samples=26 if fin else 12,ss=SS(i),family=False); post(i,SS(i),save=fin)
    except Exception as e:
        import traceback; traceback.print_exc()
