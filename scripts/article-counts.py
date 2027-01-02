"""How far every section and language is from the target. Run from the repo root: python3 scripts/article-counts.py [next]
'next' also prints the slugs each course edition still needs, in order (existing English topics first, then docs/article-plan-150.json).
The Korean blog lives in Supabase (blog_posts), so count it there: select lang, count(*) from blog_posts where published group by lang."""
import json,re,sys
S=open('scripts/lib/lang-articles.mjs').read();plan=json.load(open('docs/article-plan-150.json'));T=plan['target']
g=lambda n:re.findall(r'"([\w-]+)"',re.search(r'export const '+n+r' = \[(.*?)\];',S,re.S)[1])
# topics written for one group of learners; the other editions replace them with their own (see docs/ARTICLE_RUNBOOK.md)
OWN=re.compile(r'arabic-speakers|arab-student|for-korean-speakers|for-english-speakers')
for b,n in(('voca','ENGLISH'),('maktub','ARABIC'),('buda','HUNGARIAN')):
    en=g(n+'_ARTICLE_SLUGS');new=[x['slug'] for x in plan['course'][b]]
    print(b,'en+ar',len(en),'missing',max(0,T-len(en)))
    if 'next' in sys.argv:print('   next en+ar:',' '.join([s for s in new if s not in en][:12]))
    for l in('DE','ZH','ID'):
        h=g(f'{b.upper()}_{l}_SLUGS');todo=[s for s in en+new if s not in h and not OWN.search(s)];todo=list(dict.fromkeys(todo))
        print(b,l.lower(),len(h),'missing',max(0,T-len(h)))
        if 'next' in sys.argv:print('   next:',' '.join(todo[:12]))
