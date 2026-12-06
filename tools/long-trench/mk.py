from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
for x in range(0,W,64): d.line([(x,0),(x,H)],fill=(22,28,50),width=2)
for y in range(0,H,64): d.line([(0,y),(W,y)],fill=(22,28,50),width=2)
fr=Image.open('/root/faceless-shorts/trench-long/review/th/t479.30.jpg').convert('RGB')
pw,ph=680,574
crop=fr.crop((570,200,1410,910)).resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
im.paste(crop,(570,73),mask); d.rounded_rectangle((570,73,570+pw,73+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('FALLING',36,60,118,WH)
txt('11 KM',36,200,190,YE)
txt('DOWN',36,400,150,WH)
f=ImageFont.truetype(F,40); d.rounded_rectangle((36,590,520,676),radius=43,fill=CY); d.text((278,633),'MARIANA TRENCH',font=f,fill=NAVY,anchor='mm')
im.save('/root/work/thumb/trench-thumb.png',optimize=True); print(im.size)
