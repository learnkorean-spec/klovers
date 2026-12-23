from rig import *
from scipy.spatial import cKDTree
import cv2
def male(n): return 'Female' not in n
def plane(p,m): return p[...,1]-((155.4-0.42*p[...,2]) if m else (146.5-0.40*(p[...,2]+1.3)))
def triinfo(a):
    a.tp=a.pos.reshape(-1,3,3); a.tuv=a.uv.reshape(-1,3,2); a.tc=a.tp.mean(1); a.tuvc=a.tuv.mean(1)
    a.head=np.array(['head' in m for m in a.mats])[a.mat]; a.op=np.array([('opacity' in m or 'glass' in m) for m in a.mats])[a.mat]; return a
def lum_at(im,uv):
    A=np.asarray(im.convert('RGB').resize((512,512),Image.BILINEAR),np.float32)/255; x=np.clip((uv[:,0]*512).astype(int),0,511); y=np.clip(((1-uv[:,1])*512).astype(int),0,511); return A[y,x]
CANON={}
def canon(m):
    if m not in CANON:
        a=triinfo(load('Male_Adult_10' if m else 'Sports_Female_02')); h=np.where(a.head)[0]; CANON[m]=(cKDTree(a.tuvc[h]),plane(a.tc[h],m)>0)
    return CANON[m]
def split(a):
    """neck: True = belongs to the outfit (neck base, chest, necklace)."""
    m=male(a.name); tr,up=canon(m); h=np.where(a.head)[0]
    d,i=tr.query(a.tuvc[h]); below=np.where(d<2e-3,~up[i],plane(a.tc[h],m)<0)
    c=lum_at(tex(a,'head_color') or tex(load('Female_Adult_03'),'head_color'),a.tuvc[h]); dark=c.mean(1)<.27
    # hair hanging below the line stays with the head; mouth and eyes are above it anyway
    base=below&~(dark&(d>2e-3))
    s=np.zeros(len(a.mat),bool); s[h]=base; return s
def edges(a,sel):
    """open edges of a triangle set, as UV pairs"""
    from collections import Counter
    k=np.round(a.tuv[sel],4); p=np.round(a.tp[sel],2); C=Counter(); U={}
    for t in range(len(k)):
        for x,y in ((0,1),(1,2),(2,0)):
            e=tuple(sorted((tuple(p[t,x]),tuple(p[t,y])))); C[e]+=1; U[e]=(tuple(k[t,x]),tuple(k[t,y]))
    return {tuple(sorted(U[e])) for e,c in C.items() if c==1}
if __name__=='__main__':
    ref={}
    for n in PATH:
        if 'Child' in n or n=='Chef_Female_01': continue
        a=triinfo(load(n)); s=split(a); H=a.head&~s; 
        shared=edges(a,H)&edges(a,s); m=male(n)
        # the cut: edges open on both sides
        ref.setdefault(m,shared); print(n.ljust(20),'head',H.sum(),'neck',s.sum(),'cut edges',len(shared),'same as first',len(shared&ref[m]),'/',len(ref[m]))
