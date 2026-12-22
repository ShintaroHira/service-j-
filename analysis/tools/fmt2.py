import json, sys
d = json.load(open(sys.argv[1]))
base = sys.argv[2] if len(sys.argv) > 2 else '1440'
start = int(sys.argv[3]) if len(sys.argv) > 3 else 0
end = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9
W = list(d.keys())
DEF = {'display':'block','position':'static','top':'auto','right':'auto','bottom':'auto','left':'auto','zIndex':'auto','flexDirection':'row','flexWrap':'nowrap','justifyContent':'normal','alignItems':'normal','alignContent':'normal','alignSelf':'auto','flexGrow':'0','flexShrink':'1','flexBasis':'auto','rowGap':'normal','columnGap':'normal','paddingTop':'0px','paddingRight':'0px','paddingBottom':'0px','paddingLeft':'0px','marginTop':'0px','marginRight':'0px','marginBottom':'0px','marginLeft':'0px','borderTopWidth':'0px','borderRightWidth':'0px','borderBottomWidth':'0px','borderLeftWidth':'0px','borderTopStyle':'none','backgroundColor':'rgba(0, 0, 0, 0)','backgroundImage':'none','backgroundSize':'auto','backgroundPosition':'0% 0%','boxShadow':'none','opacity':'1','transform':'none','translate':'none','rotate':'none','scale':'none','filter':'none','overflow':'visible','overflowX':'visible','overflowY':'visible','textDecorationLine':'none','whiteSpace':'normal','objectFit':'fill','objectPosition':'50% 50%','aspectRatio':'auto','cursor':'auto','transitionDelay':'0s','visibility':'visible','pointerEvents':'auto','listStyleType':'disc','boxSizing':'content-box','clipPath':'none','mixBlendMode':'normal','borderTopLeftRadius':'0px','borderTopRightRadius':'0px','borderBottomRightRadius':'0px','borderBottomLeftRadius':'0px','textWrap':'wrap','fontVariationSettings':'normal','fontStyle':'normal','overflowWrap':'normal','wordBreak':'normal','wordSpacing':'0px'}
INH = ['color','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','wordSpacing','textAlign','whiteSpace','wordBreak','overflowWrap','textWrap','cursor','visibility','listStyleType','fontVariationSettings','pointerEvents']
SHORT = {'flexDirection':'dir','justifyContent':'jc','alignItems':'ai','alignContent':'ac','flexGrow':'grow','flexShrink':'shrink','flexBasis':'basis','backgroundColor':'bg','backgroundImage':'bgi','fontFamily':'ff','fontSize':'fs','fontWeight':'fw','lineHeight':'lh','letterSpacing':'ls','transitionProperty':'tp','transitionDuration':'td','transitionTimingFunction':'ttf'}
def compact(cs):
    out = {}
    # paddings/margins/borders/radius condense
    def four(prefix, suf=''):
        vals = [cs[prefix+s+suf] for s in ('Top','Right','Bottom','Left')]
        return vals
    p = four('padding'); 
    if any(v!='0px' for v in p): out['pad'] = ' '.join(p) if len(set(p))>1 else p[0]
    m = four('margin')
    if any(v!='0px' for v in m): out['mar'] = ' '.join(m) if len(set(m))>1 else m[0]
    bw = four('border','Width')
    if any(v!='0px' for v in bw):
        bc = four('border','Color')
        out['border'] = (' '.join(bw) if len(set(bw))>1 else bw[0]) + ' ' + cs['borderTopStyle'] + ' ' + (' / '.join(bc) if len(set(bc))>1 else bc[0])
    rad = [cs['borderTopLeftRadius'],cs['borderTopRightRadius'],cs['borderBottomRightRadius'],cs['borderBottomLeftRadius']]
    if any(v!='0px' for v in rad): out['radius'] = ' '.join(rad) if len(set(rad))>1 else rad[0]
    gap = (cs['rowGap'], cs['columnGap'])
    if gap != ('normal','normal'): out['gap'] = gap[0] + ' ' + gap[1]
    skip = set(['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','borderTopStyle','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius','rowGap','columnGap'])
    for k,v in cs.items():
        if k in skip: continue
        if k in ('transitionProperty','transitionDuration','transitionTimingFunction'): continue
        if DEF.get(k) == v: continue
        out[SHORT.get(k,k)] = v
    if cs['transitionDuration'] not in ('0s',):
        tp = cs['transitionProperty']; tp = 'all+g' if tp.startswith('all, --g-angle') else tp
        out['trans'] = f"{tp} {cs['transitionDuration']} {cs['transitionTimingFunction']}"
    return out
