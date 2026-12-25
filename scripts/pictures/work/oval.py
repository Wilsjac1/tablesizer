import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
top(0,0,78,44,30,'oak',1.6,outline=ellipse(78,44,120,2.25),bevel=.5)
for sx in (-1,1):
    for sy in (-1,1): leg(sx*20,sy*10,28.4,'oak',(sx*5,sy*5),1.9,1.2)
vase(0,0,30,9,3.2,'white',6)
for x in (-15,15): chair(x,29.5,180-(x*.5),'saddle','oak'); chair(x,-29.5,x*.5,'saddle','oak')
chair(-48,0,-90,'saddle','oak'); chair(48,0,90,'saddle','oak')
render('oval')
