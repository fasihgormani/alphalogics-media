from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
for x in range(0,W,64): d.line([(x,0),(x,H)],fill=(22,28,50),width=2)
for y in range(0,H,64): d.line([(0,y),(W,y)],fill=(22,28,50),width=2)
fr=Image.open('/root/faceless-shorts/mars-long/review/th/t11.95.jpg').convert('RGB')
pw,ph=620,680
crop=fr.crop((660,90,1240,726)).resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
im.paste(crop,(640,20),mask); d.rounded_rectangle((640,20,640+pw,20+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('MARS',40,40,170,YE)
txt('WITHOUT',40,230,112,WH)
txt('A SUIT',40,360,130,WH)
f=ImageFont.truetype(F,46); d.rounded_rectangle((40,545,560,645),radius=50,fill=CY); d.text((300,595),'SECOND BY SECOND',font=f,fill=NAVY,anchor='mm')
im.save('thumb.png',optimize=True); print(im.size)
