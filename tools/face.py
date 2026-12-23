"""Writes the pedal face into the bundle from src/face, patches.txt and weights.txt. Needs Pillow.
Run it again after tools/face_test.js, to make the thumbnail."""
import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "surge-xt.lv2"
OUT = BUNDLE / "modgui"
OUT.mkdir(exist_ok=True)

# Microseconds per block on the computer that ran tools/weigh.cpp. On a Dwarf, 3.5 was about
# 25% CPU and 16 (JX-10 Double Brass, 3 notes) about 70% with an occasional pop.
LIMITS = (9, 13, 18)
weights = [float(l.split()[0]) for l in (ROOT / "tools/weights.txt").read_text().splitlines()]
patches = (BUNDLE / "patches.txt").read_text().splitlines()
assert len(weights) == len(patches)

groups = []
for path, w in zip(patches, weights):
    cat, name = path.split("/", 1)
    if not groups or groups[-1][0] != cat:
        groups.append([cat, []])
    groups[-1][1].append(name + str(sum(w >= x for x in LIMITS)))
bank = json.dumps([[c, "|".join(n)] for c, n in groups], ensure_ascii=False, separators=(",", ":"))

script = (ROOT / "src/face/script.js").read_text().replace("/*PATCHES*/[]", bank)
(OUT / "script-surge-xt.js").write_text(script)
(OUT / "icon-surge-xt.html").write_text((ROOT / "src/face/icon.html").read_text())
(OUT / "stylesheet-surge-xt.css").write_text((ROOT / "src/face/style.css").read_text())

# The knob, 65 frames of 128 px, is the one RicocheT3K uses.
(OUT / "knob.svg").write_text((ROOT / "src/face/knob.svg").read_text())

ttl = (BUNDLE / "surge-xt.ttl").read_text()
face = ["macro%d" % (i + 1) for i in range(8)] + ["volume"]
ports = " ,\n".join(
    '        [ lv2:index %d ; lv2:symbol "%s" ; lv2:name "%s" ]'
    % (i, s, re.search(r'lv2:symbol "%s" ; lv2:name "([^"]*)"' % s, ttl)[1]) for i, s in enumerate(face))
(BUNDLE / "modgui.ttl").write_text(f"""@prefix lv2:    <http://lv2plug.in/ns/lv2core#> .
@prefix modgui: <http://moddevices.com/ns/modgui#> .

<urn:guky667:surge-xt>
    modgui:gui [
        modgui:resourcesDirectory <modgui> ;
        modgui:iconTemplate <modgui/icon-surge-xt.html> ;
        modgui:stylesheet <modgui/stylesheet-surge-xt.css> ;
        modgui:javascript <modgui/script-surge-xt.js> ;
        modgui:screenshot <modgui/screenshot-surge-xt.png> ;
        modgui:thumbnail <modgui/thumbnail-surge-xt.png> ;
        modgui:documentation <modgui/manual.pdf> ;
        modgui:brand "guky667" ;
        modgui:label "Surge XT" ;
        modgui:monitoredOutputs [ lv2:symbol "load" ] , [ lv2:symbol "seq_position" ] , [ lv2:symbol "motion_found" ] , [ lv2:symbol "motion_moves" ] , [ lv2:symbol "tempo" ] ;
        modgui:port
{ports} ;
    ] .
""")
manifest = BUNDLE / "manifest.ttl"
manifest.write_text(manifest.read_text().replace("rdfs:seeAlso <surge-xt.ttl> .", "rdfs:seeAlso <surge-xt.ttl> , <modgui.ttl> ."))

shot = OUT / "screenshot-surge-xt.png"      # from tools/face_test.js
if shot.exists():
    im = Image.open(shot).convert("RGBA")
    im.quantize(256, method=Image.Quantize.FASTOCTREE).save(shot)
    im.thumbnail((256, 64), Image.LANCZOS)
    im.save(OUT / "thumbnail-surge-xt.png")
