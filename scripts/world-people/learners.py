from fits import *
BELT=(106.2,110.2)
IV=hexl('#F4ECDD'); YE=hexl('#F2DF00'); WH=hexl('#F6F4EF')
def recol(X,mask,to,k=.75,lo=.35,hi=1.35):
    g=(X@[.2126,.7152,.0722]); ref=np.median(g[mask>.5]); return X*(1-mask[...,None])+to*np.clip((g/ref),.02,None)[...,None].clip(1e-3)**k*0+X*0 if 0 else X*(1-mask[...,None])+to*np.clip((g/ref)**k,lo,hi)[...,None]*mask[...,None]
def grow(cls,n=14):
    """region numbers spread a little past each piece's edge, so no seam keeps the old colour"""
    r=cls[...,0].astype(np.float32).copy()
    for _ in range(n):
        z=r==0; d=cv2.dilate(r,np.ones((3,3),np.uint8)); r[z]=d[z]
    o=cls.copy(); o[...,0]=r; return o
def skinlike(X,hm):
    med=np.median(X[hm&((X@[.2126,.7152,.0722])>.06)],0); ch=med/med.sum(); lum=X@[.2126,.7152,.0722]; lm=med@[.2126,.7152,.0722]
    return blur((hm&(np.linalg.norm(X/np.maximum(X.sum(-1,keepdims=True),1e-4)-ch,axis=-1)<.09)&(lum>.2*lm)).astype(np.float32),3.)>.45
def piece(src,pick,paint,W,one=0,hem=96,skin='',neck=0,under=0):
    global ISL
    a=triinfo(load(src)); ISL=a; m=male(src); bt=np.where(~a.head&~a.op)[0]; P,U,Dm,hand,reg=classify(a,bt,m,one,hem); S=W; X=lin(L(a,'body_color',S)[...,:3])
    y=P[...,1].mean(1); leg=Dm[:,LEGS].sum(1); sel=pick(reg,y,hand,P,Dm)
    cls=raster(U,np.repeat(np.stack([reg,hand>.55,y,leg>.5],1)[:,None],3,1),S,0); hm=cls[...,1]>.5; med=np.median(X[hm&((X@[.2126,.7152,.0722])>.06)],0); ch=med/med.sum(); lum=X@[.2126,.7152,.0722]; lm_=med@[.2126,.7152,.0722]
    near=(np.linalg.norm(X/np.maximum(X.sum(-1,keepdims=True),1e-4)-ch,axis=-1)<.085)&(lum>.25*lm_)&(lum<2.6*lm_)
    sk=blur((near&(hm|((cls[...,3]>.5)&('l' in skin)&(cls[...,2]>8)))).astype(np.float32),S*.0025); sk=np.where(hm,np.maximum(sk,near*1.),smooth(.45,.7,sk)); sk=blur(sk.astype(np.float32),1.2)
    if 'f' in skin: # bare feet in black shoes: whatever is warm and light is skin, to the edge of the shoe
        wm=((lum>.09)&(X[...,0]>1.3*X[...,2])).astype(np.float32); sk=np.maximum(sk,smooth(.35,.65,blur(cv2.dilate(wm,np.ones((3,3),np.uint8)),1.2))*(cls[...,3]>0 if 0 else 1))
    X=paint(X,grow(cls),1-sk); 
    X0=lin(L(a,'body_color',S)[...,:3]); X=X*(1-sk[...,None])+X0*(N/med)*sk[...,None]; al=np.where(sk>.5,SKIN,255)
    nb=L(a,'body_normal',min(S,1024))[...,:3]; o=soup(a,bt[sel],[]); return a,o,X,al,nb
def emit(G_,name,o,X,al,nb,qual=82):
    im=Image.fromarray(np.dstack([(np.clip(srgb(np.clip(X,0,1)),0,1)*255+.5).astype(np.uint8),al.astype(np.uint8)]),'RGBA'); t,s1=G_.image(im,qual); t2,_=G_.image(Image.fromarray((np.clip(nb,0,1)*255).astype(np.uint8)),82)
    mt=G_.material(name=name,extras=dict(regions={}),pbrMetallicRoughness=dict(baseColorTexture=dict(index=t),metallicFactor=0,roughnessFactor=.8),normalTexture=dict(index=t2)); G_.mesh('KR_'+name,pack(o),mt); return s1//1024
ISL=None
def U_():
    a=ISL; return a.tuvc[np.where(~a.head&~a.op)[0]]
def tallisl(P):
    a=ISL; bt=np.where(~a.head&~a.op)[0]; c=islands(a,bt); y=a.tp[bt][...,1]; o=np.zeros(len(bt),bool)
    for k in np.unique(c):
        q=c==k
        if y[q].max()>75: o|=q
    return o
def adam(W):
    p=f'{OUT}/fit-adam{SUF}.glb'
    def paint(X,cls,cloth):
        b=blur(X,2.5); warm=smooth(1.7,2.3,b[...,0]/np.maximum(b[...,2],1e-3)); top=(np.abs(cls[...,0]-TOP)<1)*1.; low=(np.abs(cls[...,0]-LOW)<1)*1.; sh=(cls[...,0]==255)*1.
        inner=blur((top*warm).astype(np.float32),1.5); jack=np.clip(top-inner,0,1)
        X=recol(X,jack,YE,.8,.25,1.3); X=recol(X,inner,IV,.7,.3,1.25); X=recol(X,low,IV,.55,.35,1.2); return recol(X,sh,WH,.6,.25,1.3)
    return p,'Male_Adult_07',paint,W