STUDIO_DEF = {'display':'flex','position':'relative','top':'0px','right':'0px','bottom':'0px','left':'0px','zIndex':'0','shrink':'0','ac':'center','boxSizing':'border-box','trans':'all+g 0.3s cubic-bezier(0.4, 0.4, 0, 1)','wordSpacing':'1px','wordBreak':'break-word','overflowWrap':'anywhere','listStyleType':'none'}
def show(el, parent_cs):
    o = compact(el['cs'])
    if any(c in el['cls'].split() for c in ('box','text','img','icon','richText')):
        for k,v in STUDIO_DEF.items():
            if o.get(k)==v: del o[k]
        if o.get('dir')=='column' and o.get('ai')=='center' and 'box' in el['cls'].split(): pass
    if parent_cs:
        for k in INH:
            kk = SHORT.get(k,k)
            if kk in o and parent_cs.get(k) == el['cs'][k]: del o[kk]
    return o
els = {w: d[w] for w in W}
B = els[base]
depth = {}
children = {}
for el in B: children.setdefault(el['parent'], []).append(el['i'])
def sig(i):
    e = B[i]; return e['tag']+'.'+e['cls']+'('+','.join(sig(c) for c in children.get(i,[]))+')'
def texts(i):
    e=B[i]; t=[e['text']] if 'text' in e else []
    for c in children.get(i,[]): t+=texts(c)
    return t
hidden=set()
for p,ch in children.items():
    for a,b in zip(ch,ch[1:]):
        if sig(a)==sig(b):
            hidden.add(b)
def under_hidden(i):
    while i>=0:
        if i in hidden: return True
        i=B[i]['parent']
    return False
for el in B:
    if el['i'] < start or el['i'] > end: continue
    if under_hidden(el['i']):
        if el['i'] in hidden:
            pi=el['parent']; dd=depth.get(pi,-1)+1
            print('  '*dd+f"#{el['i']} (repeat of previous sibling) texts={texts(el['i'])} attrs={ {k:v for k,v in el.items() if k.startswith('@')} } box={el['box']}")
        continue
    pi = el['parent']; depth[el['i']] = depth.get(pi, -1) + 1 if pi >= 0 else 0
    ind = '  ' * depth[el['i']]
    pcs = B[pi]['cs'] if pi >= 0 else None
    head = f"{ind}#{el['i']} <{el['tag']} {el['cls']}>"
    attrs = ' '.join(f"{k}={v!r}" for k,v in el.items() if k.startswith('@'))
    print(head, attrs[:400])
    if 'text' in el: print(ind+'  » '+el['text'][:400])
    o = show(el, pcs)
    print(ind+'  box', el['box'], 'auth', el['auth'])
    print(ind+'  cs', '; '.join(f'{k}:{v}' for k,v in o.items()))
    for pe in ('::before','::after','::placeholder'):
        if pe in el: print(ind+'  '+pe, el[pe])
    for w in W:
        if w == base: continue
        e2 = els[w][el['i']]
        o2 = show(e2, els[w][pi]['cs'] if pi>=0 else None)
        diff = {k:v for k,v in o2.items() if o.get(k)!=v}
        gone = [k for k in o if k not in o2]
        ad = e2['auth'] if e2['auth'] != el['auth'] else ''
        print(ind+f'  @{w} box', e2['box'], ('auth '+str(ad)) if ad else '', ('Δ '+'; '.join(f'{k}:{v}' for k,v in diff.items())) if diff else '', ('−'+','.join(gone)) if gone else '')
