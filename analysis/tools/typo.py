import json, sys
d = json.load(open(sys.argv[1])); W = list(d.keys())
def short(cs):
    ff = cs['fontFamily'].replace('"', '').replace('Noto Sans JP', 'Noto').replace('Material Symbols ', 'MS-').replace('Font Awesome 6 Free', 'FA')
    return f"{ff} {cs['fontSize']}/{cs['lineHeight']} w{cs['fontWeight']} ls{cs['letterSpacing']} {cs['color'].replace('rgb','')} {cs['textAlign']}" + (f" ws{cs['whiteSpace']}" if cs['whiteSpace'] != 'normal' else '') + (f" {cs['wordBreak']}" if cs['wordBreak'] not in ('break-word','normal') else '')
for i, e in enumerate(d[W[0]]):
    if not e.get('text') and e['tag'] not in ('input', 'textarea'): continue
    vals = []
    prev = None
    for w in W:
        x = d[w][i]
        if x['cs']['display'] == 'none' or x['box'][2] == 0: s = 'hidden'
        else: s = short(x['cs'])
        vals.append(f"@{w}: {s}" if s != prev else f"@{w}: =")
        prev = s
    t = (e.get('text') or e.get('@placeholder') or '')[:28]
    print(f"#{i} {e['tag']} {e['cls'].split(' ')[1] if ' ' in e['cls'] else e['cls']} «{t}» " + ' | '.join(vals))
