import sys,os,glob
from neck import *
from glb import G
from PIL import ImageFilter
OUT=os.environ.get('OUTD','out2'); os.makedirs(OUT,exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
hexl=lambda h:lin(np.array([int(h[i:i+2],16) for i in (1,3,5)])/255.)
N=hexl('#D9AE90')                      # the one skin tone every head, neck and hand is brought to
SKIN,TOP,LOW=232,200,168               # what each spot of a picture is (its alpha): skin, upper garment, lower garment; 255 = leave as it is
MORPH=dict(blink={'AU_45_Blink':1},aa={'AA_VI_10_aa':1},ee={'AA_VI_11_E':1},oo={'AA_VI_14_U':1},smile={'AK_44_MouthSmileLeft':1,'AK_45_MouthSmileRight':1},brow={'AU_01_InnerBrowRaiser':.7,'AU_02_OuterBrowRaiser':.7})
RING={m:np.load(f'ring{"M" if m else "F"}.npy') for m in (True,False)}
def ringr(m,th): g=np.linspace(-np.pi,np.pi,73); r=np.r_[RING[m],RING[m][0]]; return np.interp((th+np.pi)%(2*np.pi)-np.pi,g,r)
ARR={}; SUF=os.environ.get('SUF','.m')
def L(a,kind,size):
    im=tex(a,kind); 
    if im is None: return None
    return np.asarray(im.convert('RGBA' if im.mode=='RGBA' else 'RGB').resize((size,size),Image.LANCZOS),np.float32)/255
def raster(uv,val,size,init=np.nan):
    """val per triangle corner → a picture in UV space (row 0 = top)"""
    c=val.shape[-1]; M=np.full((size,size,c),init,np.float32); P=np.stack([uv[...,0]*size,(1-uv[...,1])*size],-1)
    for t in range(len(P)):
        p=P[t]; x0,y0=np.floor(p.min(0)-1).astype(int); x1,y1=np.ceil(p.max(0)+1).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,size),min(y1,size)
        if x1<=x0 or y1<=y0 or (x1-x0)*(y1-y0)>size*size*.4: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); a,b,cc=p; de=(b[1]-cc[1])*(a[0]-cc[0])+(cc[0]-b[0])*(a[1]-cc[1])
        if abs(de)<1e-9: continue
        w0=((b[1]-cc[1])*(X-cc[0])+(cc[0]-b[0])*(Y-cc[1]))/de; w1=((cc[1]-a[1])*(X-cc[0])+(a[0]-cc[0])*(Y-cc[1]))/de; w2=1-w0-w1
        e=-.03; k=(w0>=e)&(w1>=e)&(w2>=e); 
        if k.any(): v=w0[...,None]*val[t,0]+w1[...,None]*val[t,1]+w2[...,None]*val[t,2]; M[y0:y1,x0:x1][k]=v[k]
    return M
blur=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s)
def mblur(x,m,s): w=blur(m,s); return blur(x*m[...,None],s)/np.maximum(w,1e-4)[...,None],w
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
FACE=None
CH=dict() 
def islands(a,h):
    """which piece of the picture's layout each triangle belongs to"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    key=np.round(a.tuv[h].reshape(-1,2),4); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1,3); n=inv.max()+1; e=np.concatenate([inv[:,[0,1]],inv[:,[1,2]]])
    return connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False)[1][inv[:,0]]
def facechart(a):
    """the head's own skin: the one piece of the layout with the face, ears, scalp and neck"""
    if not hasattr(a,'fc'):
        h=np.where(a.head)[0]; c=islands(a,h); k=np.argmin(np.linalg.norm(a.tuvc[h]-[.5,.65],axis=1)); a.fc=h[c==c[k]]
    return a.fc
POSMAP={}
def posmap(n,size=512):
    if n not in POSMAP:
        a=triinfo(load(n)); f=facechart(a); c=lum_at(tex(a,'head_color'),a.tuvc[f]).mean(1); f=f[c>.22]; POSMAP[n]=raster(a.tuv[f],a.tp[f],size)
    return POSMAP[n]
