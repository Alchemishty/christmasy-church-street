from PIL import Image,ImageChops,ImageDraw,ImageStat,ImageFont
import sys,json,math
from pathlib import Path
root=Path(sys.argv[1])
rows=json.loads((root/'raw.json').read_text())
def inspect(r):
 d=r['def'];i=r['id'];a=Image.open(root/(i+'.png')).convert('RGB')
 w,h=a.size;n=w*h;lum=a.convert('L');hist=lum.histogram()
 if sum(hist[:6])>.06*n or sum(hist[249:])>.025*n:return 'clipped shadows or highlights'
 if max(a.getcolors(n))[0]>.15*n:return 'large flat field'
 for x in [0,w-w//5]:
  for y in [0,h-h//4]:
   corner=lum.crop((x,y,x+w//5,y+h//4))
   if ImageStat.Stat(corner).stddev[0]<1.4:return 'empty corner'
 # A cutaway roof is solid geometry. Detect the dark wedges independently
 # of the GPU test for missing depth at the bottom of a low-angle frame.
 for x in [0,w-w//8]:
  edge=lum.crop((x,h-h//40,x+w//8,h)).histogram()
  if sum(edge[:22])>.90*sum(edge):return 'dark cutaway along lower edge'
 # Only analyse reduced copies. Never grade the source.
 sample=a.resize((80,52),Image.Resampling.BOX)
 lights=[(x%80,x//80) for x,(red,g,b) in enumerate(sample.get_flattened_data()) if red>151 and red>b+44 and g>85]
 if len(lights)<14:return 'no strong warm source'
 if sum(hist[152:])<n*.006:return 'no bright focal light'
 weight=0
 if d['actor']:
  mask=ImageChops.difference(a,Image.open(root/(i+'-empty.png')).convert('RGB')).convert('L').point(lambda x:255*(x>20))
  box=mask.getbbox()
  if not box:return 'hidden walker'
  l,t,u,v=box;k=d['zoom']*h/10
  if min(l,t,w-u,h-v)<5:return 'walker touches edge'
  coverage=mask.histogram()[255]/k**2
  if coverage<.41 or v-t<k*1.06 or u-l<k*.48:return 'weak or occluded silhouette'
  weight=min(1,coverage/.8)+min(1,(v-t)/52)
  if d['actor'].get('y',0)>0.1:return 'unsupported pose'
 cx=sum(x for x,y in lights)/len(lights)
 warm=len(lights)/4160
 contrast=ImageStat.Stat(lum).stddev[0]
 cool=sum(b>red+10 for red,g,b in sample.get_flattened_data())/4160
 r['priority']=round(weight+min(warm,.11)*12+min(cool,.44)*2+min(contrast,65)/45-abs(cx-39.5)/65,4)
 return ''
for r in rows:
 if not r['reason']:r['reason']=inspect(r)
(root/'screen.json').write_text(json.dumps(rows,ensure_ascii=False))
good=[r for r in rows if not r['reason']]
print(root,len(good),'passed of',len(rows))
if '--export' in sys.argv:
 for r in good:
  i=r['id'];a=Image.open(root/(i+'.png'))
  for k in [2,4]:a.resize((k*a.width,k*a.height),Image.Resampling.NEAREST).save(root/(i+f'@{k}x.png'))
for j in range(0,len(good),24):
 part=good[j:j+24];w=max(r['def']['width'] for r in part);h=max(r['def']['height'] for r in part)
 sheet=Image.new('RGB',((w+10)*4,(h+34)*math.ceil(len(part)/4)),'#131622')
 for m,r in enumerate(part):
  x,y=m%4*(w+10),m//4*(h+34)
  sheet.paste(Image.open(root/(r['id']+'.png')),(x,y))
  ImageDraw.Draw(sheet).text((x,y+h+3),r['id'],font=ImageFont.truetype('DejaVuSans.ttf',17),fill='wheat')
 sheet.save(root/f'contact-{j//24:02}.png')
