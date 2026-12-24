from kit2 import *
T=pi/180
def ringchairs(key,fn,n,Rr,a0=0,cx=0,cy=0):
    for i in range(n):
        a=a0+360*i/n; put(key,fn,cx+Rr*cos(a*T),cy+Rr*sin(a*T),a+90)
def picnic():
    W=72; h=30
    for i in range(5): box(0,(i-2)*5.75,h-1.5,W,5.45,1.5,'oak',.22)
    for s in(-1,1):
        for q in(5.75/2,-5.75/2): box(0,s*24+q,16.5,W,5.45,1.5,'oak',.22)
        x=s*24
        for q in(-1,1):   # slanted legs with level cuts
            prism([(q*24.5-3,0),(q*24.5+3,0),(q*8+3,h-1.5),(q*8-3,h-1.5)],x-.75,x+.75,'oak',.15,'x','z')
        box(x-s*1.5,0,11,1.5,59,5.4,'oak',.2,'y'); box(x-s*1.5,0,h-5,1.5,26,3.5,'oak',.2,'y')
        beam((x-s*2.2,0,13.5),(s*4,0,h-2.2),3.4,1.4,'oak',up='Y')
        for q in(-1,1):   # bolts
            for (yy,zz) in((q*15.4,14.6),(q*17.2,12.8),(q*9.2,27)): cyl(x-.75 if s<0 else x+.75,yy,zz,.42,.25,'black',ry=90*s,n=14)
    box(0,0,h-2.6,1.4,26,1.1,'oak',.2,'y')
    for s in(-1,1): box(0,s*24,15.4,1.4,11,1.1,'oak',.2,'y')
def patio():
    Rr=22; n=9; pit=2*Rr/n   # slatted round top
    for i in range(n):
        y0=-Rr+i*pit+.14; y1=y0+pit-.28; f=lambda y:math.sqrt(max(.2,Rr*Rr-y*y)); k=8
        ys=[y0+(y1-y0)*j/k for j in range(k+1)]
        pr=[(f(y),y) for y in ys]+[(-f(y),y) for y in reversed(ys)]
        if y0<0<y1:   # leave a gap for the pole
            pr1=[(f(y),y) for y in ys]+[(1.3,y1),(1.3,y0)]; pr2=[(-f(y),y) for y in reversed(ys)]+[(-1.3,y0),(-1.3,y1)]
            plate(pr1,27.6,1.3,'oak',.15); plate(pr2,27.6,1.3,'oak',.15)
        else: plate(pr,27.6,1.3,'oak',.15)
    for a in(45,135,225,315): leg((19*cos(a*T),19*sin(a*T),0),(15*cos(a*T),15*sin(a*T),26.5),.95,1.3,'oak')
    lathe(0,0,25.2,[(16.5,0),(17.6,0),(17.6,2.4),(16.5,2.4),(16.5,0)],'oak',cap=(0,0)); box(0,0,25.6,2.4,33,2,'oak',.2,'y')
    ringchairs('od',lambda:outdoor('oak','olive'),4,31,45)
    # umbrella
    lathe(0,0,0,[(9.5,0),(10,.5),(10,2),(9.3,2.7),(3,3.4),(1.8,4),(1.8,9),(1.1,9.2)],'black',n=64)
    cyl(0,0,4,.85,94,'oak'); C=48; zr,zt=82,99; M=8; K=9
    def pt(a,t):   # a in ribs, t 0 top..1 rim
        i=math.floor(a+1e-9); f=a-i; p0,p1=[((C*t)*cos(2*pi*(j+.5)/M),(C*t)*sin(2*pi*(j+.5)/M)) for j in(i,i+1)]
        s=4*f*(1-f); z=zt+(zr-zt)*(t**1.25)-1.3*s*t*t; k=1-.034*s*t
        return ((p0[0]*(1-f)+p1[0]*f)*k,(p0[1]*(1-f)+p1[1]*f)*k,z)
    A=[m+j/K for m in range(M) for j in range(K)]
    rings=[[pt(a,t) for a in A] for t in[.07+.93*j/12 for j in range(13)]]
    val=[(x*1.002,y*1.002,z-3.6-1.0*abs(sin(pi*(i%K)/K*1))) for i,(x,y,z) in enumerate(rings[-1])]; rings.append(val)
    ob=loft(rings,'cream',cap=(0,0),sharp=24); m=ob.modifiers.new('s','SOLIDIFY'); m.thickness=.22
    cap=[[(p[0],p[1],p[2]+1.4) for p in [pt(a,t) for a in A]] for t in(.012,.1,.2,.24)]; ob=loft(cap,'cream',cap=(1,0),sharp=24); m=ob.modifiers.new('s','SOLIDIFY'); m.thickness=.22
    for m in range(M):
        p=pt(m,.985); q=pt(m,.45); tube([(0,0,zt-1.2),(q[0],q[1],q[2]-.6),(p[0],p[1],p[2]-.5)],.32,'oak'); tube([(0,0,zt-22),(q[0],q[1],q[2]-.8)],.28,'oak'); ball(p[0]*1.012,p[1]*1.012,p[2]-.3,.55,'oak')
    cyl(0,0,zt-23.5,1.7,3,'black'); ball(0,0,zt+3.1,1.5,'oak'); cyl(0,0,zt+.8,.8,2,'oak')
    mug(9,-9,28.9); mug(-9,8,28.9); bowl(-9,-8,28.9,4,2,'offwhite')