PC={}
def variants(m,k=4):
    """how faces differ from one another (principal directions of the library's own faces, seen on one layout),
    with the East Asian to European direction taken out: whoever wears them stays Korean"""
    if m not in PC:
        asian=['Male_Adult_10','Business_Male_02','Male_Adult_09'] if m else ['Female_Adult_03','Sports_Female_02','Female_Adult_11']
        ns=[n for n in PATH if male(n)==m and 'Child' not in n and n not in('Chef_Female_01','Medical_Female_01','Wood_Male_01','Male_Adult_05','Male_Adult_01','Male_Adult_06','Medical_Male_01')]
        M=np.array([posmap(n) for n in ns]); ok=~np.isnan(M[...,0]).any(0); yy,xx=np.mgrid[0:512,0:512]/512; ok&=(np.hypot((xx-.5)/.2,(yy-.33)/.19)<1)
        F=M[:,ok]; mean=F.mean(0); Z=(F-mean).reshape(len(ns),-1); isa=np.array([n in asian for n in ns]); ax=Z[isa].mean(0)-Z[~isa].mean(0); ax/=np.linalg.norm(ax); Z=Z-(Z@ax)[:,None]*ax
        U,S_,Vt=np.linalg.svd(Z,full_matrices=False); PC[m]=(ok,[(Vt[i]*S_[i]/np.sqrt(len(ns))).reshape(-1,3) for i in range(k)],mean); print('faces',m,len(ns),'share',(S_[:k]**2/np.sum(S_**2)).round(2),'mean move cm',[round(float(np.linalg.norm(c,axis=1).mean()),2) for c in PC[m][1]])
    return PC[m]
def skinmask(rgb):
    """how skin-like each spot is (not hair, not the dark of the mouth)"""
    l=lin(rgb); y=l@[.2126,.7152,.0722]; r=l[...,0]/np.maximum(l[...,2],1e-3)
    return smooth(.045,.11,y)*smooth(1.02,1.18,r)
# where the hair is on two pictures whose hair is too light to tell from skin by its colour (their skin, as outlines on the layout)
SKINLINE={'Business_Female_02':[(-.01,.5),(.19,.496),(.205,.40),(.2,.31),(.235,.295),(.27,.32),(.285,.25),(.33,.19),(.39,.15),(.5,.142),(.6,.16),(.65,.2),(.69,.28),(.73,.33),(.76,.315),(.8,.36),(.82,.5),(1.01,.504),(1.01,.6),(.6,.75),(.4,.75),(-.01,.6)],
 'Male_Adult_03':[(-.01,.42),(.2,.39),(.225,.3),(.27,.285),(.3,.3),(.325,.22),(.35,.12),(.42,.09),(.57,.09),(.64,.12),(.665,.21),(.69,.3),(.73,.285),(.775,.3),(.79,.39),(1.01,.42),(1.01,.8),(-.01,.8)]}
def whitehair(X,k,level):
    g=np.clip(X@[.2126,.7152,.0722],1e-4,None); ref=np.average(g,weights=k+1e-6); return np.clip(level*(g/ref)[...,None]**.75*np.array([1.,1.,1.02]),0,.85)
