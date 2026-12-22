import sys, re
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.inhead=False; s.tags=[]; s.cur=None
    def handle_starttag(s,t,a):
        if t=='head': s.inhead=True; return
        if not s.inhead: return
        if t in ('meta','link','title','base'):
            a=dict(a)
            if t=='link' and a.get('rel') in ('preload','stylesheet','preconnect','modulepreload','dns-prefetch','prefetch'): return
            if t=='meta' and a.get('name')=='next-size-adjust': return
            s.tags.append([t, a, '']); s.cur = s.tags[-1] if t=='title' else None
    def handle_endtag(s,t):
        if t=='head': s.inhead=False
        if t=='title': s.cur=None
    def handle_data(s,d):
        if s.cur is not None: s.cur[2]+=d
def heads(f):
    p=P(); p.feed(open(f,encoding='utf-8').read())
    out=[]
    for t,a,txt in p.tags:
        a={k:v for k,v in a.items() if not k.startswith('data-')}
        out.append(f"{t} "+" ".join(f'{k}={v!r}' for k,v in sorted(a.items()))+(f" «{txt}»" if txt else ''))
    return out
for n in sys.argv[1:]:
    L=heads(f'live/{n}.html'); R=heads(f'local/{n}.html')
    print(f'===== {n}: live {len(L)} tags, local {len(R)} tags')
    for x in L:
        if x not in R: print('  only live :', x[:220])
    for x in R:
        if x not in L: print('  only local:', x[:220])
    # order check of common tags
    cl=[x for x in L if x in R]; cr=[x for x in R if x in L]
    if cl!=cr: print('  ORDER differs for common tags')
