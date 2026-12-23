import json,numpy as np,glob,os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; W=os.getcwd()+'/'  # run from a work folder: dumps and results land there
RB=os.environ.get('ROCKETBOX','rocketbox')+'/Assets/Avatars/'
PATH={l.split('/')[-1]:l for l in open(HERE+'sources.txt').read().split()}
MAP={'Pelvis':'Hips','Spine':'Spine','Spine1':'Spine1','Spine2':'Spine2','Neck':'Neck','Head':'Head'}
for s,S in (('L','Left'),('R','Right')):
    MAP.update({f'{s}_Clavicle':S+'Shoulder',f'{s}_UpperArm':S+'Arm',f'{s}_Forearm':S+'ForeArm',f'{s}_Hand':S+'Hand',f'{s}_Thigh':S+'UpLeg',f'{s}_Calf':S+'Leg',f'{s}_Foot':S+'Foot',f'{s}_Toe0':S+'ToeBase',f'{s}Eye':S+'Eye'})
    for i,f in enumerate(['Thumb','Index','Middle','Ring','Pinky']):
        for j,k in enumerate(['','1','2']): MAP[f'{s}_Finger{i}{k}']=f'{S}Hand{f}{j+1}'
JOINTS=list(MAP.values())
class Av: pass
def load(n):
    a=Av(); a.name=n; m=json.load(open(W+n+'.json')); me=m['meshes'][0]; a.meta=me
    r=lambda k,c: np.fromfile(f'{W}{n}.m0.{k}.bin',np.float32).reshape(-1,c)
    a.pos=r('position',3); a.nor=r('normal',3); a.uv=r('uv',2); si=r('skinIndex',4).astype(int); sw=r('skinWeight',4)
    M=np.array(me['world']).reshape(4,4).T; a.R=M[:3,:3]; a.pos=a.pos@a.R.T+M[:3,3]; a.nor=a.nor@a.R.T
    parent={b['name']:b['parent'] for b in m['bones']}
    a.J={b['name'].replace('Bip01_',''):np.array(b['world']).reshape(4,4).T for b in m['bones']}
    # every bone's weight goes to the nearest of ours up the tree
    def ours(b):
        while b:
            k=b.replace('Bip01_','')
            if k in MAP: return JOINTS.index(MAP[k])
            b=parent.get(b)
        return 0
    t=np.array([ours(b) for b in me['bones']])
    n_=len(a.pos); D=np.zeros((n_,len(JOINTS)),np.float32)
    for k in range(4): np.add.at(D,(np.arange(n_),t[si[:,k]]),sw[:,k])
    a.D=D/np.maximum(D.sum(1,keepdims=True),1e-6)
    mat=np.zeros(n_//3,int)
    for g in me['groups']: mat[g['start']//3:(g['start']+g['count'])//3]=g['materialIndex']
    a.mat=mat; a.mats=me['mats']
    a.morphs=me.get('morphs'); a.dict={k.split('.')[-1]:v for k,v in me.get('dict',{}).items()}
    a.mm=np.memmap(f'{W}{n}.m0.morph.bin',np.float32,mode='r').reshape(-1,n_,3); a.rel=me.get('rel')
    a.tex=RB+PATH[n]+'/Textures/'
    return a
def tex(a,kind):  # e.g. head_color
    f=glob.glob(a.tex+'*'+kind+'.tga'); f=[x for x in f if 'wrinkle' not in x]
    f=[x for x in f if 'glasses' not in x]
    if not f and a.name=='Chef_Female_01' and 'body' not in kind:
        b=Av(); b.name='Female_Adult_03'; b.tex=RB+PATH['Female_Adult_03']+'/Textures/'; return tex(b,kind)
    return Image.open(sorted(f)[0]) if f else None
