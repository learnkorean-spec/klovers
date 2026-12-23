from rbx import *
def nrm(v): return v/np.linalg.norm(v)
def minrot(a,b):
    a,b=nrm(a),nrm(b); v=np.cross(a,b); c=a@b
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def frame(y,x): y=nrm(y); z=nrm(np.cross(x,y)); return np.stack([np.cross(y,z),y,z],1)
def rig(a,ref):
    r=json.load(open(HERE+ref+'.ref.json')); T={k:np.array(v['world']).reshape(4,4).T for k,v in r.items()}
    inv={v:k for k,v in MAP.items()}
    P={j:a.J[inv[j]][:3,3]*0.01 for j in JOINTS}
    RT={}; 
    for j in JOINTS:
        if j in T: m=T[j][:3,:3]; RT[j]=m/np.linalg.norm(m,axis=0)
    B={}; info={}
    for j in ['Hips','Spine','Spine1','Spine2','Neck','Head']: B[j]=RT[j]
    for S in ('Left','Right'):
        t=lambda j:T[S+j][:3,3]; p=lambda j:P[S+j]
        ang=lambda A,Bv: np.degrees(np.arccos(np.clip(nrm(A)@nrm(Bv),-1,1)))
        info[S]=(ang(t('Arm')-t('Shoulder'),p('Arm')-p('Shoulder')),ang(t('ForeArm')-t('Arm'),p('ForeArm')-p('Arm')),ang(t('Leg')-t('UpLeg'),p('Leg')-p('UpLeg')),ang(t('Foot')-t('Leg'),p('Foot')-p('Leg')))
        B[S+'Shoulder']=RT[S+'Shoulder']
        for j,c in (('Arm','ForeArm'),('ForeArm','Hand'),('UpLeg','Leg'),('Leg','Foot')):
            B[S+j]=minrot(t(c)-t(j),p(c)-p(j))@RT[S+j]
        fT=frame(t('HandMiddle1')-t('Hand'),t('HandPinky1')-t('HandIndex1')); fA=frame(p('HandMiddle1')-p('Hand'),p('HandPinky1')-p('HandIndex1'))
        H=fA@fT.T; B[S+'Hand']=H@RT[S+'Hand']
        for f in ('Thumb','Index','Middle','Ring','Pinky'):
            for i in (1,2,3):
                j=f'Hand{f}{i}'
                if i<3: n=f'Hand{f}{i+1}'; R=minrot(H@(t(n)-t(j)),p(n)-p(j))@H
                B[S+j]=R@RT[S+j]
        yaw=lambda d: np.arctan2(d[0],d[2]); dt=yaw(p('ToeBase')-p('Foot'))-yaw(t('ToeBase')-t('Foot'))
        c,s=np.cos(dt),np.sin(dt); Y=np.array([[c,0,s],[0,1,0],[-s,0,c]])
        B[S+'Foot']=Y@RT[S+'Foot']; B[S+'ToeBase']=Y@RT[S+'ToeBase']; B[S+'Eye']=np.eye(3)
    par={'Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','Hips':None}
    for S in ('Left','Right'):
        par.update({S+'Shoulder':'Spine2',S+'Arm':S+'Shoulder',S+'ForeArm':S+'Arm',S+'Hand':S+'ForeArm',S+'UpLeg':'Hips',S+'Leg':S+'UpLeg',S+'Foot':S+'Leg',S+'ToeBase':S+'Foot',S+'Eye':'Head'})
        for f in ('Thumb','Index','Middle','Ring','Pinky'):
            for i in (1,2,3): par[f'{S}Hand{f}{i}']=f'{S}Hand' if i==1 else f'{S}Hand{f}{i-1}'
    out=[]
    for j in JOINTS:
        M=np.eye(4); M[:3,:3]=B[j]; M[:3,3]=P[j]; out.append(M)
    WM={j:m for j,m in zip(JOINTS,out)}
    joints=[]
    for j in JOINTS:
        q=par[j]; L=WM[j] if q is None else np.linalg.inv(WM[q])@WM[j]
        joints.append(dict(name=j,parent=q,local=L.T.reshape(-1).tolist(),inv=np.linalg.inv(WM[j]).T.reshape(-1).tolist()))
    return joints,info
def weld(a,tri,morph=(),scale=0.01):
    ix=(tri[:,None]*3+np.arange(3)).reshape(-1)
    pos=a.pos[ix]*scale; nor=a.nor[ix]; uv=a.uv[ix]; D=a.D[ix]
    mm=[sum(np.asarray(a.mm[a.dict[k]][ix],np.float64)*w for k,w in c.items())@a.R.T*scale for c in morph]
    key=np.concatenate([np.round(pos,5),np.round(nor,2),np.round(uv,5)]+[np.round(m,5) for m in mm],1)
    _,first,invx=np.unique(key,axis=0,return_index=True,return_inverse=True); invx=invx.reshape(-1)
    o=np.argsort(-D[first],1)[:,:4]; w=np.take_along_axis(D[first],o,1); w/=w.sum(1,keepdims=True)
    idx=invx.reshape(-1,3); idx=idx[(idx[:,0]!=idx[:,1])&(idx[:,1]!=idx[:,2])&(idx[:,0]!=idx[:,2])]
    return dict(pos=pos[first],nor=nor[first],uv=np.stack([uv[first][:,0],1-uv[first][:,1]],1),ji=o,jw=w,idx=idx.reshape(-1),morph=[m[first] for m in mm])
if __name__=='__main__':
    for n,r in (('Male_Adult_10','npc-joe'),('Female_Adult_03','npc-megan'),('Male_Child_01','npc-joe')):
        a=load(n); j,i=rig(a,r); print(n,{k:np.round(v,1) for k,v in i.items()})
        print(np.unique(a.mat,return_counts=True),a.mats, 'uv',a.uv.min(0),a.uv.max(0))
