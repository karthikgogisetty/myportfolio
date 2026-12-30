import numpy as np
from PIL import Image
from pathlib import Path
rng=np.random.default_rng(8)
def get(file):
 im=Image.open(file).convert('RGBA')
 bg=Image.new('RGBA',im.size,'white')
 bg.alpha_composite(im)
 return np.asarray(bg.convert('L').resize((144,100)),dtype='f')/255
def features(im):
 x=np.lib.stride_tricks.sliding_window_view(im,(12,12))[::4,::4].reshape(-1,144)
 x=x.copy()
 x.reshape(23,34,144)[4:18,:12]=0
 # Exclude the specimen disclaimer so it cannot become a class cue.
 x.reshape(23,34,144)[20:]=0
 return (x-x.mean(1,keepdims=True))*5
# Compare two document layouts using a DocXPand passport and illustrated licence.
root=Path(__file__).resolve().parents[1]/'public'/'studio'
samples=[get(root/name) for name in ('passport.webp','licence.png')]
X=np.stack([features(np.roll(im,(dy,dx),(0,1))) for im in samples
            for dy,dx in [(0,0),(1,0),(-1,0),(0,1),(0,-1)]])
y=np.repeat([1.,0.],5).astype('f')
w=rng.normal(0,.075,(144,48)).astype('f')
v=rng.normal(0,.1,48).astype('f')
bias=np.zeros(48,dtype='f')
b=np.zeros(1,dtype='f')
params=[w,v,bias,b]
m=[0]*4
h=[0]*4
for t in range(1,181):
 z=X@w+bias
 a=np.maximum(z,0)
 pooled=a.mean(1)
 scores=pooled@v+b
 err=(1/(1+np.exp(-scores))-y)
 dz=(z>0)*err[:,None,None]*v/X.shape[1]
 grads=[X.reshape(-1,144).T@dz.reshape(-1,48),pooled.T@err,dz.sum((0,1)),err.sum()]
 for i,g in enumerate(grads):
  m[i]=.9*m[i]+.1*g
  h[i]=.999*h[i]+.001*g*g
  params[i]-=.012*m[i]/(np.sqrt(h[i])+1e-7)

for im,name,sign in zip(samples,['passport','licence'],[1,-1]):
    a=np.maximum(features(im)@w+bias,0)
    assert sign*(a.mean(0)@v+b).item()>0
    # With global average pooling, each spatial derivative is sign*v/N.
    weights=sign*v/len(a)
    cam=np.maximum(a@weights,0).reshape(23,34)
    print(name, np.unravel_index(cam.argmax(),cam.shape))
    heat=np.asarray(Image.fromarray(cam/cam.max()).resize((680,460),Image.Resampling.BILINEAR))
    colors=[[20,30,100,60],[0,120,255,135],[0,230,220,165],[255,232,65,200],[255,92,20,224],[229,16,44,245]]
    rgba=np.stack([np.interp(heat,np.linspace(0,1,len(colors)),c) for c in zip(*colors)],axis=-1)
    Image.fromarray(rgba.astype('uint8')).save(root/(name+'-cam.png'))
