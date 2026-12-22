#!/usr/bin/env python3
"""Compare two fullstyle.cjs dumps (live, local): every computed property of every paired element.

Pairing: elements with their own text by text (difflib, two passes, as compare_spec.py); elements without
own text by kind (a, button, input, textarea, label, dialog, select, img, icon) in document order, visible
ones only; html and body directly. Geometry-derived values (width, height, origins) are left to the box
comparisons. Output: per property, how many pairs differ, with examples.

usage: fullcompare.py LIVE.json LOCAL.json [--show N]
"""
import difflib
import json
import re
import sys
from collections import defaultdict

IGNORE = {
    "width", "height", "inline-size", "block-size", "transform-origin", "perspective-origin",
    "x", "y", "cx", "cy", "r", "rx", "ry", "d",
}
FAMILY_ALIASES = {"symbolsoutlined": "material symbols outlined", "symbolsrounded": "material symbols rounded",
                  "materialicons": "material icons", "fasolid": "font awesome 6 free"}


def family(value):
    first = (value or "").split(",")[0].strip().strip('"').strip("'")
    first = re.sub(r"^_+|_[0-9a-f]{6,}$", "", first).replace("_", " ").lower()
    return FAMILY_ALIASES.get(first.replace(" ", ""), first)


def norm(t):
    return re.sub(r"\s+", "", t)


def pair(a, b):
    ta = [e for e in a if e.get("text")]
    tb = [e for e in b if e.get("text")]
    pairs, rest_a, rest_b = [], [], []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [norm(e["text"]) for e in ta], [norm(e["text"]) for e in tb], autojunk=False).get_opcodes():
        if tag == "equal":
            pairs += zip(ta[i1:i2], tb[j1:j2])
        else:
            rest_a += ta[i1:i2]
            rest_b += tb[j1:j2]
    unmatched = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [norm(e["text"]) for e in rest_a], [norm(e["text"]) for e in rest_b], autojunk=False).get_opcodes():
        if tag == "equal":
            pairs += zip(rest_a[i1:i2], rest_b[j1:j2])
        else:
            unmatched.append(([x["text"][:30] for x in rest_a[i1:i2]], [x["text"][:30] for x in rest_b[j1:j2]]))
    ka, kb = defaultdict(list), defaultdict(list)
    for g, src in ((ka, a), (kb, b)):
        for e in src:
            if e.get("text") or not e.get("kind"):
                continue
            g[e["kind"] + (":hidden" if e["hidden"] else "")].append(e)
    counts = []
    for k in sorted(set(ka) | set(kb)):
        if len(ka[k]) != len(kb[k]):
            counts.append(f"{k} {len(ka[k])}/{len(kb[k])} (not paired)")
            continue
        pairs += zip(ka[k], kb[k])
    return pairs, unmatched, counts


def label(e):
    return (e.get("text") or e.get("kind") or e["tag"])[:28]


def diff_props(pa, pb, prefix, out, who):
    for p in sorted(set(pa) | set(pb)):
        if p in IGNORE or p.startswith("--"):
            continue
        va, vb = pa.get(p), pb.get(p)
        if p == "font-family":
            if family(va) == family(vb):
                continue
        if va != vb:
            out[prefix + p].append((who, va, vb))


def main():
    live, local = (json.load(open(x)) for x in sys.argv[1:3])
    show = int(sys.argv[sys.argv.index("--show") + 1]) if "--show" in sys.argv else 3
    for w in live:
        pairs, unmatched, counts = pair(live[w], local[w])
        out = defaultdict(list)
        for ea, eb in pairs:
            who = f"{label(ea)} <{ea['tag']}/{eb['tag']}>"
            diff_props(ea["cs"], eb["cs"], "", out, who)
            for ps in ("::before", "::after", "::placeholder", "::selection"):
                if (ps in ea) != (ps in eb):
                    out[ps + " presence"].append((who, ps in ea, ps in eb))
                elif ps in ea:
                    diff_props(ea[ps], eb[ps], ps + " ", out, who)
        print(f"===== width {w}: {len(pairs)} pairs; unmatched text groups {len(unmatched)}; kind count differences: {counts or 'none'}")
        for u in unmatched:
            print("  UNMATCHED", u)
        for p in sorted(out, key=lambda k: -len(out[k])):
            ex = out[p]
            print(f"  {p}: {len(ex)} pairs")
            for who, va, vb in ex[:show]:
                print(f"      {who}: {str(va)[:70]!r} -> {str(vb)[:70]!r}")


if __name__ == "__main__":
    main()
