from head import *
from concurrent.futures import ProcessPoolExecutor
A,B,C='Male_Adult_10','Business_Male_02','Male_Adult_09'; X,Y,Z='Female_Adult_03','Sports_Female_02','Female_Adult_11'
HEADS=dict(
 jun=dict(src=A), ho=dict(src=B), seok=dict(src=C),
 min=dict(src='Business_Male_01',donors=[(A,.55),(B,.45)],shape=.8,eyes=.9,face=.55),
 tae=dict(src='Business_Male_06',donors=[(B,.6),(C,.4)],shape=.75,eyes=.9,face=.5),
 gyu=dict(src='Male_Adult_07',donors=[(C,.7),(A,.3)],shape=.75,eyes=.9,face=.45),
 won=dict(src='Male_Adult_02',donors=[(A,.7),(C,.3)],shape=.7,eyes=.9,face=.5),
 han=dict(src='Male_Adult_08',donors=[(B,.5),(A,.5)],shape=.75,eyes=.9,face=.5,hairdark=.8),
 oh=dict(src='Male_Adult_14',donors=[(C,.6),(B,.4)],shape=.6,eyes=.8,face=.25,hairdark=.8),
 halab=dict(src='Male_Adult_03',donors=[(B,.5),(C,.5)],shape=.6,eyes=.75,face=.2,white=.3),
 choi=dict(src='Business_Male_07',donors=[(C,.5),(B,.5)],shape=.45,eyes=.6,face=.1),
 baek=dict(src='Gardener_Male_01',donors=[(B,.5),(A,.5)],shape=.55,eyes=.75,face=.15,grey=.8),
 yuna=dict(src=X), sora=dict(src=Y), hana=dict(src=Z),
 jisoo=dict(src='Female_Adult_05',donors=[(X,.6),(Y,.4)],shape=.75,eyes=.9,face=.5),
 nari=dict(src='Female_Adult_08',donors=[(Y,.7),(Z,.3)],shape=.75,eyes=.9,face=.5),
 eunji=dict(src='Business_Female_03',donors=[(Y,.5),(X,.5)],shape=.7,eyes=.85,face=.45),
 bora=dict(src='Female_Adult_12',donors=[(X,.4),(Z,.6)],shape=.75,eyes=.85,face=.5),
 park=dict(src='Female_Adult_02',donors=[(Y,.6),(Z,.4)],shape=.55,eyes=.75,face=.2),
 suk=dict(src='Female_Adult_09',donors=[(X,.5),(Y,.5)],shape=.65,eyes=.85,face=.35,hairdark=.9),
 mira=dict(src='Female_Adult_14',donors=[(Z,.5),(Y,.5)],shape=.65,eyes=.85,face=.35,hairdark=.9),
 adam=dict(src='Male_Adult_06',hair='#3A271C'),lina=dict(src='Female_Adult_15',hair='#84401F',freckles=1,cards=.8),
 halmo=dict(src='Business_Female_02',donors=[(Y,.6),(Z,.4)],shape=.5,eyes=.7,face=.15,white=.36),
)
def one(k):
    try: return head(k,**HEADS[k],**dict(size={'.s':512,'.m':1024,'.l':2048}[SUF]))
    except Exception as e:
        import traceback; return k+' FAILED '+traceback.format_exc()[-600:]
if __name__=='__main__':
    ks=sys.argv[1:] or list(HEADS)
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(one,ks): print(r,flush=True)
