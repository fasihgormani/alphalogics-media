from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
for x in range(0,W,64): d.line([(x,0),(x,H)],fill=(22,28,50),width=2)
for y in range(0,H,64): d.line([(0,y),(W,y)],fill=(22,28,50),width=2)
fr=Image.open('/root/faceless-shorts/coffee-long/review/th/t184.50.jpg').convert('RGB')
# crop around the man (x 760, head) incl. cup
crop=fr.crop((420,60,1180,820)).resize((720,720))
mask=Image.new('L',(720,720),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,719,719),radius=40,fill=255)
px,py=520,0
panel=Image.new('RGB',(720,720)); panel.paste(crop)
pw,ph=700,680
crop=fr.crop((500,70,1130,660)).resize((pw,ph)); mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
im.paste(crop,(555,20),mask); d.rounded_rectangle((555,20,555+pw,20+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('YOUR BODY',40,70,92,WH)
txt('ON',40,180,124,WH)
txt('COFFEE',34,320,148,YE)
f=ImageFont.truetype(F,40); d.rounded_rectangle((40,540,500,630),radius=45,fill=CY); d.text((270,585),'MINUTE BY MINUTE',font=f,fill=NAVY,anchor='mm')
im.save('/root/work/thumb/thumb.png',optimize=True)
print(im.size)
