import json,struct,numpy as np,io
class G:
    def __init__(s): s.j=dict(asset=dict(version='2.0',generator='klovers world-people'),scene=0,scenes=[dict(nodes=[0])],nodes=[],meshes=[],accessors=[],bufferViews=[],skins=[],materials=[],textures=[],images=[],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp']); s.b=b''
    def view(s,data,target=None):
        s.b+=b'\0'*(-len(s.b)%4); v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(data)); 
        if target: v['target']=target
        s.b+=data; s.j['bufferViews'].append(v); return len(s.j['bufferViews'])-1
    def acc(s,a,typ,target=None,mm=False):
        ct={np.dtype('float32'):5126,np.dtype('uint16'):5123,np.dtype('uint32'):5125}[a.dtype]
        d=dict(bufferView=s.view(a.tobytes(),target),componentType=ct,count=len(a) if typ!='SCALAR' else a.size,type=typ)
        if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
        s.j['accessors'].append(d); return len(s.j['accessors'])-1
    def image(s,im,q=82,lossless_alpha=True):
        f=io.BytesIO(); im.save(f,'WEBP',quality=q,method=6,alpha_quality=100 if lossless_alpha else 60,exact=True); 
        s.last=f.getvalue(); s.j['images'].append(dict(bufferView=s.view(f.getvalue()),mimeType='image/webp')); s.j['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(s.j['images'])-1)))); return len(s.j['textures'])-1, len(f.getvalue())
    def material(s,**k): s.j['materials'].append(k); return len(s.j['materials'])-1
    def skeleton(s,joints):
        s.j['nodes'].append(dict(name='RootNode',children=[])); at={}
        for i,o in enumerate(joints):
            s.j['nodes'].append(dict(name='mixamorig:'+o['name'],matrix=o['local'])); at[o['name']]=i+1
        for o in joints:
            p=s.j['nodes'][at[o['parent']] if o['parent'] else 0]; p.setdefault('children',[]).append(at[o['name']])
        ibm=s.acc(np.array([o['inv'] for o in joints],np.float32),'MAT4')
        s.j['skins'].append(dict(joints=list(range(1,len(joints)+1)),inverseBindMatrices=ibm,skeleton=1))
    def mesh(s,name,m,mat,morph_names=()):
        f=lambda a:np.ascontiguousarray(a,np.float32)
        p=dict(attributes=dict(POSITION=s.acc(f(m['pos']),'VEC3',34962,True),NORMAL=s.acc(f(m['nor']),'VEC3',34962),TEXCOORD_0=s.acc(f(m['uv']),'VEC2',34962),JOINTS_0=s.acc(m['ji'].astype(np.uint16),'VEC4',34962),WEIGHTS_0=s.acc(f(m['jw']),'VEC4',34962)),indices=s.acc(m['idx'].astype(np.uint16),'SCALAR',34963),material=mat)
        me=dict(name=name,primitives=[p])
        if morph_names:
            p['targets']=[dict(POSITION=s.acc(f(t),'VEC3',34962,True)) for t in m['morph']]; me['extras']=dict(targetNames=list(morph_names)); me['weights']=[0]*len(morph_names)
        s.j['meshes'].append(me); s.j['nodes'].append(dict(name=name,mesh=len(s.j['meshes'])-1,skin=0)); s.j['nodes'][0]['children'].append(len(s.j['nodes'])-1)
    def save(s,path):
        s.j['buffers']=[dict(byteLength=len(s.b))]; 
        j=json.dumps({k:v for k,v in s.j.items() if v!=[]},separators=(',',':')).encode(); j+=b' '*(-len(j)%4); b=s.b+b'\0'*(-len(s.b)%4)
        open(path,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b)
