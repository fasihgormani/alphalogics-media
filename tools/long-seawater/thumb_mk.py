from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255); RED=(214,40,57)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
for x in range(0,W,64): d.line([(x,0),(x,H)],fill=(22,28,50),width=2)
for y in range(0,H,64): d.line([(0,y),(W,y)],fill=(22,28,50),width=2)
fr=Image.open('/root/faceless-shorts/seawater-long/review/th/t20.90.jpg').convert('RGB')
pw,ph=560,640
crop=fr.crop((470,120,1010,737)).resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
im.paste(crop,(690,40),mask); d.rounded_rectangle((690,40,690+pw,40+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('DRINK',36,40,170,YE)
txt('SEA',40,240,170,WH)
txt('WATER?',40,420,132,CY)
f=ImageFont.truetype(F,56); d.rounded_rectangle((40,590,640,690),radius=50,fill=RED); d.text((340,640),'YOUR CELLS SHRINK',font=f,fill=WH,anchor='mm')
im.save('/root/faceless-shorts/seawater-long/renders/thumb.png',optimize=True); print(im.size)
