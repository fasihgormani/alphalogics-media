from PIL import Image, ImageDraw, ImageFont
W,H=1280,720
NAVY=(10,14,30); CY=(0,229,255); YE=(255,214,0); WH=(255,255,255); RED=(214,40,57)
im=Image.new('RGB',(W,H),NAVY); d=ImageDraw.Draw(im)
fr=Image.open('review/th/t226.00.jpg').convert('RGB')
pw,ph=640,640
crop=fr.crop((620,80,1300,760)).resize((pw,ph))
mask=Image.new('L',(pw,ph),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,pw-1,ph-1),radius=40,fill=255)
im.paste(crop,(610,40),mask); d.rounded_rectangle((610,40,610+pw,40+ph),radius=40,outline=CY,width=10)
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def txt(s,x,y,size,fill):
    f=ImageFont.truetype(F,size); d.text((x,y),s,font=f,fill=fill,stroke_width=max(6,size//14),stroke_fill=(0,0,0))
txt('FALL',40,30,190,WH)
txt('INTO A',44,240,110,CY)
txt('BLACK',40,360,150,YE)
txt('HOLE?',40,525,150,YE)

im.save('renders/thumb.png',optimize=True); print(im.size)
