import sys
from PIL import Image
S=Image.new('RGB',(1700,1300),'#e6e3dc');x=y=h=0
for n in sys.argv[2:]:
    i=Image.open(f'/tmp/pics/work/{n}_view.png')
    if x+i.width>1700:x=0;y+=h+10;h=0
    S.paste(i,(x,y));x+=i.width+20;h=max(h,i.height)
S.crop((0,0,1700,min(1300,y+h))).save(sys.argv[1])
