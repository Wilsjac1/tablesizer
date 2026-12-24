import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
top(0,0,96,42,30,'walnut',1.6,outline=rounded(96,42,20.9,24),bevel=.45)
for s in (-1,1):
    lathe([(0,0),(11,0),(11.4,.4),(11.2,1.2),(7,2.6),(5.4,6),(4.9,14),(5.4,22),(8,27),(9,28.4),(0,28.4)],'black',s*25,0,0)
bowl(0,0,30,6.6); 
for x in (-28,0,28): chair(x,28,180,'cream','walnut'); chair(x,-28,0,'cream','walnut')
chair(-57,0,-90,'cream','walnut'); chair(57,0,90,'cream','walnut')
render('seats')
