import sys
from PIL import Image
out=sys.argv[1];ims=[Image.open(p).convert('RGBA') for p in sys.argv[2:]]
W=sum(i.width for i in ims)+20*(len(ims)+1);H=max(i.height for i in ims)+40
c=Image.new('RGBA',(W,H),'#e6e3dc');x=20
for i in ims: c.alpha_composite(i,(x,H-20-i.height));x+=i.width+20
c.convert('RGB').save(out)
