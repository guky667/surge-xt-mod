"""Writes the faces of both versions into the bundle from src/face, their patch lists and weights.txt. Needs
Pillow. Run it again after tools/face_test.js, to make the thumbnails."""
import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "surge-xt.lv2"

# Microseconds per block on the computer that ran tools/weigh.cpp. On a Dwarf, 3.5 was about
# 25% CPU and 16 (JX-10 Double Brass, 3 notes) about 70% with an occasional pop.
LIMITS = (9, 13, 18)
weights = [float(l.split()[0]) for l in (ROOT / "tools/weights.txt").read_text().splitlines()]
everything = (BUNDLE / "patches.txt").read_text().splitlines()
assert len(weights) == len(everything)
weights = dict(zip(everything, weights))


def read(name):
    return (ROOT / "src/face" / name).read_text()


def bank(patches):
    groups = []
    for path in patches:
        cat, name = path.split("/", 1)
        if not groups or groups[-1][0] != cat:
            groups.append([cat, []])
        groups[-1][1].append(name + str(sum(weights[path] >= x for x in LIMITS)))
    return json.dumps([[c, "|".join(n)] for c, n in groups], ensure_ascii=False, separators=(",", ":"))


def mute(symbol, label=""):
    cls = "" if label else ' class="sx-mute"'
    return f'<div{cls} mod-role="input-control-port" mod-widget="switch" mod-port-symbol="{symbol}">{label}</div>'


def mutes(rows):
    return "".join(f'      <div class="sx-row sx-osc">{"<b>%s</b>" % name if name else ""}'
                   + "".join(mute(s % i, i) for i in (1, 2, 3)) + "</div>\n" for name, s in rows)


LAYERS = """      <p>Layers</p>
      <div class="sx-row"><div sx-set="layer" sx-value="0">Patch</div><div sx-set="layer" sx-value="1">A only</div><div sx-set="layer" sx-value="2">B only</div></div>
"""


# The sound pages of Surge XT-S
def knob(symbol, name):
    return (f'<div class="sx-cell"><span sx-name="{symbol}">{name}</span><div class="sx-knob" mod-role="input-control-port" '
            f'mod-port-symbol="{symbol}"></div><em sx-say="{symbol}"></em></div>')


def pick(symbol):
    return f'<div class="sx-pick" sx-pick="{symbol}" sx-say="{symbol}"></div>'


def count(symbol, name):
    return (f'<div class="sx-count">{name}<div class="sx-row"><div sx-step="{symbol}" sx-by="-1">&minus;</div>'
            f'<span sx-say="{symbol}"></span><div sx-step="{symbol}" sx-by="1">+</div></div></div>')


def head(title, *rows, wide=False):
    return f'<div class="sx-head2{" two" if wide else ""}"><h6>{title}</h6>' + "".join(f'<div class="sx-row">{r}</div>' for r in rows) + "</div>"


def panel(column, row, *parts):
    left, width = column
    return f'    <div class="sx-panel" style="left:{left}px;top:{10 + 106 * row}px;width:{width}px">{"".join(parts)}</div>\n'


def page(name, *panels):
    return f'  <div class="sx-page" sx-page="{name}">\n' + "".join(panels) + '    <div class="sx-menu"></div>\n  </div>\n'


def sound_pages():
    osc, filters, env = (20, 910), (940, 424), (1374, 326)
    lfo, fx, mix = (20, 630), (660, 590), (1260, 440)
    a, b = [], []
    for i in (1, 2, 3):
        o = f"osc{i}_"
        a.append(panel(osc, i - 1, head(f"Osc {i}", pick(o + "type"), f'<p>Octave</p><div sx-step="{o}octave" sx-by="-1">&minus;</div><span sx-say="{o}octave"></span><div sx-step="{o}octave" sx-by="1">+</div>'),
                       mute(o + "mute").replace('class="sx-mute"', 'class="sx-mute sx-corner"'),
                       knob(o + "pitch", "Pitch"), *(knob(f"{o}p{k}", "") for k in range(1, 8)), knob(o + "level", "Level")))
        l = f"lfo{i}_"
        b.append(panel(lfo, i - 1, head(f"LFO {i}", "<p>Shape</p>" + pick(l + "shape") + "<p>Trigger</p>" + pick(l + "trigger"), "<p>Moves</p>" + pick(l + "to"), wide=True),
                       knob(l + "rate", "Rate"), knob(l + "amount", "Amount"), knob(l + "deform", "Deform"), knob(l + "fade", "Fade in")))
        f = f"fx{i}_"
        b.append(panel(fx, i - 1, head(f"Effect {i}", pick(f + "type")), knob(f + "amount", "Amount"), *(knob(f"{f}knob{k}", "") for k in range(1, 5))))
    for i in (1, 2):
        f = f"filter{i}_"
        a.append(panel(filters, i - 1, head(f"Filter {i}", pick(f + "type")), knob(f + "cutoff", "Cutoff"), knob(f + "resonance", "Resonance"),
                       knob(f + "envmod", "Env"), knob(f + "keytrack", "Key track")))
        e = "amp_" if i == 1 else "fenv_"
        a.append(panel(env, i - 1, f'<h6 class="sx-up">{"Amp" if i == 1 else "Filter"} env</h6>',
                       *(knob(e + s, s.capitalize()) for s in ("attack", "decay", "sustain", "release"))))
    a.append(panel(filters, 2, head("Routing + shaper", pick("filter_routing"), pick("shaper_type")), knob("filter_balance", "Balance"), knob("shaper_drive", "Drive"), knob("velocity", "Velocity")))
    a.append(panel(env, 2, '<h6 class="sx-up">Voice</h6>', knob("glide", "Glide"), knob("drift", "Drift"), knob("width", "Width")))
    b.append(panel(mix, 0, f'<div class="sx-ons"><h6>Noise</h6>{mute("noise_mute")}</div>', knob("noise_level", "Level"), knob("noise_color", "Color"),
                   f'<div class="sx-ons"><h6>Ring 1x2</h6>{mute("ring_mute")}</div>', knob("ring_level", "Level")))
    b.append(panel(mix, 1, head("FM routing", pick("fm_mode")), knob("fm_depth", "Depth")))
    b.append(panel(mix, 2, head("Keys", pick("play_mode")), count("octave", "Octave"), count("bend_up", "Bend up"), count("bend_down", "Bend down")))
    return page("sound", *a) + page("lfo", *b)


