"""Append Chinese, German or Indonesian articles to a library and update every list. Run from the repo root:
  python3 scripts/add-local-articles.py zh|de|id voca|maktub|buda FILE
FILE: '=== slug | picture slug | hero alt | inline alt', then 'T: ' title, 'D: ' description, 'A: ' quick answer,
'## ' headings with paragraph lines, and three 'Q: ' / 'R: ' pairs. Problems are printed; DUP and NOPIC are skipped."""
import re,json,sys,datetime
L_,B,F=sys.argv[1:4];S_=L_.capitalize();K='./'
SITE=dict(voca='learn-english',maktub='learn-arabic',buda='learn-hungarian')
HEAD=dict(de=dict(voca='Englisch lernen: Artikel auf Deutsch',maktub='Arabisch lernen: Artikel auf Deutsch',buda='Ungarisch lernen: Artikel auf Deutsch'),
 id=dict(voca='Belajar bahasa Inggris: artikel bahasa Indonesia',maktub='Belajar bahasa Arab: artikel bahasa Indonesia',buda='Belajar bahasa Hungaria: artikel bahasa Indonesia'),
 zh=dict(voca='学英语的中文文章',maktub='学阿拉伯语的中文文章',buda='学匈牙利语的中文文章'))[L_]
ALL=dict(de='Alle Artikel',id='Semua artikel',zh='全部文章')[L_]
lib=lambda b:f'{K}src/content/{b}Articles{S_}.json'
A=json.load(open(lib(B)));start=len(A);have={a['slug'] for a in A};T={a['title'] for a in A}
imgs=open(K+'scripts/lib/lang-article-images.mjs').read()
for b in ('\n'+open(F).read()).split('\n=== ')[1:]:
    L=b.strip().split('\n');slug,pic,ah,ai=[x.strip() for x in L[0].split(' | ')]
    a=dict(slug=slug,minutes=0,pic=pic,altHero=ah,altInline=ai,title='',description='',answer='',sections=[],faq=[])
    for l in L[1:]:
        l=l.strip()
        if l.startswith('T: '):a['title']=l[3:]
        elif l.startswith('D: '):a['description']=l[3:]
        elif l.startswith('A: '):a['answer']=l[3:]
        elif l.startswith('## '):a['sections'].append(dict(heading=l[3:],paragraphs=[]))
        elif l.startswith('Q: '):a['faq'].append(dict(q=l[3:]))
        elif l.startswith('R: '):a['faq'][-1]['a']=l[3:]
        elif l:a['sections'][-1]['paragraphs'].append(l)
    txt=''.join(p for s in a['sections'] for p in s['paragraphs']);n=len(txt);a['minutes']=max(3,round(n/(350 if L_=='zh' else 1100)));e=[]
    if slug in have:e.append('DUP')
    if a['title'] in T:e.append('DUPTITLE')
    if len(a['faq'])!=3 or len(a['sections'])<4 or not all('a' in f for f in a['faq']):e.append('SHAPE')
    if re.search('[—–]',json.dumps(a,ensure_ascii=False)):e.append('DASH')
    if n<(600 if L_=='zh' else 1500):e.append(f'SHORT{n}')
    if f'articles/{B}/{pic}' not in imgs:e.append('NOPIC '+pic)
    # a foreign word glued straight into Chinese text is usually a slip
    for m in re.finditer(r'(?:^|[。！？])([\u0600-\u06ff]+) ?(?=[\u4e00-\u9fff]{2})',txt):
        if L_=='zh' and B=='maktub' and len(m[1])<=2 and m[1] not in 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي ة ء ى ال ما من هل كم لا أن لم في': e.append('GLUE '+m[0])
    if e:print(slug,e)
    if 'DUP' in e or any(x.startswith('NOPIC') for x in e): continue
    A.append(a);have.add(slug);T.add(a['title'])
# Arabic next to Chinese punctuation: a left-to-right mark keeps the browser from swapping two Arabic words around it
if B=='maktub':
    mark=lambda o:{k:(v if k in('slug','pic') else mark(v)) for k,v in o.items()} if isinstance(o,dict) else [mark(x) for x in o] if isinstance(o,list) else re.sub(r'(?<=[\u0600-\u06ff])(\s?)([：、，。；（）！？“”,.;:()!?])','\\1\u200e\\2',o) if isinstance(o,str) else o
    A=mark(A)
json.dump(A,open(lib(B),'w'),ensure_ascii=False,indent=1);open(lib(B),'a').write('\n')
f=K+'scripts/lib/lang-articles.mjs';s=open(f).read();N=B.upper()+f'_{L_.upper()}_SLUGS'
s=re.sub(r'export const '+N+r' = \[.*?\];','export const '+N+' = [\n'+''.join(f'  "{a["slug"]}",\n' for a in A)+'];',s,flags=re.S);open(f,'w').write(s)
t={}
for b in SITE:
    X=json.load(open(lib(b)))
    if X:t['/'+SITE[b]]=dict(heading=HEAD[b],count=len(X),list=[{k:x[k] for k in('slug','title','description')} for x in X[:3]])
open(K+f'src/content/articleTitles{S_}.ts','w').write('/** Light list for the article block on the landing pages; the texts are in src/content/*Articles'+S_+'.json. */\nexport const '+L_.upper()+'_TEASER: Record<string, { heading: string; count: number; list: { slug: string; title: string; description: string }[] }> = '+json.dumps(t,ensure_ascii=False,indent=2)+';\n')
f=K+'public/llms.txt';s=open(f).read();P=f'https://kloversegy.com/{L_}/{SITE[B]}/articles'
if P not in s:
    last=[l for l in s.split('\n') if re.search('kloversegy.com/(zh|de|id)/learn',l) and '/articles/' in l][-1]
    s=s.replace(last,last+f'\n\n## {HEAD[B]}\n\n- [{ALL}]({P})')
have=set(re.findall(re.escape(P)+r'/([\w-]+)',s));anchor=[l for l in s.split('\n') if P in l][-1]
s=s.replace(anchor,anchor+''.join(f'\n- [{a["title"]}]({P}/{a["slug"]})' for a in A if a['slug'] not in have));open(f,'w').write(s)
d=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
f=K+'scripts/lib/zh-library.mjs';s=open(f).read();i=s.index(f'\n  {B}: {{',s.index(f'const {L_.upper()}_LIBRARY'));m=re.compile(r'batches: \[(.*?)\],').search(s,i)
if start==0: new=f'batches: [{{ from: 0, date: "{d}" }}],'
elif re.findall(r'"([\d-]+)"',m[1])[-1]!=d: new=f'batches: [{m[1]}, {{ from: {start}, date: "{d}" }}],'
else: new=m[0]
s=s[:m.start()]+new+s[m.end():];open(f,'w').write(s)
print(B,start,'->',len(A),{a['pic'] for a in A if [x['pic'] for x in A].count(a['pic'])>1})
