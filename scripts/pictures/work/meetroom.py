import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
# room 168 x 132, floor slab 2.2 thick, one screen wall at the far left end
Z=2.2; L,W=172,136
prism(rounded(L,W,3,6),0,Z-.5,'floor',.3); prism(rounded(L-1.2,W-1.2,2.4,6),Z-.6,.6,'flooroak',.12)
g=Group(prism([(x,y) for x,y in rounded(150,112,2,4)],0,.35,'rug',.12))

g.move(3,-6,0,Z)
t=Group(top(0,0,96,48,30,'walnut',1.7,2.5))
for s in (-1,1): t.add(box(s*27,0,0,11,25,1,'black',.3), box(s*27,0,1,7,20,27.4,'black',.9))
t.add(cyl(0,0,30,3.6,.9,'black',bevel=.3), cup(-22,14,30,'clay'), books(24,-12,30,8,('greendeep','paper')))
for x in (-30,0,30): t.add(officechair(x,33,180,'cream',turn=18+x), officechair(x,-33,0,'cream',turn=40+x))
t.add(officechair(-60,0,-90,'cream',turn=10), officechair(60,0,90,'cream',turn=30))
t.move(3,-6,0,Z)
# back wall along the far long side, with screen and credenza-free shelf
w=Group(box(0,W/2-2.6,0,L-1,4,84,'wall',.4))
w.add(box(4,W/2-5.2,40,58,1.4,33,'black',.4), box(4,W/2-5.95,41,56.4,.2,31,'screen',.05), box(4,W/2-6,35.4,30,2.4,2.2,'black',.4))
w.add(box(0,W/2-4.9,0,L-3,.7,4,'offwhite',.15)); w.move(0,0,0,Z-.1)
render('meetroom')
