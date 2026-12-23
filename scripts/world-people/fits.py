from head import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from concurrent.futures import ProcessPoolExecutor
bone=lambda *k:[JOINTS.index(x) for x in k]
LR=lambda *k:[JOINTS.index(s+x) for s in('Left','Right') for x in k]
SUF=os.environ.get('SUF','.m')
HANDS=[i for i,j in enumerate(JOINTS) if 'Hand' in j]; ARMS=LR('Arm','ForeArm'); LEGS=LR('UpLeg','Leg','Foot','ToeBase')
FITS=dict(
 knit=dict(src='Male_Adult_02'),tweed=dict(src='Male_Adult_03'),vest=dict(src='Male_Adult_05'),jacket=dict(src='Male_Adult_07'),shirt=dict(src='Male_Adult_08',skin='a'),track=dict(src='Male_Adult_10'),argyle=dict(src='Male_Adult_13'),linen=dict(src='Male_Adult_14'),hoodie=dict(src='Male_Adult_20'),suit=dict(src='Business_Male_02'),white=dict(src='Business_Male_06'),work=dict(src='Gardener_Male_01'),denim=dict(src='Wood_Male_01'),
 skirt=dict(src='Female_Adult_02',skin='l',jewel=1),blazer=dict(src='Female_Adult_05',skin='l'),cardi=dict(src='Female_Adult_09',skin='lc',jewel=1),dress=dict(src='Female_Adult_11',skin='lcb',one=1),wrap=dict(src='Female_Adult_14',under=1),blouse=dict(src='Female_Adult_15',skin='lb'),pants=dict(src='Business_Female_01',skin='l'),winter=dict(src='Business_Female_02'),office=dict(src='Business_Female_03',skin='lb',bareLum=.17),cook=dict(src='Chef_Female_01',one=1),pink=dict(src='Female_Adult_01',skin='alc'),
)
DROP=None; MORE=None
def classify(a,bt,m,one,hem):
    # ── what each part of the picture is ──
    P=a.tp[bt]; U=a.tuv[bt]; Dm=a.D.reshape(-1,3,len(JOINTS)).mean(1)[bt]
    key=np.concatenate([np.round(U.reshape(-1,2),4),np.round(P.reshape(-1,3),2)],1); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1,3); n=inv.max()+1
    e=np.concatenate([inv[:,[0,1]],inv[:,[1,2]]]); cc=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False)[1][inv[:,0]]
    hand=Dm[:,HANDS].sum(1); reg=np.zeros(len(bt)); y=P[...,1].mean(1)
    for c in np.unique(cc):
        k=cc==c; my=np.average(y[k]); top=y[k].max(); leg=Dm[k][:,LEGS].sum(1).mean()
        reg[k]=255 if top<(22 if m else 20) and my<16 else (TOP if one or my>hem*(1 if m else .985) or leg<.12 else LOW)
    return P,U,Dm,hand,reg