def head(id,src,donors=(),shape=0,eyes=0,face=0,grey=0,size=2048,hairdark=0,hair=None,hairlum=None,freckles=0,iris='Male_Adult_10',cut=0,cards=0,white=0):
    a=triinfo(load(src)); m=male(src); h=np.where(a.head|a.op)[0]; dom=a.D[:,[JOINTS.index(k) for k in('Neck','Head','LeftEye','RightEye')]].sum(1).reshape(-1,3).mean(1)
    names=list(MORPH); hs=np.where(a.head)[0]; gl=np.array(['glass' in x for x in a.mats])[a.mat]; al=np.where(a.op&~gl)[0]; gs=np.where(gl)[0]
    # ── picture ──
    S=size; img=L(a,'head_color',S); 
    if img is None: img=L(load('Female_Adult_03'),'head_color',S)
    img=img[...,:3]; f=facechart(a); pm=raster(a.tuv[f],a.tp[f],512); pm=cv2.resize(pm,(S,S),interpolation=cv2.INTER_LINEAR); inside=~np.isnan(pm[...,0]); pmz=np.nan_to_num(pm,nan=-99)
    yy,xx=np.mgrid[0:S,0:S]/S
    if donors:
        D=sum(w*(lambda d:lin(L(triinfo(load(d)),'head_color',S)[...,:3]))(d) for d,w in donors); X=lin(img)
        sx=skinmask(img); sd=skinmask(srgb(D)); both=np.minimum(sx,sd)*inside
        # matched for light and colour at a coarse scale: only the features cross over
        mx,_=mblur(X,both,S*.022); md,_=mblur(D,both,S*.022); D2=np.clip(D*np.clip(mx/np.maximum(md,1e-3),.4,2.5),0,1)
        eye=(np.exp(-(((xx-.436)/.045)**2+((yy-.275)/.042)**2)**2)+np.exp(-(((xx-.564)/.045)**2+((yy-.275)/.042)**2)**2)) if m else (np.exp(-(((xx-.436)/.045)**2+((yy-.275)/.042)**2)**2)+np.exp(-(((xx-.564)/.045)**2+((yy-.275)/.042)**2)**2))
        oval=np.exp(-(((xx-.5)/.115)**2+((yy-.325)/.115)**2)**2)
        near=blur((sd*inside>.5).astype(np.float32),S*.004)
        w=np.clip(np.maximum(eye*eyes,oval*face),0,1)*blur(np.minimum(1,sx*1.5)*inside,S*.004)*near
        img=srgb(X*(1-w[...,None])+D2*w[...,None]).astype(np.float32)
    # brown eyes for all
    e=L(load(iris),'head_color',S)[...,:3]; x0,x1,y0,y1=[int(v*S) for v in(.21,.345,.855,.995)]; ek=np.where(a.head&(a.D[:,[JOINTS.index('LeftEye'),JOINTS.index('RightEye')]].sum(1).reshape(-1,3).mean(1)>.5))[0]; em=blur(raster(a.tuv[ek],np.ones((len(ek),3,1)),S,0)[...,0],S*.001)[y0:y1,x0:x1,None]; em=np.clip(em*2,0,1); img[y0:y1,x0:x1]=e[y0:y1,x0:x1]*em+img[y0:y1,x0:x1]*(1-em)
    X=lin(img); sk=skinmask(img)*inside
    cheek=sk*np.exp(-(((xx-.5)/.13)**2+((yy-.36)/.10)**2)); mean=(X*cheek[...,None]).sum((0,1))/cheek.sum(); 
    gain=N/mean; soft=blur(sk,S*.002)
    X=X*(1+(gain-1)*soft[...,None])
    d=plane(pmz,m); wn=np.exp(-(np.clip(d,0,None)/2.6)**2)*(d>-60)*inside*sk; lm,_=mblur(X,sk,S*.012)
    X=X*(1+(np.clip(N/np.maximum(lm,1e-3),.4,2.4)-1)*blur(wn,S*.004)[...,None])
    if grey: # white hair for the oldest: colour out of the hair, not of the skin
        hr=(1-soft)*inside; g=(X@[.2126,.7152,.0722])[...,None]; X=X*(1-hr[...,None]*grey)+g*np.array([1.02,1.,.96])*hr[...,None]*grey
    if white:
        k=np.ones((S,S),np.uint8); cv2.fillPoly(k,[(np.array(SKINLINE[src])*S).astype(np.int32)],0); k[(yy>.58)&(xx<.13)]=0; k[(yy>.8)&(xx<.2)]=0; k[(yy>.85)&(xx<.335)]=0
        if m: k[yy>.55]=0
        k=blur(k.astype(np.float32),S*.004); X=X*(1-k[...,None])+whitehair(lin(img),k*(lin(img).sum(-1)>.01),white)*k[...,None]; soft=soft*(1-k)
    if hairdark:
        hr=np.clip(1-blur(skinmask(img)*np.exp(-(((xx-.5)/.21)**2+((yy-.36)/.26)**4)),S*.003),0,1); hr[(yy>.62)&(xx<.38)]=0; g=(X@[.2126,.7152,.0722])[...,None]; X=X*(1-hr[...,None])+g**1.15*hexl('#6a5a50')*hairdark*hr[...,None]
    if hair or 1:
        isl=islands(a,hs); mainc=isl[np.where(hs==f[0])[0][0]]; hairisl=np.zeros(len(hs),bool)
        for c_ in np.unique(isl):
            k_=isl==c_; uc=a.tuvc[hs[k_]].mean(0); ctr=a.tc[hs[k_]].mean(0)
            if c_==mainc or (uc[0]<.38 and uc[1]<.42 and ctr[1]>(156 if m else 149) and ctr[2]>C0[m][2]-1.5): continue
            jw=(np.abs(ctr[0])<6 and ctr[2]>C0[m][2]+4 and plane(ctr,m)<1.5) or (k_.sum()<90 and lum_at(tex(a,'head_color'),a.tuvc[hs[k_]]).mean()>.35 and plane(ctr,m)<3 and ctr[2]>C0[m][2]+3)
            hairisl[k_]=not jw
        hairisl_=hairisl
    if hair: # a hair colour of one's own, keeping every strand's light and dark
        hr=np.clip(1-blur(skinmask(img)*np.exp(-(((xx-.5)/.235)**2+((yy-.37)/.26)**4)),S*.002)*1.25,0,1)*(1-smooth(.47,.5,yy)*(np.abs(xx-.5)<.36)); hr[(yy>.59)&(xx<.37)]=0; hr=hr*(raster(a.tuv[f],np.ones((len(f),3,1)),S,0)[...,0]>0); hr=np.maximum(hr,raster(a.tuv[hs[hairisl]],np.ones((hairisl.sum(),3,1)),S,0)[...,0]) if hairisl.any() else hr; g=(X@[.2126,.7152,.0722])[...,None]; ref=np.average(g[...,0],weights=hr*(g[...,0]>.004)); X=X*(1-hr[...,None])+hexl(hair)*np.clip((g/ref)**.8,.12,3.2)*hr[...,None]; HR=ref
    if freckles:
        rng=np.random.default_rng(7); fr=np.zeros((S,S),np.float32)
        for _ in range(420):
            u,v=rng.normal(.5,.062),rng.normal(.345,.026); r=rng.uniform(.6,1.5)*S/2048; cv2.circle(fr,(int(u*S),int(v*S)),max(1,int(round(r*1.6))),float(rng.uniform(.25,.8)),-1,cv2.LINE_AA)
        fr=blur(fr,S*.0006)*soft*freckles; X=X*(1-fr[...,None]*np.array([.22,.42,.5]))
    al_=np.where(inside,255-(255-SKIN)*np.clip(soft*1.4,0,1),255).astype(np.uint8)
    pic=Image.fromarray(np.dstack([(np.clip(srgb(np.clip(X,0,1)),0,1)*255+.5).astype(np.uint8),al_]),'RGBA')
    # ── shape ──
    s=soup(a,hs,list(MORPH.values())); P=s['pos']; P0=P.copy(); Q=a.tp[hs]; disp=np.zeros_like(P)
    isk=np.zeros(len(hs),bool); isk[np.isin(hs,f)]=True; cl=lum_at(Image.fromarray((np.clip(srgb(X),0,1)*255).astype(np.uint8)),a.tuvc[hs]).mean(1); isk&=cl>.22
    if donors and shape:
        T=np.zeros((512,512,3)); W_=np.zeros((512,512))
        for dn,w in donors:
            pmd=posmap(dn); ok=~np.isnan(pmd[...,0]); T[ok]+=w*pmd[ok]; W_[ok]+=w
        u=np.clip((s['uv'][:,0]*512).astype(int),0,511); v=np.clip(((1-s['uv'][:,1])*512).astype(int),0,511); w=W_[v,u]; good=(w>.5)&np.repeat(isk,3)
        t=np.where(good[:,None],T[v,u]/np.maximum(w,1e-3)[:,None],0); dd=t-P; good&=np.linalg.norm(dd,axis=1)<3.2
        ey=a.J['LEye'][:3,3]; cen=np.array([0,ey[1]-4.5,ey[2]-6]); q=P-cen; fr=smooth(.05,.75,q[:,2]/np.linalg.norm(q,axis=1))*smooth(2.,5.,plane(P,m)); 
        base=np.where(good[:,None],dd*fr[:,None]*shape,0); src_=np.where(good)[0]; tr=cKDTree(P[src_]); 
        def field(x):
            di,ii=tr.query(x,24); g=np.exp(-(di/.55)**2)+1e-9; return (base[src_][ii]*g[...,None]).sum(1)/g.sum(1)[:,None]*np.exp(-(np.clip(di[:,:1]-.8,0,None)/2.)**2)
        disp=field(P); eyev=s['D'][:,[JOINTS.index('LeftEye'),JOINTS.index('RightEye')]].sum(1)>.5; disp[eyev]=0
        P+=disp
    # the neck's edge: same ring for everyone
    k=skin_tris(a,hs)&isk; r0,ok=ring(dict(pos=P),m,k); g=np.linspace(-np.pi,np.pi,73); own=np.r_[r0,r0[0]]
    def snap(p,mask):
        d=plane(p,m); q=p-C0[m]; th=np.arctan2(q[:,0],q[:,2]); rr=np.hypot(q[:,0],q[:,2]); w=np.exp(-(np.clip(np.abs(d)-1.,0,None)/2.)**2)*mask; dr=(ringr(m,th)-np.interp(th,g,own))*w; o=p.copy(); o[:,0]+=np.sin(th)*dr; o[:,2]+=np.cos(th)*dr; return o
    nk=np.repeat(k,3); s['pos']=snap(P,nk)
    if donors and shape: # normals follow the new shape
        n0=facen(P0); n1=facen(s['pos']); s['nor']=renorm(s['nor'],n0,n1,P0)
    vs=[]; okm,comps,_=variants(m); ip=np.argwhere(okm); up=np.stack([(ip[:,1]+.5)/512,1-(ip[:,0]+.5)/512],1); isk3=np.repeat(isk,3); du,iu=cKDTree(up).query(s['uv']); cen2=np.array([0,a.J['LEye'][:3,3][1]-4.5,a.J['LEye'][:3,3][2]-6]); q2=P-cen2
    fr2=smooth(.1,.75,q2[:,2]/np.linalg.norm(q2,axis=1))*smooth(2.5,6.,plane(P,m)); gd=isk3&(du<.006); ti=cKDTree(P[gd]); eyev=s['D'][:,[JOINTS.index('LeftEye'),JOINTS.index('RightEye')]].sum(1)>.5
    def spread(c,x):
        v0=(c[iu]*fr2[:,None])[gd]; di,ii=ti.query(x,24); g=np.exp(-(di/.6)**2)+1e-9; return (v0[ii]*g[...,None]).sum(1)/g.sum(1)[:,None]*np.exp(-(np.clip(di[:,:1]-.6,0,None)/1.2)**2)
    vs=[spread(c,P)*1.0 for c in comps]
    for v_ in vs: v_[eyev]=0
    s['mo']+=vs; names+=['face1','face2','face3','face4']
    tcc=a.tc[hs]-C0[m]; rr_=np.hypot(tcc[:,0],tcc[:,2]); lowt=plane(a.tp[hs],m).min(1)<.2; k&=~(lowt&(rr_>ringr(m,np.arctan2(tcc[:,0],tcc[:,2]))+(1.6 if m else 1.1)))
    keep=take(s,k); rest=take(s,~k); keep=clip(keep,plane(keep['pos'],m)+.9)  # a hair's breadth below the line, over the outfit's neck
    low=plane(rest['pos'],m).reshape(-1,3).max(1); c2=lum_at(tex(a,'head_color') or tex(load('Female_Adult_03'),'head_color'),rest['uv'].reshape(-1,3,2).mean(1)).mean(1)
    hi_=hairisl_[~k]|((np.hypot(tcc[:,0],tcc[:,2])>9)&bool(hair))[~k]|((tcc[:,2]<-3)&lowt&bool(hair)&(rr_>ringr(m,np.arctan2(tcc[:,0],tcc[:,2]))+1.1))[~k]; rest=take(rest,(low>.6)|(c2<.27)|hi_)
    if hair: # her own necklace stays behind
        jw_=(~hairisl_[~k])&(isl[~k]!=mainc)&(plane(a.tc[hs][~k],m)<1.5); rest_ok=((low>.6)|(c2<.27)|hi_); rest=take(rest,~jw_[rest_ok])
    H=cat(keep,rest); g_=G(); j,_=rig(a,'npc-joe' if m else 'npc-megan'); g_.skeleton(j)
    t,s1=g_.image(pic,78); os.makedirs(OUT+'/tex',exist_ok=True); open(f'{OUT}/tex/head-{id}{SUF}.webp','wb').write(g_.last); NSZ=S//2; nm=L(a,'head_normal',NSZ); nt,s2=g_.image(Image.fromarray((nm[...,:3]*255).astype(np.uint8)),82)
    mt=g_.material(name='head',pbrMetallicRoughness=dict(baseColorTexture=dict(index=t),metallicFactor=0,roughnessFactor=.6),normalTexture=dict(index=nt)); g_.mesh('KR_Head',pack(H),mt,names)
    s3=0
    if len(al):
        o=soup(a,al,list(MORPH.values())); 
        o['mo']+=[spread(c,o['pos']) for c in comps]
        if donors and shape: o['pos']=o['pos']+field(o['pos'])
        op=L(a,'opacity_color',1024 if S>1500 else 512) 
        if grey: gg=(lin(op[...,:3])@[.2126,.7152,.0722])[...,None]; op[...,:3]=srgb(gg*np.array([1.02,1.,.96]))
        if hair: gg=(lin(op[...,:3])@[.2126,.7152,.0722]); rf=np.average(gg,weights=(op[...,3]>.5)*(gg>.003)); op[...,:3]=srgb(np.clip(hexl(hair)*np.clip((gg/rf)[...,None]**.8,.12,3.2),0,1))
        if white: Xo=lin(op[...,:3]); op[...,:3]=srgb(whitehair(Xo,(op[...,3]>.5)*(Xo.sum(-1)>.01),white))
        if hairdark: gg=(lin(op[...,:3])@[.2126,.7152,.0722])[...,None]; op[...,:3]=srgb(np.clip(gg**1.15*hexl('#6a5a50')*hairdark,0,1))
        if cards: # long loose strands: the depth of the hair they lie on, strands where the picture was a smear, and ends that begin as dark as the hair above them
            n=op.shape[0]; rng=np.random.default_rng(3); st=blur(rng.normal(size=(n,n)),.01)
            st=cv2.GaussianBlur(rng.normal(size=(n,n)).astype(np.float32),(0,0),sigmaX=n*.05,sigmaY=n*.0022); st/=st.std(); yy2,xx2=np.mgrid[0:n,0:n]/n
            sv=cv2.GaussianBlur(rng.normal(size=(n,n)).astype(np.float32),(0,0),sigmaX=n*.0022,sigmaY=n*.05); sv/=sv.std()
            end=(xx2>.42)&(xx2<.92)&(yy2>.53)&(yy2<.71); k_=np.where(end,cards*np.interp(yy2,[.55,.62,.685],[1.0,.8,.62])*(1+.22*np.clip(sv,-2,2)),cards*(1+.26*np.clip(st,-2,2)))
            op[...,:3]=srgb(np.clip(lin(op[...,:3])*np.clip(k_,.1,1.6)[...,None],0,1))
        t2,s3=g_.image(Image.fromarray((np.clip(op,0,1)*255).astype(np.uint8),'RGBA'),74,False); mt=g_.material(name='hair',pbrMetallicRoughness=dict(baseColorTexture=dict(index=t2),metallicFactor=0,roughnessFactor=.7),alphaMode='MASK',alphaCutoff=.45,doubleSided=True); g_.mesh('KR_Hair',pack(o),mt,names)
    if len(gs):
        gi=Image.open(glob.glob(a.tex+'*glasses_opacity_color.tga')[0]).convert('RGBA').resize((256,256),Image.LANCZOS); t3,_=g_.image(gi,80); mt=g_.material(name='glasses',pbrMetallicRoughness=dict(baseColorTexture=dict(index=t3),metallicFactor=0,roughnessFactor=.25),alphaMode='MASK',alphaCutoff=.45,doubleSided=True); g_.mesh('KR_Glasses',pack(soup(a,gs,[])),mt)
    p=f'{OUT}/head-{id}{SUF}.glb'; g_.save(p); return f'head {id:10s} tris {len(H["pos"])//3}+{len(al)} ring {ok} skin {srgb(mean).round(2)} files {s1//1024}+{s2//1024}+{s3//1024} = {os.path.getsize(p)//1024} KB'
