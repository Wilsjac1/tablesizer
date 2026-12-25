import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
Z=1.8
def room(x,y,L,W,l,w,side,ends,cloth,wood,kind='chair'):
    prism(rounded(L,W,3,6),0,Z-.4,'floor',.3,x=x,y=y); prism(rounded(L-1.4,W-1.4,2.4,6),Z-.5,.5,'flooroak',.12,x=x,y=y)
    g=Group(top(0,0,l,w,30,wood,1.6,1.5))
    if l>80:
        for s in (-1,1): g.add(box(s*l*.29,0,0,6,w*.5,28.4,'black',.6))
    else:
        for a,b in corners(l,w,4.5): g.add(leg(a,b,28.4,wood,(2*(a>0)-2*(a<0),2*(b>0)-2*(b<0)),1.7,1.2))
    for i in range(side):
        q=(i-(side-1)/2)*l/side if side>1 else 0
        for s in (-1,1): g.add(chair(q,s*(w/2+8),180 if s>0 else 0,cloth,'oak' if wood=='oak' else 'black'))
    if ends: g.add(chair(-l/2-8,0,-90,cloth,'oak' if wood=='oak' else 'black'),chair(l/2+8,0,90,cloth,'oak' if wood=='oak' else 'black'))
    g.add(bowl(0,0,30,5)); g.move(x,y,0,Z)
room(-124,0,96,96,36,36,1,True,'olive','oak')
room(0,0,120,108,60,36,2,False,'saddle','oak')
room(152,0,156,120,96,42,3,True,'cream','walnut')
render('roomstats',samples=20)
