#!/usr/bin/env python3
"""Compare a live spec dump with a local one (both from spec.cjs).

Elements that carry their own text are paired in document order by their
text (difflib alignment), then their boxes and typography are compared.

usage: compare_spec.py LIVE.json LOCAL.json [--tol 1.0] [--width 1440] [--styles]
"""
import argparse
import difflib
import json
import re

STYLE_KEYS = ["fontSize", "fontWeight", "lineHeight", "letterSpacing", "color", "textAlign"]


# Local icon fonts are self-hosted under short names.
FAMILY_ALIASES = {"symbolsoutlined": "material symbols outlined", "symbolsrounded": "material symbols rounded", "materialicons": "material icons"}


def family(value):
    first = (value or "").split(",")[0].strip().strip('"').strip("'")
    # next/font names look like "Noto Sans JP" or "__Noto_Sans_JP_abc" in dev
    first = re.sub(r"^_+|_[0-9a-f]{6,}$", "", first).replace("_", " ").lower()
    return FAMILY_ALIASES.get(first.replace(" ", ""), first)


def visible(t):
    """Text as rendered: ASCII whitespace collapses, no-break spaces do not."""
    return re.sub(r"[ \t\n\r\f\v]+", " ", t).strip(" ")


def text_items(elements):
    items = []
    for e in elements:
        t = e.get("text")
        if not t:
            continue
        items.append(e)
    return items


def norm(t):
    return re.sub(r"\s+", "", t)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("live")
    ap.add_argument("local")
    ap.add_argument("--tol", type=float, default=1.0)
    ap.add_argument("--width")
    ap.add_argument("--styles", action="store_true")
    args = ap.parse_args()

    live = json.load(open(args.live))
    local = json.load(open(args.local))
    widths = [args.width] if args.width else [w for w in live if w in local]

    for w in widths:
        a = text_items(live[w])
        b = text_items(local[w])
        sm = difflib.SequenceMatcher(None, [norm(e["text"]) for e in a], [norm(e["text"]) for e in b], autojunk=False)
        box_diffs, style_diffs, text_diffs, unmatched = [], [], [], []
        pairs, rest_a, rest_b = [], [], []
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                pairs += zip(a[i1:i2], b[j1:j2])
            else:
                rest_a += a[i1:i2]
                rest_b += b[j1:j2]
        # Second pass: blocks that sit elsewhere in the DOM (e.g. the menu dialog).
        sm2 = difflib.SequenceMatcher(None, [norm(e["text"]) for e in rest_a], [norm(e["text"]) for e in rest_b], autojunk=False)
        moved = 0
        for tag, i1, i2, j1, j2 in sm2.get_opcodes():
            if tag == "equal":
                pairs += zip(rest_a[i1:i2], rest_b[j1:j2])
                moved += i2 - i1
            else:
                unmatched.append((tag, [x["text"][:40] for x in rest_a[i1:i2]], [x["text"][:40] for x in rest_b[j1:j2]]))
        if True:
            for ea, eb in pairs:
                if visible(ea["text"]) != visible(eb["text"]):
                    text_diffs.append((ascii(visible(ea["text"]))[:60], ascii(visible(eb["text"]))[:60]))
                ba, bb = ea["box"], eb["box"]
                d = [round(bb[k] - ba[k], 1) for k in range(4)]
                if any(abs(x) > args.tol for x in d):
                    box_diffs.append((ea["text"][:36], ea["tag"], eb["tag"], ba, bb, d))
                ca, cb = ea["cs"], eb["cs"]
                diffs = []
                if family(ca.get("fontFamily")) != family(cb.get("fontFamily")):
                    diffs.append(f"font {ca.get('fontFamily')[:30]} → {cb.get('fontFamily')[:30]}")
                for k in STYLE_KEYS:
                    if ca.get(k) != cb.get(k):
                        diffs.append(f"{k} {ca.get(k)} → {cb.get(k)}")
                if diffs:
                    style_diffs.append((ea["text"][:36], diffs))

        la = max((e["box"][1] + e["box"][3] for e in live[w]), default=0)
        lb = max((e["box"][1] + e["box"][3] for e in local[w]), default=0)
        print(f"===== width {w}: {len(a)} live / {len(b)} local text elements; "
              f"box diffs {len(box_diffs)}, style diffs {len(style_diffs)}, text diffs {len(text_diffs)}, "
              f"unmatched {len(unmatched)} (moved {moved}); "
              f"page bottom live {la:.1f} local {lb:.1f}")
        for u in unmatched:
            print("  UNMATCHED", u)
        for ta, tb in text_diffs:
            print(f"  TEXT live {ta} local {tb}")
        for t, ta, tb, ba, bb, d in box_diffs:
            print(f"  BOX {t!r:40} {ta}/{tb} live {ba} local {bb} Δ{d}")
        if args.styles:
            for t, diffs in style_diffs:
                print(f"  STYLE {t!r:40} {'; '.join(diffs)}")


if __name__ == "__main__":
    main()
