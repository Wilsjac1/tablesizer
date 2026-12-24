import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
# L desk: 66 x 28 main run on the far side, 44 x 24 return coming forward on the left
L=[(-33,14),(-33,-54),(-9,-54),(-9,-17)]
for i in range(1,8): a=pi/2*i/8; L.append((-9+3*(1-cos(a)),-17+3*sin(a)))
L+=[(-6,-14),(33,-14),(33,14)]
top(0,0,0,0,29.5,'oak',1.5,outline=L[::-1],bevel=.3)
S=1.5
sledge(30,0,24,28,'black')
g=Group(sledge(0,0,20,28,'black')); g.move(-21,-51,90)
for x,y in ((-31,12),): box(x,y,0,S,S,28,'black',.2)
box(-1,12,26.4,60,1.2,1.6,'black',.2); box(-31,-19,26.4,1.2,62,1.6,'black',.2)
monitor(-9,6,29.5,8,24); monitor(16.5,6,29.5,-8,24)
keyboard(5,-7,29.5); box(16,-7.4,29.5,2.6,4,1,'paper',.45)
tasklamp(-26.5,5,29.5,120)
books(-22,-36,29.5,80); cup(-15,-22,29.5,'clay')
officechair(7,-27,12,'saddle',turn=14)
render('desksize')
