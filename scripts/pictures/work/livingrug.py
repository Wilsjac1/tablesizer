import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
rug(0,0,144,108)
Z=.7
sofa(0,34,180,84,'cream','oak',2,36,('olive','saddle')).move(0,0,0,.3)
lounge(-24,-34,-14,'olive','oak').move(0,0,0,.3); lounge(24,-34,14,'olive','oak').move(0,0,0,.3)
# coffee table: rounded walnut top on two slabs
g=Group(top(0,0,46,24,16,'walnut',1.5,outline=rounded(46,24,9)), box(-13,0,0,2.2,15,14.5,'walnut',.4,grain='z'), box(13,0,0,2.2,15,14.5,'walnut',.4,grain='z'), box(0,0,5,24,11,1.1,'walnut',.2))
g.add(books(-10,1,16,12), bowl(9,1,16,4.6,'clay',2.2)); g.move(0,1,0,Z)
render('livingrug')
