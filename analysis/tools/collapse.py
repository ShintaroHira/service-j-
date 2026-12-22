# Collapse consecutive identical sibling blocks in annot output (ignoring text and attrs).
import sys, re
lines = open(sys.argv[1], encoding='utf-8').read().split('\n')
def indent(l): return len(l) - len(l.lstrip(' '))
def parse(i, base):
    # returns list of nodes at indent=base starting at i: node=(head, body_lines, children)
    nodes = []
    while i < len(lines):
        l = lines[i]
        if not l.strip(): i += 1; continue
        ind = indent(l)
        if ind < base: break
        if ind == base and l.lstrip().startswith('<'):
            head = l; i += 1; body = []
            while i < len(lines) and lines[i].strip() and indent(lines[i]) == base + 3:
                body.append(lines[i]); i += 1
            children, i = parse(i, base + 2)
            nodes.append((head, body, children))
        elif ind == base:
            nodes.append((l, [], [])); i += 1
        else:
            i += 1
    return nodes, i
def sig(n):
    head, body, ch = n
    h = re.sub(r"\{.*\}$", '', head.strip()) if head.strip().startswith('<') else ('»' if head.strip().startswith('»') else head.strip())
    return h + '|' + '|'.join(b.strip() for b in body) + '(' + ','.join(sig(c) for c in ch) + ')'
def texts(n):
    head, body, ch = n
    t = []
    if head.strip().startswith('»'): t.append(head.strip()[2:])
    m = re.search(r"\{.*\}$", head.strip())
    if m and head.strip().startswith('<'): t.append(m.group(0))
    for c in ch: t += texts(c)
    return t
def out(nodes):
    prev = None; rep = []
    def flush():
        if rep:
            ind = ' ' * indent(rep[0][0])
            print(f"{ind}… {len(rep)} more identical sibling(s): " + ' ‖ '.join(' / '.join(texts(r)) for r in rep))
    for n in nodes:
        if prev is not None and sig(n) == sig(prev):
            rep.append(n); continue
        flush(); rep = []
        head, body, ch = n
        print(head)
        for b in body: print(b)
        out(ch)
        prev = n
    flush()
nodes, _ = parse(0, 0)
out(nodes)
