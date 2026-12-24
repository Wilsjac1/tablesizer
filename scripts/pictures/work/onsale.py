import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
# five tables, small to large, standing one behind the other to the right
y=0; 
S=[(24,24,'oak'),(48,30,'walnut'),(60,36,'oak'),(72,38,'walnut'),(96,42,'oak')]
x=0
for i,(l,w,m) in enumerate(S):
    cx=x+w/2
    g=Group(top(0,0,l,w,30,m,1.7,1.2 if i else 2))
    if i in (0,2,4):
        for a,b in corners(l,w,4 if i else 3.2): g.add(leg(a,b,28.4,m,(2*(a>0)-2*(a<0),2*(b>0)-2*(b<0)),1.7 if i else 1.4,1.15 if i else .9))
    else:
        for s in (-1,1): g.add(sledge(s*(l/2-9),0,w-6,28.3,'black',1.7))
    g.move(cx,l/2-10,90); x+=w+15
render('onsale')
