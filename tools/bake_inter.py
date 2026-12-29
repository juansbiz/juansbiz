"""Bakes the Inter outlines the README needs into src/inter.json.

An SVG inside an <img> can't load a web font, so text is drawn as paths. Run this only to
change weights or characters: python3 tools/bake_inter.py Inter.ttf
"""
import json, string, sys
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

CHARS = string.ascii_letters + string.digits + " .,:;'-/&?!()"
# Weight and optical size: 400 is the sentence at 20 px, 500 the links at 14 px.
WEIGHTS = {400: 20, 500: 14}


def kerning(font, names):
    """Pair adjustments (GPOS PairPos, first match wins) between the baked glyphs."""
    pairs = {}
    gpos = font["GPOS"].table
    wanted = {i for f in gpos.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
    for index in sorted(wanted):
        for sub in gpos.LookupList.Lookup[index].SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if sub.LookupType != 2:
                continue
            for i, left in enumerate(sub.Coverage.glyphs):
                if left not in names:
                    continue
                if sub.Format == 1:
                    found = {r.SecondGlyph: r.Value1 for r in sub.PairSet[i].PairValueRecord}
                else:
                    row = sub.Class1Record[sub.ClassDef1.classDefs.get(left, 0)].Class2Record
                    found = {n: row[sub.ClassDef2.classDefs.get(n, 0)].Value1 for n in names}
                for right, value in found.items():
                    if right in names and (left, right) not in pairs:
                        pairs[left, right] = getattr(value, "XAdvance", 0) or 0
    return {names[a] + names[b]: v for (a, b), v in pairs.items() if v}


out = {}
for weight, size in WEIGHTS.items():
    font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": weight, "opsz": size})
    glyphs, cmap, scale = font.getGlyphSet(), font.getBestCmap(), 1000 / font["head"].unitsPerEm
    chars = {}
    for char in CHARS:
        pen = SVGPathPen(glyphs, ntos=lambda n: str(round(n)))
        glyph = glyphs[cmap[ord(char)]]
        glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, 0, 0)))
        chars[char] = [round(glyph.width * scale), pen.getCommands()]
    names = {cmap[ord(c)]: c for c in CHARS}
    out[weight] = {"glyphs": chars, "kerning": {k: round(v * scale) for k, v in kerning(font, names).items()}}

with open("src/inter.json", "w") as file:
    json.dump(out, file, separators=(",", ":"), sort_keys=True)
    file.write("\n")
