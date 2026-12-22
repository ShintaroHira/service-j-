import sys, re
for l in open(sys.argv[1], encoding='utf-8'):
    l = l.rstrip('\n')
    if re.match(r'^\s+(base|≤\d+px): ', l):
        ind, rest = l.split(': ', 1)
        parts = [p.strip() for p in rest.split(' | ')]
        out = []
        starred = {p[1:] for p in parts if p.startswith('★')}
        for p in parts:
            if p in starred: continue
            p = p.lstrip('★')
            p = re.sub(r'border-(?:bottom|left|right|top):0px solid [^;|]+;?\s*', '', p)
            p = re.sub(r'(?:^|; )padding:0px(?=;|$)', '', p)
            p = re.sub(r';?\s*max-width:100%', '', p)
            p = re.sub(r';?\s*flex-wrap:nowrap', '', p)
            p = re.sub(r'var\(--s-color-6c991c78\)', '#555', p)
            p = re.sub(r'var\(--s-color-6184b516\)', 'DARK#075756', p)
            p = re.sub(r'var\(--s-color-1bb5dab1\)', 'TEAL#008086', p)
            p = re.sub(r'var\(--s-color-0b9532fe\)', 'YELLOW#fdee31', p)
            p = re.sub(r'var\(--s-color-6fa03733\)', 'TEAL2#00989e', p)
            p = re.sub(r'var\(--s-color-29816cdd\)', '#01989f34', p)
            p = re.sub(r'var\(--s-color-d2b7678e\)', '#01989f66', p)
            p = re.sub(r'var\(--s-color-459eca4c\)', 'MINT#bcedd8', p)
            p = re.sub(r'var\(--s-color-d2ba92d8\)', 'MINTLT#f0fff8', p)
            p = re.sub(r'var\(--s-color-3bbfbb32\)', '#fff', p)
            p = re.sub(r'var\(--s-color-7cadd11b\)', 'GRAY#e1e1e1', p)
            p = re.sub(r'var\(--s-color-829acc62\)', 'BLUE#0139f2', p)
            p = re.sub(r'var\(--s-font-9fbc63e7\)', 'NotoJP', p)
            p = re.sub(r'var\(--s-font-0b82a1ad\)', 'Raleway', p)
            p = re.sub(r'var\(--s-font-f9b78531\)', 'Josefin', p)
            p = p.strip('; ').strip()
            if p and p != 'align-content:center; align-items:center; justify-content:center' or p and 'base' not in ind:
                out.append(p)
        if out: print(ind + ': ' + ' | '.join(out))
    else:
        print(l)
