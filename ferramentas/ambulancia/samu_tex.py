import sys
from PIL import Image,ImageDraw,ImageFont
import numpy as np
FA=sys.argv[1] if len(sys.argv)>1 else 'nnnn'  # orientação de cada faixa: n normal, h espelhada horiz., v de cabeça p/ baixo, r 180°
im=Image.open('amb_tex0.png').convert('RGBA');a=np.array(im);BG=(237,237,237,255)
RED=(200,16,46,255);ORA=(227,82,5,255);WH=(255,255,255,255)
red=(a[...,0]>180)&(a[...,1]<90)&(a[...,2]<90);a[red]=BG;im=Image.fromarray(a);d=ImageDraw.Draw(im)
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',44)
def faixa(box,txt,ori,fs=44,laranja=True,tx=None):
  x0,y0,x1,y1=box;w,h=x1-x0,y1-y0;t=Image.new('RGBA',(w,h),RED);td=ImageDraw.Draw(t)
  if laranja:td.rectangle([0,int(h*.72),w,h],fill=ORA)
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',fs)
  bb=td.textbbox((0,0),txt,font=f);tw,th=bb[2]-bb[0],bb[3]-bb[1]
  cxx=(w/2 if tx is None else tx-x0)
  if txt:td.text((cxx-tw/2-bb[0],(h*.72-th)/2-bb[1]),txt,font=f,fill=WH)
  if ori=='h':t=t.transpose(Image.FLIP_LEFT_RIGHT)
  if ori=='v':t=t.transpose(Image.FLIP_TOP_BOTTOM)
  if ori=='r':t=t.transpose(Image.ROTATE_180)
  im.paste(t,(x0,y0))
faixa((464,252,1384,312),'',FA[0])
faixa((464,1024,1384,1080),'',FA[1])
faixa((1688,216,1888,308),'',FA[2],fs=40)
faixa((1696,1988,1872,2044),'',FA[3],fs=38)
# faixas diagonais em laranja (mesma forma das originais)
o=np.array(Image.open('amb_tex0.png').convert('RGBA'));ro=(o[...,0]>180)&(o[...,1]<90)&(o[...,2]<90);b=np.array(im)
for (x0,y0,x1,y1) in [(1388,1416,1696,1504),(464,1544,776,1632),(1384,884,1412,936)]:
  m=np.zeros_like(ro);m[y0:y1,x0:x1]=ro[y0:y1,x0:x1];b[m]=ORA
im=Image.fromarray(b);d=ImageDraw.Draw(im)
# no lugar das cruzes (símbolo protegido): "192"
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',56)
for (x0,y0,x1,y1),ori in [((1730,1420,1856,1516),'h'),((854,1576,980,1668),'h')]:
  t=Image.new('RGBA',(x1-x0,y1-y0),BG);td=ImageDraw.Draw(t);bb=td.textbbox((0,0),'192',font=f2);pass
  if ori=='h':t=t.transpose(Image.FLIP_LEFT_RIGHT)
  if ori=='v':t=t.transpose(Image.FLIP_TOP_BOTTOM)
  if ori=='r':t=t.transpose(Image.ROTATE_180)
  im.paste(t,(x0,y0))
im.save('amb_samu.png')
print('ok',FA)
