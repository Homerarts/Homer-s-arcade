import numpy as np
rng=np.random.default_rng(7)
from PIL import Image
D='assets/sprites/'
def half(name, w):
    s=Image.open(D+name+'.png').convert('RGBA')
    h=round(s.height*w/s.width)
    a=np.array(s.resize((w,h),Image.BOX))
    a[...,3]=np.where(a[...,3]>110,255,0)
    rgb=Image.fromarray(a[...,:3]).quantize(10,dither=Image.Dither.NONE).convert('RGB')
    a[...,:3]=np.array(rgb)
    return Image.fromarray(a)
for base in ['car_center','car_left','car_right']:
    car=Image.open(D+base+'.png').convert('RGBA')
    W,H=car.size
    suffix=base.split('_')[1]
    off={'center':0,'left':5,'right':-5}[suffix]
    # cream
    c=car.copy(); t=half('obs_cream',14); c.alpha_composite(t,(W//2-t.width//2+off,0)); 
    out=Image.new('RGBA',(W,H+t.height-7)); out.alpha_composite(car,(0,t.height-7)); out.alpha_composite(t,(W//2-t.width//2+off,0)); out.save(D+f'opp_cream_{suffix}.png')
    # berry
    t=half('obs_berries',16); out=Image.new('RGBA',(W,H+t.height-7)); out.alpha_composite(car,(0,t.height-7)); out.alpha_composite(t,(W//2-t.width//2+off,0)); out.save(D+f'opp_berry_{suffix}.png')
    # chocolate: darken & cool browns in the top half, add drips
    a=np.array(car).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    top=np.zeros_like(r,bool); top[:H*55//100]=True
    brown=(a[...,3]>0)&top&((r-b)>60)&((r+g+b)/3<175)
    a[brown,0]=a[brown,0]*0.55; a[brown,1]=a[brown,1]*0.45; a[brown,2]=a[brown,2]*0.45+8
    # drips
    ys=H*45//100
    for x in range(4,W-4,5):
        L=2+(x*7)%4
        for y in range(ys,ys+L):
            if a[y,x,3]>0: a[y,x,:3]=[70,36,22] if y<ys+L-1 else [96,52,30]
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(D+f'opp_choco_{suffix}.png')
    # sugar: speckle top crust
    a=np.array(car).astype(int)
    crust=(a[...,3]>0)&top&((a[...,0]-a[...,2])>60)&(a[...,0]<200)
    yy,xx=np.nonzero(crust)
    for y,x in zip(yy,xx):
        v=rng.random()
        if v<0.42: a[y,x,:3]=[250,244,232]
        elif v<0.6: a[y,x,:3]=[224,212,198]
    Image.fromarray(a.astype(np.uint8)).save(D+f'opp_sugar_{suffix}.png')
