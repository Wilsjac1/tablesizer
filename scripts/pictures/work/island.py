import sys; sys.path.insert(0,"/tmp/pics")
from lib import *
begin()
# body 84x42 top, 36 high, overhang on the near side for stools
box(0,6.5,0,76,24,3.6,'black',.2)
box(0,6,3.6,79,27,30.6,'olive2' if 0 else '#6f745c',.25)
# panels on the near side and end
for i in range(3): 
    x=-26+26*i
    for a in (-1,1): box(x+a*11.4,-7.8,5.6,2,.7,26.6,'#6f745c',.15); box(x,-7.75,18.9+a*12.3,20.8,.6,2,'#6f745c',.15)
for s in (-1,1):
    for a in (-1,1): box(s*39.8,6+a*11.6,5.6,.7,2.2,26.6,'#6f745c',.15); box(s*39.75,6,18.9+a*12.3,.6,21,2,'#6f745c',.15)
top(0,0,84,42,36,'oak',1.9,1.2)
# sink-free top: board, bowl, vase
bowl(-6,4,36,7,'white',3.2)
import random as r
for i,(a,b,c) in enumerate(((-2.4,1.2,'#8f9a5c'),(2.2,1.6,'#a3a866'),(.2,-2.2,'#7d8a50'))): lathe([(0,0),(1.4,.4),(2,1.5),(1.8,2.6),(.8,3.2),(0,3)],c,-6+a,4+b,37.2,24)
vase(29,8,36,10,3.4,'clay',5)
top(-29,7,16,10,37,'walnut',1,1.5)
cup(-31,8,37,'white'); cup(-26.5,5.5,37,'white')
for x in (-26,0,26): stool(x,-23,0,'cream','oak',26)
render('island')
