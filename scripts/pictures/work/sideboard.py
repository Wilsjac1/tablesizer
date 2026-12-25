import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
L,D,H=72,18,31
# case on a recessed black steel frame
for a,b in corners(L,D,3): box(a,b,0,1.3,1.3,7,'black',.15)
for s in (-1,1): box(0,s*(D/2-3),5.6,L-6,1.3,1.4,'black',.15); box(s*(L/2-3),0,5.6,1.2,D-6,1.3,'black',.15)
box(0,.35,7,L-.4,D-1.1,H-8.2,'walnut',.2)
top(0,0,L,D,H,'walnut',1.2,.4)
# four doors: two plain, two with vertical slats
q=(L-1.6)/4
for i in range(4):
    x=-L/2+.8+q*(i+.5)
    if i in (0,3): box(x,-D/2+.2,7.6,q-.3,1,H-9.4,'walnut',.18,grain='z')
    else:
        n=11; w=(q-.3)/n
        for j in range(n): box(x-(q-.3)/2+w*(j+.5),-D/2+.2,7.6,w*.72,1.1,H-9.4,'walnut',.22,grain='z')
for x in (-L/2+.8+q-1.6, L/2-.8-q+1.6): rod((x,-D/2-1,17),(x,-D/2-1,23),.28,'brass')
tablelamp(-24,1,H,'white',h=21,r=7)
bowl(6,-1,H,6.4,'white',3); books(24,0,H,6,('greendeep','paper','clay')); vase(24.3,0,H+2.85,5,1.9,'white')
render('sideboard')