def stadium(L,W,n=20):
    r=W/2; c=L/2-r; return [(c+r*cos(a),r*sin(a)) for a in[-pi/2+pi*i/n for i in range(n+1)]]+[(-c+r*cos(a),r*sin(a)) for a in[pi/2+pi*i/n for i in range(n+1)]]
def cards():
    L,W=84,44; h=30
    plate(stadium(L-3,W-3),h-3.2,2.6,'walnut',.4); plate(stadium(L-12.5,W-12.5),h-1,.9,'felt',.1)
    lathe(0,0,0,[(.01,0),(.01,.01)],'felt',n=6)
    # walnut race track + padded rail
    def track(off,sec,mat,sh=80):
        path=stadium(L-2*off,W-2*off,22); n=len(path); rs=[]
        for i,(x,y) in enumerate(path):
            a,b=path[i-1],path[(i+1)%n]; t=Vector((b[0]-a[0],b[1]-a[1])).normalized(); nx,ny=t.y,-t.x
            rs.append([(x+nx*p,y+ny*p,z) for p,z in sec])
        loft(rs+[rs[0]],mat,cap=(0,0),sharp=sh)
    track(7.6,[(p,h-.62+q) for p,q in rrect(3.2,1.3,.2,3)],'walnut',45)
    track(3,[(p,h+.25+q*.62) for p,q in rrect(6,6,2.9,6)],'blackleather')
    for s in(-1,1):
        x=s*20; box(x,0,2.2,3.2,20,h-5.2,'walnut',.35,'z'); box(x,0,0,5,30,2.6,'walnut',.5,'y'); box(x,0,h-5.4,4.4,30,2.3,'walnut',.4,'y')
    box(0,0,9,40,1.6,5,'walnut',.3)
    seats=[]
    for x in(-25,0,25): seats+=[(x,-30,0),(x,30,180)]
    seats+=[(-51.5,0,-90),(51.5,0,90)]
    for x,y,r in seats: put('tc',lambda:tub('saddle','walnut',back=30.5),x,y,r)
    for i in range(8):  # cup holders and chips
        x,y,r=seats[i]; q=.75; a=math.atan2(y,x)
        with G(x*.0,0,0): pass
    q=random.Random(3); cols=['offwhite','black','felt2','oxblood']
    for (x,y) in((-22,-12),(0,-12),(22,-12),(-22,12),(0,12),(22,12),(-32,0),(32,0)):
        for j in range(3):
            n=q.randint(4,9); c=cols[q.randint(0,3)]; dx,dy=(j-1)*1.9,q.random()*.5
            for t in range(n): cyl(x+dx+q.random()*.12,y+dy+q.random()*.12,h-.1+t*.24,.85,.235,c if t%4 else 'offwhite',n=24,bev=.05)
        rc=q.random()*30-15
        for t in(0,1):
            vx,vy=(x*.72,y*.55) if abs(y)>1 else (x*.78,0); box(vx+(t*2.1 if abs(y)>1 else 0),vy+(t*.3 if abs(y)>1 else t*2.1),h-.09+t*.05,2.5,3.5,.05,'offwhite',.02,rz=rc+t*12+(90 if abs(y)<1 else 0))
    for t in range(5): box(-5.6+t*2.8,0,h-.09,2.5,3.5,.06,'offwhite',.02)
    for t in range(9): cyl(5+q.random()*5,3.4+q.random()*2.4,h-.1+.2*(t//4),.85,.235,cols[t%4],n=24,bev=.05,rx=0)
def foosball():
    L,W,h=56,30,36
    for s in(-1,1): box(0,s*(W/2-.6),h-14,L,1.3,14,'walnut',.3); box(s*(L/2-.6),0,h-14,1.3,W-2.4,14,'walnut',.3,'y')
    box(0,0,h-14,L-2,W-2,1,'walnut'); box(0,0,h-6.6,L-2.4,W-2.4,.5,'felt',.05)
    for s in(-1,1): box(0,s*(W/2-.6),h,L,2.2,.8,'walnut',.3); box(s*(L/2-.6),0,h,2.2,W-2.4,.8,'walnut',.3,'y')
    z0=h-6.05; tube([(0,-W/2+1.4,z0),(0,W/2-1.4,z0)],.12,'offwhite'); tube([(4.5*cos(a),4.5*sin(a),z0) for a in[2*pi*i/40 for i in range(40)]],.12,'offwhite',closed=True)
    for s in(-1,1):
        tube([(s*(L/2-1.4),-7,z0),(s*(L/2-9),-7,z0),(s*(L/2-9),7,z0),(s*(L/2-1.4),7,z0)],.12,'offwhite'); box(s*(L/2-1.28),0,h-6,.3,8,3.4,'black',.1)
    conf=[(1,'offwhite'),(2,'offwhite'),(3,'black'),(5,'offwhite'),(5,'black'),(3,'offwhite'),(2,'black'),(3,'black')]; conf=[(3,'offwhite'),(2,'offwhite'),(3,'black'),(5,'offwhite'),(5,'black'),(3,'offwhite'),(2,'black'),(3,'black')]
    for i,(n,c) in enumerate(conf):
        x=-L/2+4.2+i*(L-8.4)/7; near=c=='offwhite'; sh=(2.2 if i%3==0 else -1.6 if i%3==1 else .6); z=h-2.6
        o=6+sh; y0,y1=(-W/2-o,W/2+3.5-sh) if near else (-W/2-3.5-sh,W/2+o)
        tube([(x,y0,z),(x,y1,z)],.32,'steel')
        ye=y0 if near else y1; sg=-1 if near else 1; tube([(x,ye,z),(x,ye+sg*4.6,z)],.72,'black'); 
        for s in(-1,1): cyl(x,s*(W/2+.05),z,.95,.35,'black',rx=-90*s,n=20)
        for k in range(n):
            y=(k-(n-1)/2)*(22/max(n,3))+sh*.5; tl=(i*37%5-2)*9
            with G(x,y,z,0,0,tl): box(0,0,-3.2,.75,.95,3.4,c,.2); box(0,0,-3.6,1.15,1.05,1.0,c,.25); ball(0,0,1.0,.62,c); box(0,0,-1,.9,1.7,1.5,c,.35)
    ball(3,-4,z0+.65,.68,'offwhite')
    for sx in(-1,1):
        for sy in(-1,1): leg((sx*(L/2-3.2),sy*(W/2-2.8),0),(sx*(L/2-3.2),sy*(W/2-2.8),h-14),1.5,2.1,'walnut',sq=True); cyl(sx*(L/2-3.2),sy*(W/2-2.8),0,1.9,1,'black')
def shuffleboard(L=108):
    W,h=27,31
    box(0,0,h-3,L-7,20,3,'oak',.15)
    for s in(-1,1): box(0,s*(W/2-.75),h-8,L,1.5,10,'walnut',.4); box(s*(L/2-.75),0,h-8,1.5,W-3,10,'walnut',.4,'y')
    box(0,0,h-8,L-2,W-2,1.2,'black',.1); z=h+.01
    for s in(-1,1):
        for d in(6,12): box(s*(L/2-3.5-d),0,z,.3,19.8,.03,'black',0.001)
        box(s*(L/2-3.5-34),0,z,.3,19.8,.03,'black',.001)
    q=random.Random(2)
    for i,(x,y) in enumerate([(38,4),(33,-5),(41,-2),(27,2),(-40,6),(-41,-4),(-37,1),(30,7)]):
        c='offwhite' if i%2 else 'oxblood'; cyl(x,y,h,1.25,.55,'steel',n=32); cyl(x,y,h+.5,.85,.45,c,n=32)
    for s in(-1,1):
        x=s*(L/2-20); box(x,0,0,5,22,2.4,'walnut',.5,'y'); box(x,0,2,3.8,15,h-10,'walnut',.5,'z'); box(x,0,h-10,5,22,2.2,'walnut',.5,'y')
    box(0,0,9,L-42,1.8,5.5,'walnut',.3)
def gameroom():
    with G(4,30): shuffleboard()
    with G(-6,-34): foosball()
def sixchairs(key,fn,w,d,g=6,n=2,ends=True):
    for i in range(n):
        x=(i-(n-1)/2)*(w-10)/n
        put(key,fn,x,-d/2-g,0); put(key,fn,x,d/2+g,180)
    if ends: put(key,fn,-w/2-g,0,-90); put(key,fn,w/2+g,0,90)
def chandelier():
    table(84,40,30,'walnut','walnut'); sixchairs('t',lambda:tub('cream','walnut'),84,40)
    bowl(16,3,30,6,3,'offwhite'); vase(-14,-2,30,1,'olive'); sprigs(-14,-2,36,1.1)
    z=64; r=15   # dome shade
    pr=[(r*sin(a),z+9.5*cos(a)) for a in[pi/2-pi/2*i/14*.93 for i in range(15)]]
    lathe(0,0,0,[(r-.35,z-.1)]+pr+[(1.6,z+9.8),(1.5,z+12),(.9,z+12.6)],'black',n=96,sharp=60,cap=(0,1))
    lathe(0,0,0,[((r-.4)*sin(a),z+9.1*cos(a)) for a in[pi/2-pi/2*i/12 for i in range(12)]],'offwhite',n=96,cap=(0,1))
    ball(0,0,z+2.5,2.4,'glow'); tube([(0,0,z+12),(0,0,104)],.2,'black'); cyl(0,0,104,2.8,1.1,'black')
def linen(L,w,z,hang,mat='linen'):
    """strip of cloth across the table along x, hanging off both ends"""
    r=.7; e=L/2+.15; path=[(-e-r*.6,z-hang),(-e-r*.6,z-hang*.66),(-e-r*.55,z-hang*.33),(-e-r*.45,z-1.2),(-e-.2,z-.3),(-e+.35,z+.12)]
    path+=[(-L/2+1+(L-2)*i/30,z+.15) for i in range(31)]; path+=[(-a,b) for a,b in path[:6]][::-1]; N=len(path); K=26; rs=[]
    for x,zz in path:
        dr=max(0,(z-zz)/hang); ring=[]
        for k in range(K+1):
            y=-w/2+w*k/K; o=dr*(.5*sin(k/K*pi*5)+.35*sin(k/K*pi*2+1)); ring.append((x+math.copysign(o+.45*dr,x),y*(1-.03*dr),zz))
        rs.append(ring)
    ob=loft(rs,mat,closed=False,cap=(0,0),sharp=180); m=ob.modifiers.new('s','SOLIDIFY'); m.thickness=.16; m.offset=1
    for s in(-1,1):   # hem line and fringe
        x0=rs[0] if s<0 else rs[-1]
        for k in range(0,K*2+1):
            i=k/2; a=x0[int(i)]; b=x0[min(K,int(i)+1)]; p=[a[j]+(b[j]-a[j])*(i%1) for j in range(3)]; tube([p,(p[0],p[1],p[2]-1.5)],.09,mat)
        for yy in(-1,1): tube([(x+0,yy*(w/2-.9),z+.34) for x in(-L/2+1,L/2-1)],.06,'offwhite') if s>0 else None
def runner():
    table(76,38,30,'oak','oak'); linen(76,14,30,10); bowl(0,0,30.3,7,3.6,'offwhite')
    q=random.Random(1)
    for (x,y,z,r) in((-2.4,-1.2,32.2,2.2),(2.2,-1.6,32.2,2.1),(.1,2.3,32.2,2.2),(0,-.2,34.4,2.0)): ball(x,y,z,r,'pear',.94)
    for x in(-17,17): lathe(x,0,30.3,[(2.2,0),(2.2,.5),(.6,1),(.5,5),(1.1,5.4),(1.1,6.2),(.5,6.2)],'black'); cyl(x,0,36.2,.45,7,'offwhite',n=16); 
def setting(mat='olive'):
    ob=plate(rrect(18,13,1.2,6),0,.14,mat,.04); ob.location=(0,0,0)
    lathe(0,.4,.14,[(3.2,0),(4.4,.25),(5.3,.75),(5.2,.85),(4.1,.42),(.02,.38)],'offwhite',n=64,sharp=60)
    lathe(0,.4,.55,[(2.2,0),(3,.2),(3.7,.65),(3.6,.75),(2.8,.35),(.02,.3)],'offwhite',n=64,sharp=60)
    box(-7,.2,.14,2.6,7.5,.35,'linen',.12)
    def fork(x):
        beam((x,-3.6,.6),(x,1,.6),.5,.16,'steel',.05); pad(x,2.4,.52,.95,3.2,.16,'steel',c=.4,r=.07,crown=0,k=3)
    fork(-7); beam((6.4,-3.6,.32),(6.4,.4,.32),.52,.18,'steel',.05); pad(6.4,2.2,.24,.75,4.4,.14,'steel',c=.3,r=.06,crown=0,k=3)
    beam((7.7,-3.6,.32),(7.7,.8,.32),.42,.18,'steel',.05); pad(7.7,2.3,.24,1.3,2.2,.2,'steel',c=.6,r=.08,crown=0,k=4)
    lathe(7.2,7.6,0,[(1.2,0),(1.35,.2),(1.5,4),(1.38,4),(1.2,.5),(.02,.5)],'smoke',n=32)
def placemat():
    table(56,40,30,'oak','oak')
    for x in(-13.5,13.5): put('s',setting,x,-12,0,30); put('s',setting,x,12,180,30)
    vase(0,0,30,.62,'saddle'); sprigs(0,0,33.8,.55,7)
def lazysusan():
    Rr=30; disc(0,0,28.4,Rr,1.6,'oak',.35)
    lathe(0,0,0,[(13.5,0),(14,.4),(14,1.4),(13,2),(6,3.2),(4,6),(3.4,14),(4,22),(7,27),(10,28.4)],'oak',n=72,sharp=60)
    cyl(0,0,30,4,.7,'black'); disc(0,0,30.7,13,1.0,'walnut',.3); z=31.7
    for i,(m,r,h) in enumerate([('offwhite',3.4,1.9),('black',2.5,1.5),('offwhite',2.6,1.5),('saddle',3.3,1.9),('offwhite',2.5,1.5),('olive',2.7,1.6)]):
        a=60*i*T+.2; bowl(8.6*cos(a),8.6*sin(a),z,r,h,m)
    vase(0,0,z,.75,'offwhite'); 
    ringchairs('t',lambda:tub('olive','oak'),6,Rr+7,0)
    for i in range(6):
        a=60*i*T; x,y=22*cos(a),22*sin(a); lathe(x,y,30,[(2.8,0),(3.7,.2),(4.5,.65),(4.4,.75),(3.5,.36),(.02,.32)],'offwhite',n=48,sharp=60)
def restaurant():
    n=3; p=42; W=n*p
    # banquette: plinth, seat pads, channelled back
    box(0,31,0,W-2,18,4,'black',.2); box(0,30.5,4,W,22,9.5,'walnut',.4); box(0,41.2,4,W+1.2,3.4,34,'walnut',.4)
    for i in range(n): pad((i-1)*p,29.5,13.3,p-.3,20.5,5,'olive',c=1.6,r=1.4,crown=.5)
    m=21; cw=W/m
    for i in range(m):
        ob=pad(0,0,0,cw-.1,17.5,3.8,'olive',c=1.3,r=1.7,crown=.25,k=4); ob.location=((i-(m-1)/2)*cw,40.6,28); ob.rotation_euler=(rad(84),0,0)
    for i in range(n):
        x=(i-1)*p; rtop(x,8,28.2,25,28,1.5,'oak',1.2); cyl(x,8,1.0,1.4,26.6,'black'); lathe(x,8,0,[(9,0),(9.3,.3),(9.2,.8),(2.5,1.6),(1.6,3)],'black',n=64); box(x,8,27.2,14,3,1,'black'); 
        put('c',lambda:cafe('oak','olive'),x,-13.5,0)
        for s in(-1,1): lathe(x,8+s*8.2,29.7,[(2.8,0),(3.7,.2),(4.5,.65),(4.4,.75),(3.5,.36),(.02,.32)],'offwhite',n=48,sharp=60)
        vase(x-6,8,29.7,.5,'saddle'); lathe(x+8,3.5,29.7,[(1.1,0),(1.4,3.6),(1.28,3.6),(1.1,.5),(.02,.5)],'smoke',n=28); lathe(x+8,12.5,29.7,[(1.1,0),(1.4,3.6),(1.28,3.6),(1.1,.5),(.02,.5)],'smoke',n=28)
def cloth(Rr,h,mat='offwhite',folds=16,flo=.6):
    n=folds*10; rs=[[(.92*Rr*cos(2*pi*i/n),.92*Rr*sin(2*pi*i/n),h) for i in range(n)]]
    for t in range(13):
        u=t/12; z=h-(h-flo)*u; rr=[]
        for i in range(n):
            a=2*pi*i/n; w=(u**.7)*(1.5*sin(folds*a)+.6*sin(5*a+1)); r=Rr+(.0 if t else -.5)+2.6*u+w; rr.append((r*cos(a),r*sin(a),z if t else h-.12))
        rs.append(rr)
    loft(rs,mat,cap=(1,0),sharp=60)
def eventspace():
    D=54   # parquet floor, 9 ft square of 3 ft panels
    box(0,0,0,2*D+4,2*D+4,.9,'walnut',.4); k=18
    for i in range(6):
        for j in range(6):
            o=(i+j)%2
            for s in range(3):
                q=(s-1)*k/3; x,y=(i-2.5)*k,(j-2.5)*k
                box(x+(0 if o else q),y+(q if o else 0),.85,k-.12 if o else k/3-.12,k/3-.12 if o else k-.12,.25,'oak',.05,'x' if o else 'y')
    for cx,cy in((-119,0),(119,0),(0,119),(0,-119)):
        def tb(): cloth(30,30); vase(0,0,30,.9,'saddle'); sprigs(0,0,35.5,1.3,11); 
        def pl(): lathe(0,0,0,[(3.4,0),(4.4,.2),(5.3,.75),(5.2,.85),(4.1,.42),(.02,.38)],'cream',n=32)
        put('tb',tb,cx,cy)
        for i in range(8):
            a=i*45*T+22.5*T; put('pl',pl,cx+22.5*cos(a),cy+22.5*sin(a),0,30)
        ringchairs('b',lambda:banquet('olive','black'),8,41,22.5,cx,cy)
def screen():
    # panelled wall piece: plaster slab with oak slats centre
    box(0,13,0,104,4,92,'plaster',.5); n=33; w=72
    for i in range(n): box((i-(n-1)/2)*w/n,10.6,3.4,w/n-.75,1,88,'oak',.15,'z')
    box(0,10.7,0,104,.8,3.4,'plaster',.2)
    with G(0,8.6,44): 
        box(0,0,0,58,1.5,33,'black',.3); box(0,-.85,.6,57,.25,31.8,'glass',.05); box(0,1.2,8,20,2,16,'black')
    L,d,h=70,17,25
    with G(0,-.5): 
        rtop(0,0,h-1.2,L,d,1.2,'walnut',.4); box(0,0,6,L-.4,d-.4,1.2,'walnut'); 
        for x in(-L/2+.8,L/2-.8): box(x,0,7.1,1.2,d-.4,h-8.3,'walnut',.2,'z')
        box(0,.8,7,L-2,d-3,h-8.4,'black',.1)
        for i in range(4):
            x=(i-1.5)*(L-2.6)/4; box(x,-d/2+1.0,7.35,(L-2.6)/4-.25,.9,h-8.9,'walnut',.15); box(x+(5.8 if i%2==0 else -5.8),-d/2+.4,h-8,.5,.7,4.5,'black',.12)
        for sx in(-1,1):
            for sy in(-1,1): leg((sx*(L/2-6),sy*(d/2-2.5),0),(sx*(L/2-6),sy*(d/2-2.5),6),.6,.8,'black')
        books(-22,0,h); vase(24,0,h,1.1,'offwhite'); sprigs(24,0,h+7,1.0); bowl(15,-2,h,3,1.7,'saddle')
def workbench():
    L,W,h=72,27,35
    for i in range(4): box(0,(i-1.5)*W/4,h-3.6,L,W/4-.05,3.6,'oak',.18)
    for s in(-1,1): box(s*(L/2+.9),0,h-3.7,2,W+.3,3.8,'oak',.3,'y')
    for sx in(-1,1):
        for sy in(-1,1): box(sx*(L/2-12),sy*(W/2-3.2),0,3.6,3.6,h-3.6,'oak',.3,'z')
        box(sx*(L/2-12),0,4.5,2,W-9,4,'oak',.25,'y'); box(sx*(L/2-12),0,h-8,2,W-9,4,'oak',.25,'y')
    for sy in(-1,1): box(0,sy*(W/2-3.2),5,L-27,2,5,'oak',.25)
    for i in range(5): box(-20+i*10,0,8.8,9.7,W-9,.9,'oak',.12,'y')
    for i in range(8): cyl(-24+i*7,-W/2+3.4,h-.02,.42,.05,'black',n=20,bev=.01)
    # front vise at the left
    x=-23; y=-W/2-3.4; box(x,y,h-9.2,15,2.6,9,'oak',.45); cyl(x,y-1.2,h-6,1.5,.9,'black',rx=90,n=28); cyl(x,y-2,h-6,1.0,3.4,'black',rx=90,n=24); tube([(x-5.2,y-4.4,h-7),(x+5.2,y-4.4,h-5)],.42,'steel')
    for s in(-1,1): ball(x+s*5.3,y-4.4,h-6+s*1.02,.75,'black'); cyl(x+s*4.4,-W/2+.4,h-6,.5,3.4,'steel',rx=90,n=20)
    box(x,-W/2-.6,h-6.5,14,1.2,6,'oak',.2)
    # end vise
    box(L/2+4.6,-6,h-5,2.4,14,5,'oak',.4,'y'); cyl(L/2+5.6,-6,h-2.8,.9,3.2,'black',ry=90,n=24); tube([(L/2+8.2,-10.5,h-3.2),(L/2+8.2,-1.5,h-2.4)],.4,'steel'); cyl(L/2+1.8,-9.5,h-2.8,.5,2.2,'steel',ry=90); cyl(L/2+1.8,-2.5,h-2.8,.5,2.2,'steel',ry=90)
    # hand plane
    with G(-2,-3,h,22):
        plate(rrect(11,2.7,.9,5),0,.35,'black',.08); 
        for s in(-1,1): prism([(-3,.2),(4,.2),(3,1.5),(0,1.8),(-2,1.2)],s*1.2-.1,s*1.2+.1,'black',.04,'y')
        beam((-1.8,0,1.2),(1.0,0,4.2),2.0,.25,'steel',.05,up='Z'); lathe(3.9,0,.3,[(.55,0),(.4,.7),(.75,1.5),(.7,2),(.3,2.3)],'walnut',n=24,sharp=70); tube(rounded([(-3.6,0,.4),(-2.9,0,2.2),(-3.9,0,3.9)],1.2),.6,'walnut')
    # mallet
    with G(16,3,h,-28): box(0,0,0,3.4,6,3.2,'walnut',.4,'y'); leg((1,0,1.6),(12,0,1.0),.55,.7,'oak')
    # chisels in a row
    for i in range(3):
        with G(-14+i*3.2,6,h+.5,8-4*i): leg((0,-4.4,0),(0,-.4,.1),.6,.5,'walnut'); beam((0,-.5,.1),(0,4.6,-.2),.45+.22*i,.16,'steel',.04)
    # square and a workpiece
    with G(24,-7,h,14): box(0,0,0,1.2,5,.7,'walnut',.12,'y'); box(4.2,2.0,.25,8.6,1.1,.12,'steel',.03)
    box(4,8.6,h,24,4,1.1,'walnut',.15,rz=-4)
    # clamps / box on the shelf
    box(8,0,9.7,14,10,7,'walnut',.3); box(8,-5.1,12.6,4,.3,1.4,'black',.1); box(-10,1,9.7,18,7,1.4,'oak',.15); box(-9,1,11.1,17,6,1.4,'walnut',.15,rz=4)
def doorfit():
    H,W,t=94,74,5.2; ow,oh=36,80
    for s in(-1,1): box(s*(ow/2+(W-ow)/4),0,0,(W-ow)/2,t,oh+.0,'plaster',.05,'z')
    box(0,0,oh,W,t,H-oh,'plaster',.05)
    for y in(-t/2-.4,t/2+.4):   # casing
        for s in(-1,1): box(s*(ow/2+1.6),y,0,3.4,.9,oh+3.3,'oak',.2,'z')
        box(0,y,oh-.1,ow+6.6,.95,3.4,'oak',.2)
    for s in(-1,1): box(s*(ow/2-.35),0,0,.8,t+.2,oh,'oak',.1,'z'); box(s*(ow/2+3.3+(W/2-ow/2-3.3)/2),-t/2-.3,0,W/2-ow/2-3.4,.7,4.6,'offwhite',.2)
    box(0,0,oh-.8,ow,t+.2,.8,'oak',.1); box(0,0,0,ow,t+1,.5,'oak',.2)
    # tabletop on its long edge, tipped, sliding through. Bottom edge rests on a moving blanket strip
    L,D,th=78,42,1.8
    with G(0,-14,.75,98,0,0):
        with G(0,0,0,0,-7): ob=rtop(0,0,0,L,D,th,'walnut',1.5,.3); ob.location=(0,0,D/2); ob.rotation_euler=(rad(90),0,0)
        for q in(-26,26): box(q,0,-.7,9,7,.75,'olive',.3)
def compare():
    steeltable(96,44,29,'walnut',1.8,9)
    for sx in(-1,1):
        for sy in(-1,1): cyl(-9+sx*22,-4+sy*9.5,29,1.5,2.6,'black')
    ob=rtop(-9,-4,31.6,60,32,1.8,'oak')
def metric():
    W,D,h=72,36,30; steeltable(W,D,h,'oak',1.6,7)
    y=-D/2+3.2; z=h+.05; w=3.0
    box(-1.5,y,z,W-3.4+3,w,.1,'offwhite',.02).location.x=-1.6
    x0=-W/2; box(x0-.18,y,h-.9,.22,w,1.15,'steel',.04)
    cm=1/2.54
    for i in range(1,169):
        x=x0+i*cm; k=2.9 if i%50==0 else 1.7 if i%10==0 else 1.1 if i%5==0 else .6
        box(x,y-w/2+k/2,z+.1,.34 if i%10==0 else .13,k,.02,'black',.001)
    for i in range(1,17):
        if i%2: continue
        t=bpy.data.curves.new('t','FONT'); t.body=str(i*10); t.size=1.7; t.extrude=.012; t.align_x='RIGHT'; t.materials.append(MAT('black')); o=add(bpy.data.objects.new('t',t)); o.location=(x0+i*10*cm-.25,y+.05,z+.115)
    with G(W/2-3.6,y,h):   # case
        prism([(-2.6,0),(2.6,0),(2.6,3.2),(1.6,4.6),(-1.2,4.6),(-2.6,3.2)],-1.7,1.7,'olive',.45,'y'); lathe(.1,-1.68,2.3,[(1.5,0),(1.5,.1),(1.35,.16)],'black',rx=90,n=32); box(-1.9,0,4.2,1.6,1.1,.6,'black',.2,ry=-40); box(2.75,0,.8,.3,1.0,3.2,'steel',.1)
    # carpenter pencil
    with G(18,3,h,-24): leg((-3.5,0,.28),(2.6,0,.28),.28,.28,'walnut',6); leg((2.6,0,.28),(3.7,0,.28),.28,.04,'offwhite',6)
    books(-14,6,h,14)
def kidchair(col='olive'):
    s=11.5
    ob=plate(rrect(11.5,11.5,2.6,6),0,1.1,'oak',.3); ob.location=(0,0,s-1.1); pad(0,0,s,10.2,10.2,.8,col,c=2.4,r=.4,crown=.25)
    for q in(-1,1): leg((q*5.4,5.2,0),(q*4.2,4,s-1),.6,.8,'oak'); leg((q*5.4,-5.8,0),(q*4.2,-4.2,s-1),.6,.8,'oak'); leg((q*4.1,-4.8,s-.4),(q*4.7,-6.4,22),.55,.5,'oak')
    rs=[]
    for i in range(17):
        u=-1+i/8; e=math.sqrt(max(.06,1-max(0,(abs(u)-.7)/.3)**2)); rs.append([(6.1*u,-6.9+1.1*u*u+p,20.4+q*e) for p,q in rrect(.95,5,.45,4)])
    loft(rs,'oak',sharp=70)
def kids():
    ob=plate(rrect(32,22,4,8),0,1.2,'oak',.35); ob.location=(0,0,19)
    for sx in(-1,1):
        for sy in(-1,1): leg((sx*13.6,sy*8.8,0),(sx*11.8,sy*7,19),.9,1.3,'oak')
    put('k',kidchair,-3,-15.5,-6); put('k',kidchair,3,15.5,176)
    z=20.2
    for (x,y,c,r) in((-10,3,'walnut',10),(-6,3.4,'offwhite',-8),(-8.2,-3.8,'saddle',30)): box(x,y,z,2.5,2.5,2.5,c,.22,rz=r)
    box(-8,3.2,z+2.5,2.5,2.5,2.5,'olive',.22,rz=16)
    # arch
    ar=[(3,0),(3,2.6)]+[(5.75+2.75*cos(a),2.6+2.75*sin(a)) for a in[pi-pi*i/14 for i in range(15)]][1:-1]+[(8.5,2.6),(8.5,0)]
    prism([(1.2,0)]+[(3.6,0)]+[(5.75+2.15*cos(a),2+2.15*sin(a)) for a in[pi-pi*i/14 for i in range(15)]]+[(7.9,0),(10.3,0),(10.3,5.4),(1.2,5.4)],-1.2,1.2,'olive',.18,'y').location=(0,3.2,z)
    prism([(2.4,0),(9.1,0),(5.75,3.2)],-1.2,1.2,'saddle',.2,'y').location=(0,3.2,z+5.4)
    cyl(8.5,-4.5,z,1.25,2.5,'offwhite'); cyl(4,-5.5,z+1.2,1.2,2.6,'walnut',ry=90,rz=30); ball(0,-3.5,z+1.2,1.2,'oxblood')
    # blocks on the floor
    box(-23,-13,0,2.6,2.6,2.6,'walnut',.25,rz=25); box(-19,-18,0,2.6,2.6,2.6,'offwhite',.25,rz=50)
def vanity():
    L,D,h=44,18,30
    rtop(0,0,h-1.1,L,D,1.1,'walnut',.8); box(0,.5,h-6.6,L-3,D-3,5.6,'walnut',.25)
    for s in(-1,1):
        for i in(0,): box(s*10.2,-D/2+1.7,h-6.3,19.6,.8,5,'walnut',.18); ball(s*10.2,-D/2+1.0,h-3.8,.62,'brass')
        for q in(-1,1): leg((s*(L/2-2.4),q*(D/2-2.4),0),(s*(L/2-3.2),q*(D/2-3),h-6.4),.65,1.0,'walnut')
    # round mirror on a small stand
    mz=h+15.5; my=4.6
    cyl(0,my,h,4.2,.7,'brass'); cyl(0,my+.6,h+.6,.45,3.6,'brass')
    with G(0,my,mz,0,-4): lathe(0,.45,0,[(11.4,0),(12,.15),(12,.9),(11.4,1.1)],'brass',rx=90,n=96); lathe(0,-.6,0,[(11.35,0),(11.35,.12)],'mirror',rx=90,n=96)
    vase(-16,2,h,.75,'offwhite'); sprigs(-16,2,h+4.6,.75,7); 
    cyl(13,1,h,1.3,2.4,'saddle'); cyl(13,1,h+2.4,.7,1.0,'black'); cyl(16.6,2.8,h,1.0,3.6,'offwhite'); cyl(16.6,2.8,h+3.6,.5,1.2,'brass'); ob=plate(rrect(9,5,1,5),0,.4,'offwhite',.12); ob.location=(14.6,1.6,h-.02) if 0 else (12,-4.8,h); ball(11,-5,h+.8,.55,'brass'); 
    # stool
    with G(2,-20):
        f=lambda i:circ(8.4-i,56); pad(0,0,13.4,0,0,4.8,'cream',r=2.1,crown=.7,outl=f); cyl(0,0,12.4,7.4,1.2,'walnut')
        for a in(45,135,225,315): leg((7.6*cos(a*T),7.6*sin(a*T),0),(5.6*cos(a*T),5.6*sin(a*T),12.6),.6,.95,'walnut')
def massage():
    L,W,h=73,30,28
    for s in(-1,1): pad(s*(L/4+.02),0,h-3.6,L/2-.06,W,3.6,'cream',c=3.2,r=1.3,crown=.25)
    for s in(-1,1): box(0,s*(W/2-1.2),h-7.4,L-3,1.1,3.9,'oak',.3); box(s*(L/2-1.6),0,h-7.4,1.1,W-3,3.9,'oak',.3,'y')
    for s in(-1,1):
        for x in(-L/2+6,-L/2+11,L/2-11,L/2-6)[:]: pass
        for sx in(-1,1): 
            leg((sx*(L/2-5),s*(W/2-2.6),0),(sx*(L/2-9),s*(W/2-2.6),h-5),1.0,1.15,'oak',sq=True); cyl(sx*(L/2-5),s*(W/2-2.6),0,1.35,1.1,'black',n=24)
        for sx in(-1,1): tube([(sx*(L/2-6.4),s*(W/2-2.6),9),(0,s*(W/2-2.6),h-7)],.12,'black')
    for sx in(-1,1): box(sx*(L/2-6.4),0,7.6,1.4,W-6,2.4,'oak',.3,'y',ry=sx*-9)
    # face cradle: horseshoe pad on two rods at the left end
    cx=-L/2-8.5; pts=[]
    path=[Vector((cx+4.6*cos(a)*1.15,4.7*sin(a),0)) for a in[rad(52)+rad(256)*i/28 for i in range(29)]]; rs=[]
    for i,p in enumerate(path):
        t=(path[min(28,i+1)]-path[max(0,i-1)]).normalized(); e=math.sqrt(max(.05,1-max(0,(abs(i-14)/14-.86)/.14)**2)); rs.append([(p.x+t.y*q*e,p.y-t.x*q*e,h-1.4+z*e) for q,z in rrect(4.2,3.1,1.45,6)])
    loft(rs,'cream',sharp=80); 
    for s in(-1,1): tube([(-L/2+2,s*4,h-5),(-L/2-3,s*4,h-5),(-L/2-5,s*4,h-3.2)],.45,'black',1)
    box(cx,0,h-3.4,9,9.5,.6,'oak',.2)
    # rolled towel, folded towel
    cyl(L/2-10,-8,h+2.8,2.7,16,'olive',rx=-90,bev=.7); 
    for i in range(3): pad(-10,2,h+.3+i*1.25,13,9,1.3,'offwhite',c=.9,r=.6,crown=.1)
    with G(-6,-33):
        f=lambda i:circ(7.4-i,56); pad(0,0,17,0,0,3.4,'cream',r=1.5,crown=.4,outl=f); star(17.2,10.5)
ORDER='picnic patio cards gameroom chandelier runner placemat lazysusan restaurant eventspace screen workbench doorfit compare metric kids vanity massage'.split()
