import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
# head end of a 60 in bed, cut to 52 in long, head at the far side; nightstand on the right
def bed():
    g=Group(box(0,0,5,62,54,7,'oak',.6), box(0,28,0,64,3,40,'oak',.9,grain='x'), box(0,25.4,16,58,2.6,20,'linen',1))
    for a,b in corners(62,54,4): g.add(cyl(a,b,0,1,5.4,'oak',1.3))
    g.add(cushion(0,0,11.4,60,52,10.5,'white',2.4,.4))
    g.add(cushion(0,-8.5,13.4,63,37,10.2,'olive',2.6,.7), cushion(0,8.6,19.8,62.4,8,4.3,'linen',1.8,.3))
    g.add(cushion(0,-14.5,12.6,64.6,13,11.9,'cream',2.6,.7))
    for s in (-1,1): g.add(cushion(s*14.8,18.6,21.6,27,15,6,'white',2.8,1.7,tilt=24), cushion(s*14,14.2,22.4,22,12,5,'cream',2.4,1.5,tilt=32))
    return g
bed().move(-14,0)
x=33+14/2-7+12; H=25
g=Group()
for a,b in corners(22,17,2): g.add(leg(a,b,9,'walnut',(.8*(a>0)-.8*(a<0),.8*(b>0)-.8*(b<0)),.95,.6))
g.add(box(0,.3,8.6,21.6,16.2,H-9.6,'walnut',.4), top(0,0,22,17,H,'walnut',1.1,.8))
for z in (9.4,16.8): g.add(box(0,-8,z,20.4,.9,6.7,'walnut',.2), lathe([(0,0),(.35,0),(.4,.7),(.75,1),(.7,1.5),(0,1.6)],'brass',0,0,0))
for o,z in ((g.o[-1],20.2),(g.o[-3],12.8)): o.matrix_world=Matrix.Translation((0,-8.4,z))@Matrix.Rotation(pi/2,4,'X')
g.add(tablelamp(-2.5,2.5,H,'white',h=19,r=6.2), cup(6.5,-2.5,H,'clay',1.3))
g.move(x-4.5,17)
render('nightstand')
