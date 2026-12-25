import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
top(0,0,80,38,30,'oak',1.7)
for s in (-1,1): sledge(s*30,0,30,28.3,'black',1.8)
# bench on the near side
g=Group(top(0,0,66,14,18,'oak',1.7,1))
for s in (-1,1): g.add(sledge(s*25,0,11,16.3,'black',1.4))
g.add(cushion(0,0,17.7,63,13,2.2,'olive',1,.2)); g.move(0,-25)
bowl(4,0,30,6.2); vase(-14,3,30,8,2.8,'clay',4)
for x in (-26,0,26): chair(x,27,180,'olive','black')
render('bench')
