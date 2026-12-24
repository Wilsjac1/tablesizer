import sys; sys.path.insert(0,'/tmp/pics')
from lib import *
begin()
top(0,0,72,38,30,'oak',1.6)
for a,b in corners(72,38,7): leg(a,b,28.4,'oak',(3*(a>0)-3*(a<0),3*(b>0)-3*(b<0)),1.7,1.2)
bowl(0,0,30,6.4)
for x in (-17,17): chair(x,26,180); chair(x,-26,0)
chair(-46,0,-90); chair(46,0,90)
render('proof',family=False)
