from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
for x in range(0,W,64): d.line([(x,0),(x,H)],fill=(22,28,50),width=2)
for y in range(0,H,64): d.line([(0,y),(W,y)],fill=(22,28,50),width=2)
fr=Image.open('/root/faceless-shorts/earth-long/review/th/t114.30.jpg').convert('RGB')
pw=ph=610
crop=fr.crop((330,30,1190,890)).resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
X0,Y0=640,55
im.paste(crop,(X0,Y0),mask); d.rounded_rectangle((X0,Y0,X0+pw,Y0+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('EARTH',36,50,150,WH)
txt('STOPS',36,215,170,YE)
txt('SPINNING?',36,410,104,WH)
f=ImageFont.truetype(F,44); d.rounded_rectangle((36,575,420,665),radius=45,fill=CY); d.text((228,620),'1,000 MPH',font=f,fill=NAVY,anchor='mm')
im.save('/root/work/thumb/long5-earth-stops.png',optimize=True); print(im.size)
