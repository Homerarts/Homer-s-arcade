import numpy as np
from PIL import Image
from scipy import ndimage as nd
for n in ['bg_hills','bg_castle']:
    a=np.array(Image.open(f'assets/sprites/{n}.png').convert('RGBA')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    sky=(b>140)|((r>235)&(g>185)&(b>135))
    lab,_=nd.label(sky)
    top=set(np.unique(lab[0]))-{0}
    m=np.isin(lab,list(top))
    # fill tiny islands of sky enclosed in sky region
    m=nd.binary_closing(m,iterations=1)&sky | m
    a[m,3]=0
    # despeckle lone opaque pixels in sky zone
    op=a[...,3]>0
    nb=nd.convolve(op.astype(int),np.ones((3,3),int),mode='constant')-op
    a[op&(nb<=2)]=0
    Image.fromarray(a.astype(np.uint8)).save(f'assets/sprites/{n}_layer.png')
