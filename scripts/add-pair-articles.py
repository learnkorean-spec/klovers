"""Append English + Arabic articles to a course library and update every list. Run from the repo root:
  python3 scripts/add-pair-articles.py voca|maktub|buda FILE
FILE: '=== slug | picture slug', then an 'EN' line and an 'AR' line, each followed by 'T: ' title, 'D: ' description,
'A: ' quick answer, '## ' headings with paragraph lines, and three 'Q: ' / 'R: ' pairs in the same order in both languages.
An article with a problem is printed and skipped."""
import re,json,sys,datetime
B,F=sys.argv[1:3]
SITE=dict(voca='learn-english',maktub='learn-arabic',buda='learn-hungarian')[B];U=B.upper()
NAME=dict(voca='ENGLISH',maktub='ARABIC',buda='HUNGARIAN')[B]+'_ARTICLE_SLUGS'
J=lambda x:json.dumps(x,ensure_ascii=False)
rd=lambda f:open(f).read()
def wr(f,s):open(f,'w').write(s)
def before_last(s,end,add):
    i=s.rstrip().rindex(end); return s[:i].rstrip().rstrip(',')+',\n'+add+'\n'+s[i:]
def parse(lines):
    a=dict(title='',description='',answer='',sections=[],faq=[])
    for l in map(str.strip,lines):
        if l.startswith('T: '):a['title']=l[3:]
        elif l.startswith('D: '):a['description']=l[3:]
        elif l.startswith('A: '):a['answer']=l[3:]
        elif l.startswith('## '):a['sections'].append(dict(heading=l[3:],paragraphs=[]))
        elif l.startswith('Q: '):a['faq'].append([l[3:]])
        elif l.startswith('R: '):a['faq'][-1].append(l[3:])
        elif l:a['sections'][-1]['paragraphs'].append(l)
    return a
fa,fe,fq,fl,ft,fi,fp='src/content/%sArticles.ts'%B,'src/content/%sArticlesEn.ts'%B,'scripts/lib/lang-article-qa/%s.mjs'%B,'scripts/lib/lang-articles.mjs','src/content/articleTitles.ts','scripts/lib/lang-article-images.mjs','scripts/lib/lang-article-pages.mjs'
have=set(re.findall(r'^\s{4}slug: "([^"]+)"',rd(fa),re.M));start=len(have);new=[]
im=rd(fi);k=im.index('LANG_ARTICLE_IMAGES = ');pre=im[:k];j=im.index('{',k);imgs,endj=json.JSONDecoder().raw_decode(im[j:]);post=im[j+endj:]
for b in ('\n'+rd(F)).split('\n=== ')[1:]:
    L=b.strip().split('\n');slug,pic=[x.strip() for x in L[0].split(' | ')];i,k2=L.index('EN'),L.index('AR')
    en,ar=parse(L[i+1:k2]),parse(L[k2+1:]);e=[]
    if slug in have:e.append('DUP')
    if pic not in imgs[B]:e.append('NOPIC '+pic)
    for n,x,mn in(('en',en,2800),('ar',ar,1900)):
        t=sum(len(p) for s in x['sections'] for p in s['paragraphs'])
        if t<mn:e.append(f'SHORT {n} {t}')
        if len(x['sections'])<4 or len(x['faq'])!=3 or not all(len(q)==2 for q in x['faq']):e.append('SHAPE '+n)
        if len(x['answer'])<81:e.append('ANSWER '+n)
        if len(x['title'])>65:e.append(f'TITLE {n} {len(x["title"])}')
        if not 70<=len(x['description'])<=165:e.append(f'DESC {n} {len(x["description"])}')
        if re.search('[—–]',J(x)):e.append('DASH '+n)
    if e:print(slug,e);continue
    have.add(slug);new.append((slug,pic,en,ar))
if not new:sys.exit('nothing added')
mins=lambda x:max(2,round(sum(len(p.split()) for s in x['sections'] for p in s['paragraphs'])/180))
def sec(a):return '[\n'+',\n'.join('      {\n        "heading": '+J(s['heading'])+',\n        "paragraphs": [\n'+',\n'.join('          '+J(p) for p in s['paragraphs'])+'\n        ]\n      }' for s in a['sections'])+'\n    ]'
wr(fa,before_last(rd(fa),'];',',\n'.join(f'  {{\n    slug: {J(s)},\n    title: {J(a["title"])},\n    description: {J(a["description"])},\n    minutes: {mins(en)},\n    sections: {sec(a)}\n  }}' for s,_,en,a in new)))
wr(fe,before_last(rd(fe),'};',',\n'.join(f' {J(s)}: {{\n  "title": {J(a["title"])},\n  "description": {J(a["description"])},\n  "sections": {sec(a)}\n }}' for s,_,a,_x in new)))
wr(fq,before_last(rd(fq),'};','\n'.join(f'  {J(s)}: {{\n    answer: [{J(en["answer"])}, {J(ar["answer"])}],\n    faq: [\n'+''.join(f'      [{J(p[0])}, {J(p[1])}, {J(q[0])}, {J(q[1])}],\n' for p,q in zip(en['faq'],ar['faq']))+'    ],\n  },' for s,_,en,ar in new)))
s=rd(fl);m=re.search(r'export const '+NAME+r' = \[(.*?)\];',s,re.S);s=s[:m.end(1)].rstrip()+'\n'+''.join(f'  "{n[0]}",\n' for n in new)+s[m.end(1):].lstrip('\n');wr(fl,s)
for sl,pic,_,_x in new:imgs[B][sl]=imgs[B][pic]
wr(fi,pre+'LANG_ARTICLE_IMAGES = '+json.dumps(imgs,ensure_ascii=False,indent=2)+post)
s=rd(ft);i=s.index(f'"/{SITE}"');i=s.index('[',i);arr,n=json.JSONDecoder().raw_decode(s[i:])
arr+=[dict(slug=sl,title=a['title'],description=a['description'],titleEn=en['title'],descriptionEn=en['description']) for sl,_,en,a in new]
wr(ft,s[:i]+json.dumps(arr,ensure_ascii=False,indent=1).replace('\n','\n ')+s[i+n:])
d=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
# one batch list for the three sites: they grow together, so the place in the list tells the day
s=rd(fp);m=re.search(r'const ARTICLE_BATCHES = \[(.*?)\];',s,re.S)
last=re.findall(r'from: (\d+), date: "?([\d-]+|LANG_ARTICLES_DATE)',m[1])[-1]
if last[1]!=d and start>int(last[0]):s=s[:m.end(1)]+f'  {{ from: {start}, date: "{d}" }},\n'+s[m.end(1):];wr(fp,s)
print(B,start,'->',start+len(new))
