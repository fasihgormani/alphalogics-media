from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255); RED=(214,40,57)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
for x in range(0,W,64): d.line([(x,0),(x,H)],fill=(22,28,50),width=2)
for y in range(0,H,64): d.line([(0,y),(W,y)],fill=(22,28,50),width=2)
fr=Image.open('review/th/t433.50.jpg').convert('RGB')
pw,ph=620,620
crop=fr.crop((330,140,1060,870)).resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
im.paste(crop,(640,50),mask); d.rounded_rectangle((640,50,640+pw,50+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('YOU',40,30,120,WH)
txt('SWALLOWED',40,165,104,WH)
txt('GUM?',40,290,210,YE)
f=ImageFont.truetype(F,58); d.rounded_rectangle((40,560,500,670),radius=55,fill=RED); d.text((270,615),'7 YEARS?',font=f,fill=WH,anchor='mm')
im.save('thumb.png',optimize=True); print(im.size)
