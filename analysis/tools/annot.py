# Print the DOM tree of a STUDIO page with every element's raw CSS rules, per breakpoint.
import re, sys, html as H
from html.parser import HTMLParser
f = sys.argv[1]; start = sys.argv[2] if len(sys.argv) > 2 else None; stop = sys.argv[3] if len(sys.argv) > 3 else None
src = open(f, encoding='utf-8').read()
rules = []  # (media, sel, body)
for attr, css in re.findall(r'<style([^>]*)>(.*?)</style>', src, re.S):
    m = re.search(r'media="([^"]+)"', attr); media = m.group(1).replace('max-width: ', '≤').replace('(', '').replace(')', '') if m else 'base'
    for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
        sel = sel.strip()
        if sel.startswith('@') or '\n' in body and 'html' in sel: continue
        rules.append((media, sel, body.strip()))
byclass = {}
for media, sel, body in rules:
    for c in set(re.findall(r'\.((?:_c|_p)[0-9a-z]+|theme-[0-9a-f]+)(?![\w-])', sel)):
        byclass.setdefault(c, []).append((media, sel, body))
VOID = {'img','input','br','hr','meta','link','source','path','rect','circle','use','polygon','line'}
ORDER = ['base', '≤1140px', '≤900px', '≤540px', '≤360px']
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.d = 0; s.on = start is None; s.done = False; s.inbody = False
    def handle_starttag(s, t, a):
        if t == 'body': s.inbody = True; return
        if not s.inbody or s.done or t in ('script','style','noscript','path','svg'): 
            if t not in VOID and s.inbody: s.d += 1
            return
        a = dict(a); cls = (a.get('class') or '').split()
        ident = a.get('id') or ''
        if not s.on and start and (start in cls or start == ident): s.on = True; s.base = s.d
        if s.on and stop and (stop in cls or stop == ident): s.done = True
        if s.on and not s.done:
            ind = '  ' * (s.d - getattr(s, 'base', 0))
            keep = {k: (v or '')[:80] for k, v in a.items() if k not in ('class', 'style') and not k.startswith('data-scope') and k not in ('data-sd-carousel-transform','data-sd-carousel-duration')}
            print(f"{ind}<{t} {' '.join(c for c in cls if c.startswith(('_c','theme-','appear','image','material','fa-','text','box','img','icon','input','richText','toggle')))}> {keep if keep else ''}")
            seen = set(); per = {}
            for c in cls:
                for media, sel, body in byclass.get(c, []):
                    if (media, sel, body) in seen: continue
                    seen.add((media, sel, body))
                    if '> *' in sel and '--gap' in body: continue
                    if re.fullmatch(r'\.' + re.escape(c), sel) or (c.startswith('theme-') and sel == '.text.' + c):
                        per.setdefault(media, []).append(('★' if c.startswith('theme-') else '') + body.replace(';', '; '))
                    elif any(x in sel for x in (':hover', '.appear', ':not([open])', 'data-toggle', ':focus', 'animating', '> p', ':where')):
                        per.setdefault(media, []).append(f"[{sel}] {body}")
                    else:
                        per.setdefault(media, []).append(f"[{sel}] {body}")
            for media in ORDER:
                if media in per: print(f"{ind}   {media}: " + ' | '.join(per[media]))
        if t not in VOID: s.d += 1
    def handle_endtag(s, t):
        if not s.inbody: return
        if t == 'body': s.inbody = False; return
        if t not in VOID: s.d -= 1
    def handle_data(s, d):
        if s.inbody and s.on and not s.done and d.strip() and not d.strip().startswith(('if(', '(', 'window')):
            print('  ' * (s.d - getattr(s, 'base', 0)) + '» ' + H.unescape(d.strip())[:500])
P().feed(src)
