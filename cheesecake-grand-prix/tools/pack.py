import glob, os, json
from PIL import Image, ImageDraw, ImageFont
D='assets/sprites/'
fs=[f for f in sorted(glob.glob(D+'*.png'))]
items=[(os.path.basename(f)[:-4], Image.open(f).convert('RGBA')) for f in fs]
items.sort(key=lambda t:(-t[1].height,-t[1].width))
W=256; P=2; x=P; y=P; rowh=0; frames={}
for n,im in items:
    if x+im.width+P>W: x=P; y+=rowh+P; rowh=0
    frames[n]=[x,y,im.width,im.height]; x+=im.width+P; rowh=max(rowh,im.height)
H=y+rowh+P
atlas=Image.new('RGBA',(W,H),(0,0,0,0))
for n,im in items: atlas.alpha_composite(im,tuple(frames[n][:2]))
os.makedirs('assets/atlas',exist_ok=True)
atlas.save('assets/atlas/cheesecake_atlas.png')
json.dump({'image':'cheesecake_atlas.png','size':[W,H],'frames':frames},open('assets/atlas/cheesecake_atlas.json','w'),indent=1)
print(W,H,len(frames))
# labeled presentation sheet (4x, grouped)
groups=[('PLAYER CAR',['car_center','car_left','car_right','car_crash','car_side_0','car_side_1','car_side_2','car_side_3']),
('ANIMATION FRAMES',['car_anim_0','car_anim_1','car_anim_2','car_anim_3']),
('ALTERNATIVE CARS',['car_alt_cream','car_alt_berry','car_alt_choco','car_alt_sugar']),
('RIVAL CARS (REAR VIEW)',[f'opp_{k}_center' for k in ['cream','berry','choco','sugar']]+[f'opp_{k}_left' for k in ['cream','berry']]),
('OBSTACLES',['obs_block','obs_round','obs_cream','obs_berries','obs_crumbs']),
('POWER-UPS',['pw_star','pw_cream','pw_bolt']),
('TRACK MARKERS',['mk_fork','mk_spoon','mk_fork_bow','mk_spoon_bow','mk_flag_check','mk_flag_cake','mk_arch_check','mk_arch_cake']),
('TILES & FX',['tile_road','tile_road_edge','tile_edge_straight','tile_edge_curve_a','tile_edge_curve_b','fx_cloud_0','fx_cloud_1','fx_cloud_2','fx_cloud_3']),
('BACKGROUNDS',['bg_hills','bg_castle']),
('UI / HUD',['ui_finish','ui_play','ui_pause','ui_sound','ui_gear'])]
S=4; SW=1400
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default()
rows=[]; y=30
sheet=Image.new('RGBA',(SW,4000),(253,247,241,255)); d=ImageDraw.Draw(sheet)
d.text((30,y),'BASQUE CHEESECAKE GP — CLEAN SPRITE SHEET (shown 4x, transparent PNG, 1 art-pixel = 1 px)',fill=(92,48,24),font=font); y+=50
for title,names in groups:
    d.rounded_rectangle((30,y,30+d.textlength(title,font=font)+28,y+34),radius=17,fill=(110,56,28)); d.text((44,y+5),title,fill=(255,240,220),font=font); y+=48
    x=30; rh=0
    for n in names:
        im=Image.open(D+n+'.png').convert('RGBA'); im=im.resize((im.width*S,im.height*S),Image.NEAREST)
        if x+im.width>SW-30: x=30; y+=rh+20; rh=0
        sheet.alpha_composite(im,(x,y)); x+=im.width+24; rh=max(rh,im.height)
    y+=rh+30
sheet.crop((0,0,SW,y)).convert('RGB').save('assets/spritesheet_preview.png')