def build_learner(who):
    W={'.s':640,'.m':1024,'.l':1536}[SUF]
    if who=='adam':
        # his own whole outfit in one picture: the ordinary builder, with the colours painted in
        _,src,paint,_=adam(W); import fits as F; real=F.L; a=triinfo(load(src)); bt=np.where(~a.head&~a.op)[0]; P,U,Dm,hand,reg=classify(a,bt,True,0,96)
        def L2(x,kind,size):
            im=real(x,kind,size)
            if kind!='body_color': return im
            X=lin(im[...,:3]); cls=raster(U,np.repeat(np.stack([reg,hand>.55],1)[:,None],3,1),size,0); hm=skinlike(X,cls[...,1]>.5); Y=paint(X,grow(cls),None); k=blur(hm.astype(np.float32),1.5)[...,None]; return srgb(np.clip(Y*(1-k)+X*k,0,1)).astype(np.float32)
        F.L=L2; r=F.fit('adam',src,W=W,NS={'.s':320,'.m':512,'.l':512}[SUF],qual=84); F.L=real; return r
    j,_=rig(triinfo(load('Female_Adult_14')),'npc-megan'); 
    # top: the wrap cardigan (it ties at the waist like a jeogori), ivory, with its sash in yellow
    import fits as F; real=F.L; a=triinfo(load('Female_Adult_14')); bt=np.where(~a.head&~a.op)[0]; P,U,Dm,hand,reg=classify(a,bt,False,0,96); y=P[...,1].mean(1)
    isl=islands(a,bt); sash=np.zeros(len(bt),bool)
    for c in np.unique(isl):
        k=isl==c; q=P[k]; 
        if k.sum()<140 and 88<q[...,1].mean()<112 and reg[k][0]==TOP and hand[k].mean()<.2: sash|=k; print('  tie',k.sum(),q[...,1].min().round(),q[...,1].max().round(),q[...,2].max().round())
    print('low part y',np.percentile(y[reg==LOW],[1,50,99]).round(),'top y',np.percentile(y[reg==TOP],[1,50,99]).round(),'sash',sash.sum())
    def L2(x,kind,size):
        im=real(x,kind,size)
        if kind=='body_color':
            X=lin(im[...,:3]); cls=raster(U,np.concatenate([np.repeat(np.stack([reg,hand>.55,sash],1)[:,None],3,1),P[...,1:2]*np.repeat((Dm[:,ARMS+HANDS].sum(1)<.3)[:,None,None],3,1)],-1),size,0); hm=skinlike(X,cls[...,1]>.5); cls=grow(cls); top=(np.abs(cls[...,0]-TOP)<1)*1.; Y=recol(X,top,IV,.8,.3,1.3); Y=recol(Y,top*np.maximum((cls[...,2]>.5)*1.,smooth(BELT[0]-.4,BELT[0]+.4,cls[...,3])*(1-smooth(BELT[1]-.4,BELT[1]+.4,cls[...,3]))*(cls[...,1]<.5)),YE,.8,.3,1.3); k=blur(hm.astype(np.float32),1.5)[...,None]; return srgb(np.clip(Y*(1-k)+X*k,0,1)).astype(np.float32)
        if kind=='head_color': # the dark top underneath, in ivory too
            X=lin(im[...,:3]); f=facechart(x); g=X@[.2126,.7152,.0722]; on=raster(x.tuv[f],np.ones((len(f),3,1)),size,0)[...,0]; yy=np.mgrid[0:size,0:size][0]/size; dk=blur(((g<.05)&(on>0)&(yy>.55)).astype(np.float32),1.5); return srgb(X*(1-dk[...,None])+IV*dk[...,None]).astype(np.float32)
        return im
    global KEEP
    def more(G_):
        # the midi skirt, KLOVERS yellow, and bare legs in ivory shoes
        W2={'.s':384,'.m':768,'.l':768}[SUF]
        def yel(X,cls,cloth): return recol(X,(np.abs(cls[...,0]-LOW)<1)*1.,YE,.8,.3,1.35)
        a1,o,X,al,nb=piece('Female_Adult_15',lambda reg,y,hand,P,D:(reg==LOW)&tallisl(P),yel,W2)
        yy=o['pos'][:,1]; print('skirt y',yy.min().round(1),yy.max().round(1),len(yy)//3,'files',emit(G_,'Skirt',o,X,np.where(al==SKIN,255,al),nb))
        def ivo(X,cls,cloth): return recol(X,(cls[...,0]==255)*1.,IV,.6,.3,1.3)
        a2,o,X,al,nb=piece('Female_Adult_02',lambda reg,y,hand,P,D:(P[...,1].max(1)<yy.min()+22)&(D[:,LEGS].sum(1)>.5)&(reg!=TOP)&~tallisl(P)&~((reg==LOW)&(y>38)&(lum_at(tex(ISL,'body_color'),U_()).mean(1)<.22)),ivo,W2,skin='lf')
        print('legs y',o['pos'][:,1].min().round(1),o['pos'][:,1].max().round(1),len(o['pos'])//3,'files',emit(G_,'Legs',o,X,al,nb))
    F.MORE=more
    F.L=L2; keep=(reg==TOP)|(hand>.3); oldwhere=F.np.where; F.DROP=bt[~keep]; r=F.fit('lina',"Female_Adult_14",W=W,NS={'.s':320,'.m':512,'.l':512}[SUF],qual=84,under=1); F.L=real; F.DROP=None; F.MORE=None
    return r
if __name__=='__main__' and len(sys.argv)<2:
    print(build_learner('adam')); print(build_learner('lina'))
if __name__=='__main__' and len(sys.argv)>1:
    for w in sys.argv[1:]: print(build_learner(w))