def sound_data(ttl):
    """Range, name and choices of every sound control, for the script."""
    ports = {}
    for part in ttl.split("lv2:port [")[1:]:
        symbol, name = re.search(r'lv2:symbol "([^"]+)" ; lv2:name "([^"]*)"', part).groups()
        if symbol not in used:
            continue
        lo, hi = (float(re.search(rf"lv2:{x}imum ([-0-9.]+)", part)[1]) for x in ("min", "max"))
        ports[symbol] = {"name": name, "min": lo, "max": hi}
        if "lv2:enumeration" in part:
            ports[symbol]["names"] = re.findall(r'rdfs:label "([^"]*)"', part)
    names = json.loads(read("names.json"))
    for row in names["osc"]:
        if row[0] == "Twist":   # the engine names only its first model's knobs; these are the hardware's
            row[2:6] = ["Harmonics", "Timbre", "Morph", "Aux mix"]
    return json.dumps({"ports": ports, **names}, separators=(",", ":"))


def write(uri, file, folder, title, patches, fill, script):
    out = BUNDLE / folder
    out.mkdir(exist_ok=True)
    icon = read("icon.html").replace("@@TITLE@@", title)
    for key, text in fill.items():
        icon = icon.replace(f"@@{key}@@", text)
    (out / f"script-{file}.js").write_text(script(read("script.js").replace("/*PATCHES*/[]", bank(patches))))
    (out / f"icon-{file}.html").write_text(icon)
    css, sound = read("style.css").split("/* SOUND */\n")
    (out / f"stylesheet-{file}.css").write_text(css + (sound if fill["PAGES"] else ""))
    # The knob, 65 frames of 128 px, is the one RicocheT3K uses.
    (out / "knob.svg").write_text(read("knob.svg"))
    ttl = (BUNDLE / f"{file}.ttl").read_text()
    face = ["macro%d" % (i + 1) for i in range(8)] + ["volume"]
    ports = " ,\n".join(
        '        [ lv2:index %d ; lv2:symbol "%s" ; lv2:name "%s" ]'
        % (i, s, re.search(r'lv2:symbol "%s" ; lv2:name "([^"]*)"' % s, ttl)[1]) for i, s in enumerate(face))
    (BUNDLE / f"{folder}.ttl").write_text(f"""@prefix lv2:    <http://lv2plug.in/ns/lv2core#> .
@prefix modgui: <http://moddevices.com/ns/modgui#> .

<{uri}>
    modgui:gui [
        modgui:resourcesDirectory <{folder}> ;
        modgui:iconTemplate <{folder}/icon-{file}.html> ;
        modgui:stylesheet <{folder}/stylesheet-{file}.css> ;
        modgui:javascript <{folder}/script-{file}.js> ;
        modgui:screenshot <{folder}/screenshot-{file}.png> ;
        modgui:thumbnail <{folder}/thumbnail-{file}.png> ;
        modgui:documentation <{folder}/manual.pdf> ;
        modgui:brand "guky667" ;
        modgui:label "Surge {title}" ;
        modgui:monitoredOutputs [ lv2:symbol "load" ] , [ lv2:symbol "seq_position" ] , [ lv2:symbol "motion_found" ] , [ lv2:symbol "motion_moves" ] , [ lv2:symbol "tempo" ] ;
        modgui:port
{ports} ;
    ] .
""")
    shot = out / f"screenshot-{file}.png"      # from tools/face_test.js
    if shot.exists():
        im = Image.open(shot).convert("RGBA")
        im.quantize(256, method=Image.Quantize.FASTOCTREE).save(shot)
        im.thumbnail((256, 64), Image.LANCZOS)
        im.save(out / f"thumbnail-{file}.png")


write("urn:guky667:surge-xt", "surge-xt", "modgui", "XT", everything,
      {"TABS": "", "PAGES": "", "LAYERS": LAYERS, "MUTES": mutes([("A", "a_mute_o%d"), ("B", "b_mute_o%d")])}, lambda s: s)

pages = sound_pages()
used = set(re.findall(r'(?:sx-say|mod-port-symbol)="([^"]+)"', pages))
small_ttl = (BUNDLE / "surge-xt-s.ttl").read_text()
# Everything but the macros and the volume, which have their knobs below, is on those pages.
sounds = set(re.findall(r'^\d{1,3},(\w+),', (BUNDLE / "parameters-s.csv").read_text(), re.M))
assert used == {s for s in sounds if not s.startswith("macro") and s != "volume"}, used ^ sounds
write("urn:guky667:surge-xt-s", "surge-xt-s", "modgui-s", "XT-S", (BUNDLE / "patches-s.txt").read_text().splitlines(),
      {"TABS": '<div sx-tab="sound">Oscillators + filters</div><div sx-tab="lfo">LFOs + effects</div>', "PAGES": pages, "LAYERS": "", "MUTES": mutes([("", "osc%d_mute")])},
      lambda s: s.replace("/*SOUND*/{ ports: {} }", sound_data(small_ttl)))
