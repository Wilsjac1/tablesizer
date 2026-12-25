import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
# low wall on a thin slab of floor
prism(rounded(76,34,2,6),0,1.4,'flooroak',.2,y=2)
w=1.4
box(0,16.5,w-.1,76,4,58,'wall',.4); box(0,14.2,w,75.4,.8,4,'offwhite',.15)
# round mirror
rod((4,14.5,w+45),(4,13.7,w+45),0.01,'black') if 0 else None
m=lathe([(0,0),(10.6,0),(11,.2),(11,1),(10.4,1),(10.2,.6),(0,.6)],'black',n=72); d=lathe([(0,0),(10.2,0),(10.2,.2),(0,.2)],'#cfcdc4',n=72)
for o,y in ((m,14.4),(d,13.75)): o.matrix_world=Matrix.Translation((6,y,w+43))@Matrix.Rotation(pi/2,4,'X')
H=30; g=Group(top(0,0,56,13,H,'oak',1.5,1.2))
for s in (-1,1): g.add(sledge(s*24,0,11,H-1.4,'black',1.2))
g.add(box(0,0,7,47,10,1,'oak',.2), books(-12,0,8,4,('greendeep','paper','clay')), bowl(9,0,8,4.6,'clay',3.6))
g.add(tablelamp(-19,0,H,'white',h=20,r=5.9), vase(17,.5,H,10,3.1,'clay',6), bowl(2,-1,H,4.4,'white',2))
g.move(0,6.2,0,w)
render('console')
