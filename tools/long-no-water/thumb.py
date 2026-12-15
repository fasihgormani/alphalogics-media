from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255); RED=(214,40,57)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
fr=Image.open('review/th/t466.00.jpg').convert('RGB')
ImageDraw.Draw(fr).rectangle((1130,410,1680,530),fill=(255,217,160))
crop=fr.crop((640,0,1740,820)); pw=640; ph=int(pw*820/1100)
crop=crop.resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
x0,y0=610,(H-ph)//2+20
im.paste(crop,(x0,y0),mask); d.rounded_rectangle((x0,y0,x0+pw,y0+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('NO',40,40,200,WH)
txt('WATER',40,260,150,CY)
txt('3 DAYS?',40,470,140,YE)
# red badge
f=ImageFont.truetype(F,46); tw=d.textlength('HOUR BY HOUR',font=f)
bx1=x0+pw+10; bx0=bx1-tw-60
d.rounded_rectangle((bx0,y0-40,bx1,y0+40),radius=40,fill=RED,outline=(0,0,0),width=6)
d.text((bx0+30,y0-28),'HOUR BY HOUR',font=f,fill=WH)
im.save('renders/thumb.png',optimize=True); print(im.size)
