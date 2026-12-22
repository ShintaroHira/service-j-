import sys, re
from html.parser import HTMLParser
VOID={'img','input','br','hr','meta','link','source','col','path','rect','circle','use','polygon','line'}
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.d=0; s.out=[]; s.inbody=False; s.skip=0
    def handle_starttag(s,t,a):
        if t=='body': s.inbody=True; return
        if not s.inbody: return
        if t in('script','style','template') and False: pass
        a=dict(a)
        cls=(a.pop('class','') or '')
        keep={k:v for k,v in a.items() if not k.startswith('data-scope') and k not in('style',)}
        st=a.get('style','')
        line='  '*s.d+f'<{t} .{cls}'
        if keep: line+=' '+' '.join((f'{k}={v[:90]!r}' if v is not None else k) for k,v in keep.items())
        if st: line+=f' style={st[:160]!r}'
        s.out.append(line)
        if t not in VOID and not t.endswith('/'): s.d+=1
    def handle_startendtag(s,t,a):
        s.handle_starttag(t,a)
        if t not in VOID: s.d-=1
    def handle_endtag(s,t):
        if not s.inbody or t in VOID: return
        if t=='body': s.inbody=False; return
        s.d-=1
    def handle_data(s,data):
        if s.inbody and data.strip(): s.out.append('  '*s.d+'» '+data.strip().replace('\n','⏎')[:300])
p=P(); p.feed(open(sys.argv[1],encoding='utf-8').read()); print('\n'.join(p.out))
