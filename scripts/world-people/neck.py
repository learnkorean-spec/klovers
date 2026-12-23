from cut import *
# ── one neck for everybody: a slanted plane through the middle of the neck ──
def soup(a,sel,morph):
    ix=(sel[:,None]*3+np.arange(3)).reshape(-1)
    s=dict(pos=a.pos[ix].copy(),nor=a.nor[ix].copy(),uv=a.uv[ix].copy(),D=a.D[ix].astype(np.float32).copy())
    s['mo']=[sum(np.asarray(a.mm[a.dict[k]][ix],np.float64)*w for k,w in c.items())@a.R.T for c in morph]; return s
def take(s,m): m=np.repeat(m,3); return dict(pos=s['pos'][m],nor=s['nor'][m],uv=s['uv'][m],D=s['D'][m],mo=[x[m] for x in s['mo']])
def cat(*ss): return dict(**{k:np.concatenate([s[k] for s in ss]) for k in('pos','nor','uv','D')},mo=[np.concatenate(x) for x in zip(*[s['mo'] for s in ss])] if ss[0]['mo'] else [])
def clip(s,d):
    """keep where d>0 (d per vertex)"""
    A=np.concatenate([s['pos'],s['nor'],s['uv'],s['D']]+s['mo'],1); w=A.shape[1]; T=A.reshape(-1,3,w); d=d.reshape(-1,3); out=[]
    k=(d>0).sum(1); out.append(T[k==3].reshape(-1,w))
    for t in np.where((k==1)|(k==2))[0]:
        poly=[]
        for i in range(3):
            j=(i+1)%3; a,b=d[t,i],d[t,j]
            if a>0: poly.append(T[t,i])
            if (a>0)!=(b>0): poly.append(T[t,i]+(T[t,j]-T[t,i])*(a/(a-b)))
        for i in range(1,len(poly)-1): out.append(np.stack([poly[0],poly[i],poly[i+1]]))
    A=np.concatenate(out); nd=s['D'].shape[1]; r=dict(pos=A[:,:3],nor=A[:,3:6],uv=A[:,6:8],D=A[:,8:8+nd]); r['mo']=[A[:,8+nd+3*i:11+nd+3*i] for i in range(len(s['mo']))]; return r
C0={True:np.array([0,155.4,0.]),False:np.array([0,148.6,-6.6])}
def ring(s,m,isskin):
    """radius of the neck's skin by angle, on the plane"""
    P=s['pos'].reshape(-1,3,3)[isskin]; d=plane(P,m); pts=[]
    for i in range(3):
        j=(i+1)%3; x=(d[:,i]>0)!=(d[:,j]>0); t=d[x,i]/(d[x,i]-d[x,j]); pts.append(P[x,i]+(P[x,j]-P[x,i])*t[:,None])
    p=np.concatenate(pts)-C0[m]; th=np.arctan2(p[:,0],p[:,2]); r=np.hypot(p[:,0],p[:,2]); g=np.linspace(-np.pi,np.pi,73)[:-1]; out=np.full(72,np.nan)
    for i,a in enumerate(g):
        q=np.abs((th-a+np.pi)%(2*np.pi)-np.pi)<.14
        if q.any(): out[i]=np.median(r[q])
    ok=~np.isnan(out); out=np.interp(g,np.r_[g[ok]-2*np.pi,g[ok],g[ok]+2*np.pi],np.r_[out[ok],out[ok],out[ok]]); return out,ok.sum()
def skin_tris(a,sel):
    im=tex(a,'head_color'); c=lum_at(im,a.tuvc[sel]); m=male(a.name); p=a.tc[sel]-C0[m]; r=np.hypot(p[:,0],p[:,2]); 
    return (c.mean(1)>.25)&(r<(11 if m else 9.5))
if __name__=='__main__':
    R={True:[],False:[]}
    for n in PATH:
        if 'Child' in n or n=='Chef_Female_01': continue
        a=triinfo(load(n)); h=np.where(a.head)[0]; s=soup(a,h,[]); k=skin_tris(a,h); r,ok=ring(s,male(n),k); print(n.ljust(20),ok,r[::9].round(1)); R[male(n)].append(r) if (ok>66 if male(n) else n in ('Female_Adult_01','Female_Adult_02','Female_Adult_09','Female_Adult_11','Female_Adult_12','Business_Female_01','Sports_Female_02')) else None
    print(len(R[True]),len(R[False])); np.save('ringM.npy',np.median(R[True],0)); np.save('ringF.npy',np.median(R[False],0)); print(np.median(R[True],0)[::9].round(1),np.median(R[False],0)[::9].round(1))
