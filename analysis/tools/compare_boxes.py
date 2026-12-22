"""Second pass for elements that compare_spec.py cannot pair by text.

compare_spec.py pairs elements by their own text. Icons drawn by a ::before
glyph, links and buttons that wrap other elements, and form controls carry no
text of their own, so they are paired here instead: by kind (a, button, icon,
label, input, textarea, dialog) in document order. Every kind has the same
count on both sites, which this checks before pairing. Hidden elements (a 0x0
box, e.g. inside the closed menu dialog) sit at different places in the two
documents; they are counted per kind, not paired.

usage: python3 compare_boxes.py LIVE.json LOCAL.json [TOLERANCE]
A difference that is the same vertical shift for the whole element (no change
in x, width or height) is counted separately as "shift"; anything else is
listed.
"""
import json
import sys
from collections import defaultdict

KINDS = ("a", "button", "icon", "label", "input", "textarea", "dialog")


def kind(e):
    cls = f" {e.get('cls', '')} "
    if e["tag"] in ("a", "button", "input", "textarea", "label", "dialog"):
        return e["tag"]
    if " icon " in cls or " fa-" in cls or "material" in cls:
        return "icon"
    return None


def main():
    live, local = (json.load(open(p)) for p in sys.argv[1:3])
    tol = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
    for w in live:
        if w not in local:
            continue
        groups = [defaultdict(list), defaultdict(list)]
        for g, elements in zip(groups, (live[w], local[w])):
            for e in elements:
                k = kind(e)
                if k:
                    hidden = e["box"][2] == 0 and e["box"][3] == 0
                    g[k + ":hidden" if hidden else k].append(e)
        shifts, others, count_diffs = [], [], []
        for k in KINDS:
            ha, hb = len(groups[0][k + ":hidden"]), len(groups[1][k + ":hidden"])
            if ha != hb:
                count_diffs.append(f"hidden {k} {ha}/{hb}")
            a, b = groups[0][k], groups[1][k]
            if len(a) != len(b):
                count_diffs.append(f"{k} {len(a)}/{len(b)}")
                continue
            for i, (ea, eb) in enumerate(zip(a, b)):
                ba, bb = ea["box"], eb["box"]
                d = [round(y - x, 1) for x, y in zip(ba, bb)]
                if all(abs(v) <= tol for v in d):
                    continue
                if all(abs(v) <= tol for v in (d[0], d[2], d[3])):
                    shifts.append(d[1])
                else:
                    others.append(f"  {k}#{i} {ea['cls'][:40]!r} live {ba} local {bb} d {d}")
        n = sum(len(v) for k, v in groups[0].items() if ":" not in k)
        span = f" (dy {min(shifts)}..{max(shifts)})" if shifts else ""
        print(f"===== width {w}: {n} visible elements; other diffs {len(others)}, "
              f"vertical-only shifts {len(shifts)}{span}"
              + (f"; COUNT MISMATCH {', '.join(count_diffs)}" if count_diffs else ""))
        for line in others:
            print(line)


if __name__ == "__main__":
    main()
