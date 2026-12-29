from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
import sys
folder=Path(sys.argv[1])
img=Image.open(folder/'frames/0810.png').convert('RGB')
d=ImageDraw.Draw(img)
ink='#1a1427'
def title(text,y,size,fill):
 font=ImageFont.truetype('node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-700-normal.woff',size)
 l,t,r,b=font.getbbox(text)
 x=round((360-r-l)/2)
 for dy,color in [(3,ink),(1,'#922733'),(0,fill)]:
  d.text((x,y-t+dy),text,font=font,fill=color,stroke_width=2 if dy==3 else 1 if dy==1 else 0,stroke_fill=ink)
title('Merry Christmas',460,34,'#fff6d3')
title('BENGALURU',497,27,'#ffcd65')
for x in (62,298):
 for rad,col in [(9,ink),(7,'#ffbe48'),(4,'#fff9d2')]:
  for i in range(-rad,rad+1):
   k=(rad-abs(i))//3
   d.line((x-k,506+i,x+k,506+i),fill=col)
   d.line((x+i,506-k,x+i,506+k),fill=col)
img.resize((1080,1920),Image.Resampling.NEAREST).save(folder/'cover.png')