def facen(P): t=P.reshape(-1,3,3); n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); return n
def renorm(nor,n0,n1,P0):
    """turn each normal by how its surroundings turned"""
    key=np.round(P0,3); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1); A=np.zeros((inv.max()+1,3)); B=A.copy(); np.add.at(A,inv,np.repeat(n0,3,0)); np.add.at(B,inv,np.repeat(n1,3,0))
    u=lambda x:x/np.maximum(np.linalg.norm(x,axis=1,keepdims=True),1e-9); r=nor+(u(B)-u(A))[inv]; return u(r)
def pack(s,scale=.01):
    pos=s['pos']*scale; mm=[x*scale for x in s['mo']]; key=np.concatenate([np.round(pos,5),np.round(s['nor'],2),np.round(s['uv'],4)]+[np.round(x,5) for x in mm],1); _,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1,3)
    inv=inv[(inv[:,0]!=inv[:,1])&(inv[:,1]!=inv[:,2])&(inv[:,0]!=inv[:,2])]; o=np.argsort(-s['D'][f],1)[:,:4]; w=np.take_along_axis(s['D'][f],o,1); w=w/w.sum(1,keepdims=True); uv=s['uv'][f]; n=s['nor'][f]
    return dict(pos=pos[f],nor=n/np.linalg.norm(n,axis=1,keepdims=True),uv=np.stack([uv[:,0],1-uv[:,1]],1),ji=o,jw=w,idx=inv.reshape(-1),morph=[x[f] for x in mm])
