import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
top(0,0,42,42,36,'oak',1.7,1.2)
for a,b in corners(42,42,4.2): leg(a,b,34.4,'oak',(1.8*(a>0)-1.8*(a<0),1.8*(b>0)-1.8*(b<0)),1.6,1.1)
for s in (-1,1): box(0,s*16.6,31.4,32,1,3,'oak',.2); box(s*16.6,0,31.4,1,32,3,'oak',.2)
vase(0,0,36,9,3,'white',5); cup(-11,-8,36,'clay')
for x,y,r in ((0,-29,0),(0,29,180),(-29,0,-90),(29,0,90)): stool(x,y,r,'olive','oak',26)
render('counter')
