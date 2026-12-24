"""Artist 2 geometry kit. 1 unit = 1 inch. +X runs up-right on screen, -Y faces the viewer (lower right)."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler
pi=math.pi; sin=math.sin; cos=math.cos; rad=math.radians
MAT=None            # set to a function name->material
STACK=[None]; LOG=[None]
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); CACHE.clear(); R.seed(7)
def add(ob):
    bpy.context.scene.collection.objects.link(ob)
    if STACK[-1]: ob.parent=STACK[-1]
    if LOG[-1] is not None: LOG[-1].append(ob)
    return ob
class G:
    def __init__(s,x=0,y=0,z=0,rz=0,rx=0,ry=0,sc=1):
        s.e=bpy.data.objects.new('g',None); s.e.location=(x,y,z); s.e.rotation_euler=(rad(rx),rad(ry),rad(rz)); s.e.scale=(sc,)*3
    def __enter__(s): add(s.e); STACK.append(s.e); return s.e
    def __exit__(s,*a): STACK.pop()
CACHE={}
def put(key,fn,x,y,rz=0,z=0):
    """instance: geometry built once, mesh data shared"""
    with G(x,y,z,rz) as e:
        if key not in CACHE:
            LOG.append([]); STACK.append(e); fn(); STACK.pop(); CACHE[key]=(e,LOG.pop())
        else:
            src,obs=CACHE[key]; m={src:e}
            for o in obs:
                c=o.copy(); m[o]=c; bpy.context.scene.collection.objects.link(c)
            for o in obs: m[o].parent=m[o.parent]
def mk(vs,fs,mat,smooth=True,bev=0,seg=3,grain='x',sharp=40,sub=0,scale=80.):
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs],[],fs); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    uv=me.uv_layers.new(name='UVMap'); g='xyz'.index(grain); ou,ov=R.random()*3,R.random()*3
    o=[i for i in range(3) if i!=g]
    for p in me.polygons:
        n=[abs(c) for c in p.normal]; k=n.index(max(n))
        for li in p.loop_indices:
            c=me.vertices[me.loops[li].vertex_index].co
            if k==g: u,v=c[o[0]]*.15,c[o[1]]
            else: u=c[g]; v=c[o[1] if k==o[0] else o[0]]
            uv.data[li].uv=(u/scale+ou,v/(scale/2)+ov)
    for p in me.polygons: p.use_smooth=smooth
    if smooth and not bev: me.set_sharp_from_angle(angle=rad(sharp))
    ob=bpy.data.objects.new('m',me); me.materials.append(MAT(mat))
    if bev:
        b=ob.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=rad(32); b.harden_normals=True
    if sub:
        s=ob.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return add(ob)
def box(x,y,z,w,d,h,mat,bev=.2,grain='x',rz=0,rx=0,ry=0):
    a,b,c=w/2,d/2,h/2
    vs=[(i*a,j*b,k*c) for k in(-1,1) for j in(-1,1) for i in(-1,1)]
    fs=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]
    ob=mk(vs,fs,mat,bev=min(bev,min(w,d,h)*.45),grain=grain); ob.location=(x,y,z+c); ob.rotation_euler=(rad(rx),rad(ry),rad(rz)); return ob
def prism(poly,z0,z1,mat,bev=.15,axis='z',grain='x'):
    """2D polygon extruded along axis"""
    f={'z':lambda p,q,t:(p,q,t),'x':lambda p,q,t:(t,p,q),'y':lambda p,q,t:(p,t,q)}[axis]; n=len(poly)
    vs=[f(p,q,z0) for p,q in poly]+[f(p,q,z1) for p,q in poly]
    fs=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return mk(vs,fs,mat,bev=bev,grain=grain)
def loft(rings,mat,closed=True,cap=(1,1),grain='x',sharp=40,bev=0):
    n=len(rings[0]); vs=[p for r in rings for p in r]; fs=[]
    for i in range(len(rings)-1):
        for j in range(n if closed else n-1):
            k=(j+1)%n; fs.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    if cap[0]: fs.append(tuple(range(n))[::-1])
    if cap[1]: fs.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
    return mk(vs,fs,mat,grain=grain,sharp=sharp,bev=bev)
def circ(r,n=48): return [(r*cos(2*pi*i/n),r*sin(2*pi*i/n)) for i in range(n)]
def rrect(w,d,c,k=8):
    c=max(.01,min(c,w/2-.001,d/2-.001)); o=[]
    for q,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for i in range(k+1):
            a=pi/2*(q+i/k); o.append((sx*(w/2-c)+c*cos(a),sy*(d/2-c)+c*sin(a)))
    return o
def lathe(x,y,z,prof,mat,n=48,sharp=40,rx=0,ry=0,rz=0,cap=(1,1)):
    ob=loft([[(r*cos(2*pi*i/n),r*sin(2*pi*i/n),h) for i in range(n)] for r,h in prof],mat,sharp=sharp,cap=cap); ob.location=(x,y,z); ob.rotation_euler=(rad(rx),rad(ry),rad(rz)); return ob
def cyl(x,y,z,r,h,mat,r2=None,bev=.15,n=48,**k):
    r2=r if r2 is None else r2; b=min(bev,h*.4,r*.4,max(r2,.01)*.4)
    pr=[(max(.01,r-b),0)]+[(r-b+b*sin(a),b-b*cos(a)) for a in(.4,.8,1.2,1.57)]+[(r2-b+b*cos(a),h-b+b*sin(a)) for a in(0,.4,.8,1.2,1.57)]
    return lathe(x,y,z,pr,mat,n=n,**k)
def pad(x,y,z,w,d,h,mat,c=3,r=1.2,crown=.4,rz=0,rx=0,outl=None,k=8):
    """soft cushion"""
    f=outl or (lambda i:rrect(w-2*i,d-2*i,max(c-i,.3),k)); r=min(r,h/2); rs=[]
    for t in range(7):
        a=pi/2*t/6; rs.append([(p,q,r-r*sin(a)) for p,q in f(r-r*cos(a))][:]) if 0 else rs.append([(p,q,r-r*cos(a)) for p,q in f(r-r*sin(a))])
    for t in range(7):
        a=pi/2*t/6; rs.append([(p,q,h-r+r*sin(a)) for p,q in f(r-r*cos(a))])
    last=rs[-1]
    for s in(.92,.8,.6,.35,.1): rs.append([(p*s,q*s,h+crown*(1-s*s)) for p,q,_ in last])
    ob=loft(rs,mat,sharp=80); ob.location=(x,y,z); ob.rotation_euler=(rad(rx),0,rad(rz)); return ob
def leg(p0,p1,r0,r1,mat,n=20,sq=False):
    """round tapered member p0->p1; grain along its length"""
    p0,p1=Vector(p0),Vector(p1); d=p1-p0; L=d.length; rr=[]
    b=min(r0,r1)*.25; f=[(r0-b,0),(r0,b),(r1,L-b),(r1-b,L)]
    for r,h in f: rr.append([(h,a,c) for a,c in(rrect(2*r,2*r,r*.35,3) if sq else circ(r,n))])
    ob=loft(rr,mat,sharp=50); ob.location=p0; ob.rotation_mode='QUATERNION'; ob.rotation_quaternion=d.to_track_quat('X','Z'); return ob
def beam(p0,p1,w,t,mat,bev=.15,up='Z'):
    """board from p0 to p1, w across, t thick"""
    p0,p1=Vector(p0),Vector(p1); d=p1-p0
    ob=box(0,0,0,d.length,w,t,mat,bev); ob.location=(p0+p1)/2; ob.rotation_mode='QUATERNION'; ob.rotation_quaternion=d.to_track_quat('X',up); return ob
def rounded(pts,r,k=6,closed=False):
    P=[Vector(p) for p in pts]; o=[]; n=len(P)
    for i,p in enumerate(P):
        if not closed and i in(0,n-1): o.append(p); continue
        a,b=P[i-1]-p,P[(i+1)%n]-p; q=min(r,a.length*.48,b.length*.48); s,e=p+a.normalized()*q,p+b.normalized()*q
        for j in range(k+1): t=j/k; o.append(s*(1-t)**2+p*2*t*(1-t)+e*t*t)
    return o
def tube(pts,r,mat,round_=0,closed=False):
    pts=rounded(pts,round_,closed=closed) if round_ else [Vector(p) for p in pts]
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts): q.co=(*p,1)
    s.use_cyclic_u=closed; c.bevel_depth=r; c.bevel_resolution=5; c.use_fill_caps=True; s.use_smooth=True
    c.materials.append(MAT(mat)); return add(bpy.data.objects.new('c',c))
def ball(x,y,z,r,mat,sz=1):
    n=12; ob=lathe(x,y,z,[(max(.005,r*sin(pi*i/n)),-r*sz*cos(pi*i/n)) for i in range(n+1)],mat,n=24,sharp=180); return ob
def plate(poly,z,h,mat,bev=.25,grain='x'): return prism(poly,z,z+h,mat,bev,grain=grain)
def disc(x,y,z,r,h,mat,bev=.3): return lathe(x,y,z,[(r-bev,0)]+[(r-bev+bev*sin(a),bev-bev*cos(a)) for a in(.5,1,1.57)]+[(r-bev+bev*cos(a),h-bev+bev*sin(a)) for a in(0,.5,1,1.57)],mat,n=96)

# ---------- chairs. Local: sitter faces +Y, seat centred on origin ----------
def superel(a,b,t,n=2.6):
    c,s=cos(t),sin(t); return (a*abs(c)**(2/n)*(1 if c>=0 else -1), b*abs(s)**(2/n)*(1 if s>=0 else -1))
def tub(fab,legs='oak',sc=1.,back=31.,arm=25.,w=11.6,d=10.8,seat=18.5):
    # shell
    N=44; rings=[]; span=rad(128); th=1.7
    for i in range(N+1):
        u=-1+2*i/N; a=-pi/2+u*span
        e=1-max(0,(abs(u)-.95)/.05); e=math.sqrt(max(.02,1-(1-e)**2))   # round the front edge of the arm
        k=.5+.5*cos(min(1,abs(u)*1.15)*pi); top=arm+(back-arm)*k**.85; bot=seat-5+1.0*(1-k)
        cz=(top+bot)/2; hh=(top-bot)/2-(1-e)*.8; tt=th*e; sec=[]
        for (p,q) in rrect(tt,2*hh,tt*.48,4):
            fl=1+.10*((cz+q-bot)/(back-bot)); x,y=superel(w*fl+p,d*fl+p,a); sec.append((x,y,cz+q))
        rings.append(sec)
    loft(rings,fab,sharp=80)
    f=lambda i:[superel(w-.7-i,d-.6-i,2*pi*t/56) for t in range(56)]
    pad(0,.6,seat-4.6,0,0,4.6,fab,r=1.5,crown=.5,outl=f)
    if legs=='swivel': star(seat-4.6)
    else:
        for sx in(-1,1):
            for sy in(-1,1): leg((sx*9.6,sy*9.2,0),(sx*7.2,sy*6.8,seat-4.2),.62,.9,legs)
def star(top,r=11.5,n=5,mat='black'):
    cyl(0,0,3.6,1.5,2.6,mat); cyl(0,0,5,1.0,top-5,mat); cyl(0,0,top-1.2,3.2,1.3,mat)
    for i in range(n):
        a=2*pi*i/n+.3; c,s=cos(a),sin(a)
        leg((c,s,4.6),(r*c,r*s,3.3),.95,.6,mat)
        with G(r*c,r*s,0,math.degrees(a)+40): 
            for q in(-.55,.55): cyl(0,q+.4,1.25,1.25,.8,mat,rx=90,n=20)
            cyl(0,0,1.8,.4,1.6,mat,n=12)
def cafe(wood='oak',fab='olive',seat=18,back=31):
    """bentwood-ish cafe chair with curved back rail and padded round seat"""
    f=lambda i:[superel(8.6-i,8.3-i,2*pi*t/48,2.5) for t in range(48)]
    pad(0,0,seat-2.6,0,0,1.2,wood,r=.35,crown=0,outl=f); pad(0,0,seat-1.4,0,0,1.7,fab,r=.8,crown=.5,outl=lambda i:f(i+.5))
    for s in(-1,1):
        leg((s*8.2,8.0,0),(s*6.9,6.6,seat-2.2),.55,.8,wood)
        tube(rounded([(s*8.4,-9.6,0),(s*7.4,-7.6,seat-2),(s*8.2,-9.8,back-1)],6),.72,wood)
        tube([(s*7.7,7.4,7),(s*7.9,-8.5,7)],.42,wood)
    # curved back rest
    rs=[]
    for i in range(21):
        u=-1+i/10; x=9.1*u; y=-10.9+1.9*u*u; e=math.sqrt(max(.08,1-max(0,(abs(u)-.85)/.15)**2))
        rs.append([(x,y+p,back-2.8+q*e) for p,q in rrect(1.1,5.2,.5,4)])
    loft(rs,wood,sharp=70)
def outdoor(wood='oak',fab='olive'):
    """slatted garden armchair with loose cushion"""
    w,d=23,22
    for s in(-1,1):
        x=s*(w/2-1); leg((x,d/2-1.2,0),(x,d/2-1.2,24.3),.95,.95,wood,sq=True)
        leg((x,-d/2-1.6,0),(x,-d/2+1.8,16),.95,.95,wood,sq=True); leg((x,-d/2+1.8,15),(x,-d/2-2.6,34),.95,.8,wood,sq=True)
        ob=plate([(p,q) for p,q in rrect(2.9,d+1.5,1.2,5)],0,1.1,wood,.3,'y'); ob.location=(x,.2,24.2)
        beam((x,-d/2+1.8,13.6),(x,d/2-1.4,13.6),1,2.4,wood)
    box(0,d/2-1.2,12.4,w-3,1,2.4,wood); box(0,-d/2+1.8,12.4,w-3,1,2.4,wood)
    for i in range(6): box(0,-d/2+2.6+i*3.3,14.6,w-3.2,2.6,.8,wood)
    for z in(20.5,31.6):
        y=-d/2+1.8-(z-15)*.232; box(0,y,z,w-3,.9,2.4,wood,rx=13)
    for i in range(7):
        x=-7.8+i*2.6; beam((x,-d/2+.5,21.5),(x,-d/2-2.1,32.6),1.7,.5,wood,up='Y')
    pad(0,.6,15.3,w-4,d-3,2.7,fab,c=2.2,r=1.2,crown=.5)
def banquet(fab='cream',fr='black'):
    pad(0,0,15.6,16,16,2.8,fab,c=2.5,r=1.2,crown=.5,k=4)
    ob=pad(0,0,0,15.5,15,2.0,fab,c=5,r=.9,crown=.3,k=4); ob.location=(0,-8.8,21.5+7.5); ob.rotation_euler=(rad(-82),0,0); ob.rotation_euler=(rad(97),0,0); ob.location=(0,-7.6,28)
    for s in(-1,1):
        tube([(s*7,7,15.8),(s*7.4,7.8,0)],.5,fr); tube([(s*7.4,-9,0),(s*7,-7.2,16),(s*6.6,-9.2,34)],.5,fr,3)
# ---------- small things ----------
def bowl(x,y,z,r,h,mat='offwhite',foot=.45):
    pr=[(r*foot,0)]+[(r*foot+(r-r*foot)*sin(t*pi/2/8)**1.0,h*(1-cos(t*pi/2/8))) for t in range(1,9)]
    inn=[(max(.02,p-.28),q+.02 if i else q+.4) for i,(p,q) in enumerate(pr)][::-1]
    inn=[(p,max(q,.45)) for p,q in inn]; lathe(x,y,z,pr+[(r-.14,h+.12)]+inn+[(.02,.45)],mat,sharp=60)
def vase(x,y,z,s=1,mat='saddle'):
    pr=[(1.4,0),(2.3,.6),(3,2),(3.1,3.4),(2.4,5.2),(1.3,6.4),(1.1,7.4),(1.4,8.2),(1.15,8.2),(.8,7.3),(.8,6)]
    lathe(x,y,z,[(a*s,b*s) for a,b in pr],mat,sharp=70)
def sprigs(x,y,z,s=1,n=9,mat='leaf'):
    q=random.Random(5)
    for i in range(n):
        a=2*pi*i/n+q.random(); t=.35+.35*q.random(); L=(8+4*q.random())*s; pts=[]
        for j in range(6):
            u=j/5; pts.append((x+cos(a)*sin(t*u*1.4)*L*u,y+sin(a)*sin(t*u*1.4)*L*u,z+L*u*cos(t*u)))
        tube(pts,.09*s,mat)
        for j in range(2,6):
            for sd in(-1,1):
                p=pts[j]; ob=pad(0,0,0,2.3*s,1.0*s,.16*s,mat,c=.5*s,r=.07*s,crown=.1,k=3); ob.location=(p[0]+cos(a+sd)*s*.9,p[1]+sin(a+sd)*s*.9,p[2]); ob.rotation_euler=(sd*.4,-.5,a+sd)
def books(x,y,z,rz=8):
    with G(x,y,z,rz): box(0,0,0,11,8.5,1.1,'olive',.12); box(.4,.2,1.1,9.8,7.6,.9,'offwhite',.12,rz=5)
def mug(x,y,z,mat='offwhite',r=1.5,h=3.2): lathe(x,y,z,[(r*.8,0),(r*.95,.3),(r,h),(r-.2,h),(r-.25,.5),(.02,.5)],mat,n=28)
# ---------- tables ----------
def rtop(x,y,z,w,d,t,mat,c=.6,bev=.3): 
    ob=plate(rrect(w,d,c,6),0,t,mat,bev); ob.location=(x,y,z); return ob
def table(w,d,h,top='oak',legs='oak',t=1.4,splay=2.2,inset=5,r=(1.0,1.45),c=.6):
    rtop(0,0,h-t,w,d,t,top,c)
    for sx in(-1,1):
        for sy in(-1,1): leg((sx*(w/2-inset+splay),sy*(d/2-inset+splay),0),(sx*(w/2-inset),sy*(d/2-inset),h-t),r[0],r[1],legs,28)
    for sy in(-1,1): box(0,sy*(d/2-inset),h-t-2.6,w-2*inset,.9,2.6,legs)
    for sx in(-1,1): box(sx*(w/2-inset),0,h-t-2.6,.9,d-2*inset,2.6,legs,grain='y')
def steeltable(w,d,h,top,t=1.6,inset=7,z0=0):
    rtop(0,0,h-t,w,d,t,top)
    for s in(-1,1):
        x=s*(w/2-inset); y=d/2-3
        for q in(-1,1): box(x,q*y,z0,2.4,1.2,h-t-z0,'black',.12)
        box(x,0,z0,2.4,2*y,1.2,'black',.12); box(x,0,h-t-1.2,2.4,2*y,1.2,'black',.12)
def libchair(cloth='olive',legs='oak'):
    import lib
    g=lib.chair(0,0,0,cloth,legs)
    for o in g.o:
        m=o.matrix_world.copy(); o.parent=STACK[-1]; o.matrix_basis=m
        if LOG[-1] is not None: LOG[-1].append(o)
def tub(fab,legs='oak',**k): libchair(fab,legs)