def fit(id,src,skin='',one=0,W=1536,hem=96,jewel=0,under=0,NS=1024,qual=80,bareLum=.09):
    a=triinfo(load(src)); m=male(src); dom=a.D[:,bone('Neck','Head','LeftEye','RightEye')].sum(1).reshape(-1,3).mean(1)
    bt=np.where(~a.head&~a.op)[0]; ex=[]; ht=np.where(a.head)[0]
    P,U,Dm,hand,reg=classify(a,bt,m,one,hem)
    S=W; img=L(a,'body_color',S)[...,:3]; X=lin(img)
    cls=raster(U,np.repeat(np.stack([reg,hand>.55,Dm[:,ARMS].sum(1)>.5,Dm[:,LEGS].sum(1)>.5,(P[...,1].mean(1)>122)&(Dm[:,ARMS+HANDS].sum(1)<.3)&(P[...,2].mean(1)>C0[m][2]+2)],1)[:,None],3,1),S//2,0); cls=cv2.resize(cls,(S,S),interpolation=cv2.INTER_NEAREST)
    hm=cls[...,1]>.5; al=np.where(cls[...,0]>0,cls[...,0],255.); ref=None
    lum=X@[.2126,.7152,.0722]
    if hm.sum()>500:
        q=hm&(lum>.06); med=np.median(X[q],0); ch=med/med.sum()
        near=(np.linalg.norm(X/np.maximum(X.sum(-1,keepdims=True),1e-4)-ch,axis=-1)<.085)&(lum>.25*(med@[.2126,.7152,.0722]))&(lum<2.6*(med@[.2126,.7152,.0722]))
        where=hm|((cls[...,2]>.5)&('a' in skin))|((cls[...,3]>.5)&('l' in skin))|((cls[...,4]>.5)&('c' in skin))
        sk=blur((near&where).astype(np.float32),S*.0025); sk=np.where(hm,np.maximum(sk,near*1.),smooth(.45,.7,sk)); sk=blur(sk.astype(np.float32),1.2)
        if 'b' in skin: # bare legs, in every light and shade of the photograph: evened out as well as brought to the tone
            bare=((cls[...,3]>.5)&(np.linalg.norm(X/np.maximum(X.sum(-1,keepdims=True),1e-4)-ch,axis=-1)<(.15 if id=='office' else .3))&(lum>bareLum)).astype(np.float32); bare=cv2.morphologyEx(bare,cv2.MORPH_CLOSE,np.ones((max(5,S//64),)*2,np.uint8)); b_=smooth(.4,.65,blur(bare,S*.0015)); lm,_=mblur(X,bare,S*.02); X=X*(1+(np.clip(N/np.maximum(lm,1e-3),.3,4)-1)*b_[...,None]); al=np.where(b_>.5,SKIN,al); sk=sk*(1-b_)
        lg=(cls[...,3]>.5)&(sk>.5); tl=np.where(lg[...,None],N/np.median(X[lg],0),N/med) if lg.sum()>800 else N/med; X=X*(1+(tl-1)*sk[...,None]); al=np.where(sk>.5,SKIN,al)
    # ── the neck this outfit shows, from its own person, brought to the common tone ──
    hp=tex(a,'head_color') or tex(load('Female_Adult_03'),'head_color'); hi=L(a,'head_color',1024); hi=(np.asarray(hp.convert('RGB').resize((1024,1024),Image.LANCZOS),np.float32)/255 if hi is None else hi)[...,:3]; hx=lin(hi)
    c=lum_at(hp,a.tuvc[ht]).mean(1); fch=np.isin(ht,facechart(a)); q3=a.tc[ht]; front=(np.abs(q3[:,0])<7)&(q3[:,2]>C0[m][2]+1); low=(plane(a.tp[ht],m).min(1)<.3)&~((np.hypot(q3[:,0],q3[:,2]-C0[m][2])>(10 if m else 8.2))&(q3[:,1]>(144 if m else 140.5)))&((fch)|(bool(jewel)&front&~fch&(q3[:,1]<(150 if m else 147)))); nt=ht[low]; s=soup(a,nt,[]); s=clip(s,.1-plane(s['pos'],m))
    k=skin_tris(a,ht); r0,_=ring(dict(pos=a.tp[ht].reshape(-1,3)),m,k); g=np.linspace(-np.pi,np.pi,73); own=np.r_[r0,r0[0]]
    d=plane(s['pos'],m); q=s['pos']-C0[m]; th=np.arctan2(q[:,0],q[:,2]); rr=np.hypot(q[:,0],q[:,2]); w=np.exp(-(np.clip(np.abs(d)-1.,0,None)/2.)**2)*(rr<(11 if m else 9)); dr=(ringr(m,th)-np.interp(th,g,own)-.18*smooth(-1.5,-.7,d))*w; s['pos'][:,0]+=np.sin(th)*dr; s['pos'][:,2]+=np.cos(th)*dr
    f=facechart(a); sm=skinmask(hi); mk=raster(a.tuv[f],np.ones((len(f),3,1)),1024,0)[...,0]*sm; lm,w_=mblur(hx,mk,18); on=raster(a.tuv[f],np.ones((len(f),3,1)),1024,0)[...,0]; tone=hx*np.clip(N/np.maximum(lm,1e-3),.2,16); kk_=np.clip(mk*2.5,0,1)[...,None]; hx=np.where((on>0)[...,None]&((w_>.25)|(not under))[...,None],N*(1-kk_)+tone*kk_,hx); mk=np.maximum(mk,on*(0 if under else 1))
    r0_,r1_=.40,min(.99,float((1-s['uv'][:,1]).max())+.012); f_=.6; sh=int((r1_-r0_)*S*f_); strip=cv2.resize(hx[int(r0_*1024):int(r1_*1024)].astype(np.float32),(S,sh),interpolation=cv2.INTER_LINEAR); ms=cv2.resize(mk[int(r0_*1024):int(r1_*1024)].astype(np.float32),(S,sh))
    T=S+sh; remap=lambda uv,neck:(np.stack([uv[:,0],1-((S+((1-uv[:,1])-r0_)/(r1_-r0_)*sh)/T)],1) if neck else np.stack([uv[:,0],1-(1-uv[:,1])*S/T],1))
    strip[-3:, :int(S*.02)]=N; ms[-3:, :int(S*.02)]=1; pic=np.concatenate([X,strip]); al=np.concatenate([al,np.where(ms>.3,SKIN,255)])
    s['uv']=remap(s['uv'],1); b=soup(a,bt if DROP is None else bt[~np.isin(bt,DROP)],[]); b['uv']=remap(b['uv'],0)
    # a sleeve of neck inside, so no head ever shows a gap behind its hair
    g=np.linspace(-np.pi,np.pi,25); H=[(-1.8,.9),(0,.5),(2.6,.95),(4.6,1.7)]; V=[]; Nn=[]
    for h,ins in H:
        r=ringr(m,g)-ins; x=C0[m][0]+np.sin(g)*r; z=C0[m][2]+np.cos(g)*r+h*.18; yb=(155.4-.42*z) if m else (146.5-.40*(z+1.3)); V.append(np.stack([x,yb+h,z],1)); Nn.append(np.stack([np.sin(g),g*0,np.cos(g)],1))
    V,Nn=np.array(V),np.array(Nn); quad=[]
    for i in range(len(H)-1):
        for j in range(24): quad+= [(i,j),(i,j+1),(i+1,j+1),(i,j),(i+1,j+1),(i+1,j)]
    tp=np.array([V[i,j] for i,j in quad]); tn=np.array([Nn[i,j] for i,j in quad]); D=np.zeros((len(tp),len(JOINTS)),np.float32); D[:,JOINTS.index('Neck')]=1
    kk=cKDTree(s['pos']).query(tp)[1]; D=s['D'][kk]; row=(.52-r0_)/(r1_-r0_); tu=np.stack([np.full(len(tp),.008),np.full(len(tp),1-(T-1.5)/T)],1)
    tube=dict(pos=tp,nor=tn,uv=tu,D=D,mo=[])
    M=cat(b,s,tube); G_=G(); j,_=rig(a,'npc-joe' if m else 'npc-megan'); G_.skeleton(j)
    out=Image.fromarray(np.dstack([(np.clip(srgb(np.clip(pic,0,1)),0,1)*255+.5).astype(np.uint8),al.astype(np.uint8)]),'RGBA'); t,s1=G_.image(out,qual); os.makedirs(OUT+'/tex',exist_ok=True); open(f'{OUT}/tex/fit-{id}{SUF}.webp','wb').write(G_.last)
    nb=L(a,'body_normal',NS)[...,:3]; hn=L(a,'head_normal',1024); hn=hn if hn is not None else L(load('Female_Adult_03'),'head_normal',1024); ns=cv2.resize(hn[int(r0_*1024):int(r1_*1024),:,:3],(NS,int(sh*NS/S))); nn=np.concatenate([nb,ns]); ntx,s2=G_.image(Image.fromarray((np.clip(nn,0,1)*255).astype(np.uint8)),80)
    refs={}
    px=pic@[.2126,.7152,.0722]
    for nme,v in(('top',TOP),('low',LOW)):
        k=al==v; refs[nme]=[round(float(x),4) for x in pic[k].mean(0)] if k.sum()>2000 else None
    mt=G_.material(name='fit',extras=dict(regions=refs),pbrMetallicRoughness=dict(baseColorTexture=dict(index=t),metallicFactor=0,roughnessFactor=.8),normalTexture=dict(index=ntx)); G_.mesh('KR_Fit',pack(M),mt)
    if MORE: MORE(G_)
    if len(ex):
        t2,_=G_.image(Image.fromarray((L(a,'opacity_color',512)*255).astype(np.uint8),'RGBA'),80); mt=G_.material(name='extra',pbrMetallicRoughness=dict(baseColorTexture=dict(index=t2),metallicFactor=0,roughnessFactor=.8),alphaMode='MASK',alphaCutoff=.45,doubleSided=True); G_.mesh('KR_Extra',pack(soup(a,ex,[])),mt)
    p=f'{OUT}/fit-{id}{SUF}.glb'; G_.save(p); out.resize((384,int(384*T/S))).save(f'{OUT}/prev-{id}.png')
    return f'fit {id:8s} tris {len(M["pos"])//3} (neck {len(s["pos"])//3}, extra {len(ex)}) files {s1//1024}+{s2//1024} = {os.path.getsize(p)//1024} KB regions '+' '.join(f'{k}:{(al==v).mean():.2f}' for k,v in(('skin',SKIN),('top',TOP),('low',LOW)))
def one(k):
    try: return fit(k,**FITS[k],**{'.s':dict(W=512,NS=256,qual=78),'.m':dict(W=1024,NS=512,qual=78),'.l':dict(W=1536,NS=512,qual=80)}[SUF])
    except Exception:
        import traceback; return k+' FAILED '+traceback.format_exc()[-160:]
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(one,sys.argv[1:] or list(FITS)): print(r,flush=True)
