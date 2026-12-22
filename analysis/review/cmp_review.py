#!/usr/bin/env python3
"""Compare review.cjs results: live vs local, section by section."""
import json
import sys

L = json.load(open(sys.argv[1]))
R = json.load(open(sys.argv[2]))
sections = sys.argv[3].split(",") if len(sys.argv) > 3 else ["inventory", "appear", "anchors", "hover"]


def show(label, a, b):
    print(f"    {label}\n      live : {json.dumps(a, ensure_ascii=False)[:900]}\n      local: {json.dumps(b, ensure_ascii=False)[:900]}")


def seqdiff(name, a, b, key=lambda x: json.dumps(x, ensure_ascii=False, sort_keys=True)):
    import difflib
    ka, kb = [key(x) for x in a], [key(x) for x in b]
    if ka == kb:
        return 0
    n = 0
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ka, kb, autojunk=False).get_opcodes():
        if tag != "equal":
            n += 1
            print(f"    {name} {tag}:\n      live : {ka[i1:i2][:6]}\n      local: {kb[j1:j2][:6]}")
    return n


if "inventory" in sections and "inventory" in L:
    print("=== inventory")
    for k in L["inventory"]:
        a, b = L["inventory"][k], R["inventory"].get(k)
        print(f"  -- {k}")
        if b is None:
            print("    missing locally"); continue
        for f in ["status", "title", "lang", "dir", "headings", "ariaImages", "ids", "roles", "ariaLive", "forms", "scrollHeight"]:
            if a.get(f) != b.get(f):
                show(f, a.get(f), b.get(f))
        if a["bodyText"] != b["bodyText"]:
            import difflib
            sm = difflib.SequenceMatcher(None, a["bodyText"], b["bodyText"], autojunk=False)
            for tag, i1, i2, j1, j2 in sm.get_opcodes():
                if tag != "equal":
                    print(f"    bodyText {tag}: live {a['bodyText'][max(0,i1-25):i2+25]!r}\n                      local {b['bodyText'][max(0,j1-25):j2+25]!r}")
        seqdiff("links", a["links"], b["links"])
        seqdiff("images", a["images"], b["images"], key=lambda x: json.dumps({k: v for k, v in x.items() if k != "ratio"}, ensure_ascii=False, sort_keys=True))
        seqdiff("image-ratios", a["images"], b["images"], key=lambda x: str(x.get("ratio")))
        seqdiff("controls", a["controls"], b["controls"])
        ta, tb = a["tags"], b["tags"]
        td = {t: (ta[t], tb[t]) for t in ta if ta[t] != tb.get(t)}
        if td:
            print(f"    tag counts (live, local): {td}")
        h = a["health"]
        if h["console"] or h["pageErrors"] or h["failed"] or h["bad"]:
            print(f"    live health: console {h['console'][:3]} errors {h['pageErrors'][:3]} failed {h['failed'][:3]} bad {h['bad'][:3]}")

if "appear" in sections and "appear" in L:
    print("=== appear")
    for k in L["appear"]:
        a, b = L["appear"][k], R["appear"].get(k)
        if k.endswith("start"):
            if len(a) != len(b):
                print(f"  {k}: count live {len(a)} local {len(b)}")
            for i, (x, y) in enumerate(zip(a, b)):
                d = {f: (x[f], y[f]) for f in x if f not in ("top", "h") and x[f] != y[f]}
                dt = abs(x["top"] - y["top"]) > 3 or abs(x["h"] - y["h"]) > 3
                if d or dt:
                    print(f"  {k} #{i} top {x['top']}/{y['top']} h {x['h']}/{y['h']} {d}")
        else:
            print(f"  {k}: total {a['total']}/{b['total']}; revealed before scrolling live {len(a['beforeScroll'])} local {len(b['beforeScroll'])}; never revealed live {a['neverRevealed']} local {b['neverRevealed']}")
            ta = sorted(t for _, t in a["beforeScroll"]); tb = sorted(t for _, t in b["beforeScroll"])
            if ta or tb:
                print(f"      ms after the load event (min..max): live {ta[:1]}..{ta[-1:]} local {tb[:1]}..{tb[-1:]}")
            sa = dict((i, y) for i, y in a["scrollAtReveal"]); sb = dict((i, y) for i, y in b["scrollAtReveal"])
            bad = [(i, sa.get(i), sb.get(i)) for i in sorted(set(sa) | set(sb)) if sa.get(i) is None or sb.get(i) is None or abs(sa[i] - sb[i]) > 40]
            if bad:
                print(f"      reveal scroll positions differing by more than one 40px step: {bad[:12]}")

if "anchors" in sections and "anchors" in L:
    print("=== anchors")
    for k in L["anchors"]:
        a, b = L["anchors"][k], R["anchors"].get(k, [])
        ka = {(x["where"], x["href"]): x for x in a}; kb = {(x["where"], x["href"]): x for x in b}
        for key in sorted(set(ka) | set(kb)):
            x, y = ka.get(key), kb.get(key)
            if not x or not y:
                print(f"  {k} {key}: only {'live' if x else 'local'}"); continue
            if x.get("skipped") or y.get("skipped"):
                if x.get("skipped") != y.get("skipped"):
                    print(f"  {k} {key}: skipped live {x.get('skipped')} local {y.get('skipped')}")
                continue
            dx = {f: (x[f], y[f]) for f in ("url", "dialogOpen", "clicked", "visible") if x[f] != y[f]}
            if abs((x["scrollY"] or 0) - (y["scrollY"] or 0)) > 3:
                dx["scrollY"] = (x["scrollY"], y["scrollY"])
            if dx:
                print(f"  {k} {key}: {dx}")
        print(f"  {k}: {len(a)} links checked")

if "hover" in sections and "hover" in L:
    print("=== hover")
    for k in L["hover"]:
        a, b = L["hover"][k], R["hover"].get(k)
        if b is None:
            print(f"  {k}: missing locally"); continue
        if len(a) != len(b):
            print(f"  {k}: target count live {len(a)} local {len(b)}")
        nd = 0
        for x, y in zip(a, b):
            if x["label"] != y["label"] or x["changes"] != y["changes"] or x["cursor"] != y["cursor"]:
                nd += 1
                print(f"  {k}: live {x['label']!r} cursor {x['cursor']} {x['changes']}\n  {' ' * len(k)}  local {y['label']!r} cursor {y['cursor']} {y['changes']}")
        print(f"  {k}: {len(a)} targets, {nd} differ")
