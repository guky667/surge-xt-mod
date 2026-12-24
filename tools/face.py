"""Writes the face into the bundle from src/face, the patch list and tools/weights.csv. Needs
Pillow. Run it again after tools/face_test.js, to make the thumbnail."""
import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "surge-xt.lv2"

# The most of a Dwarf's audio time that a patch needs with four notes, in %, where the dots change colour.
# MOD's interface and the system need about 10% more, and pops start near 80% in total. The estimates can be 12% too low.
LIMITS = (40, 55, 65)
weights = dict(l.split(",", 2)[:0:-1] for l in (ROOT / "tools/weights.csv").read_text(encoding="utf-8").splitlines()[2:])
everything = (BUNDLE / "patches.txt").read_text().splitlines()
assert set(weights) == set(everything)


def read(name):
    return (ROOT / "src/face" / name).read_text()


def bank(patches):
    groups = []
    for path in patches:
        cat, name = path.split("/", 1)
        if not groups or groups[-1][0] != cat:
            groups.append([cat, []])
        groups[-1][1].append(name + str(sum(float(weights[path]) >= x for x in LIMITS)))
    return json.dumps([[c, "|".join(n)] for c, n in groups], ensure_ascii=False, separators=(",", ":"))


def mute(symbol, label=""):
    cls = "" if label else ' class="sx-mute"'
    return f'<div{cls} mod-role="input-control-port" mod-widget="switch" mod-port-symbol="{symbol}">{label}</div>'


def mutes():
    """Each layer's three oscillators"""
    return "".join(f'      <div class="sx-row sx-osc"><b>{x.upper()}</b>' + "".join(mute(f"{x}_mute_o{i}", i) for i in (1, 2, 3)) + "</div>\n" for x in "ab")


# The pages with the sound controls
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


def panel(column, row, *parts, cls=""):
    left, width = column
    return f'    <div class="sx-panel{cls}" style="left:{left}px;top:{10 + 106 * row}px;width:{width}px">{"".join(parts)}</div>\n'


def page(name, *panels, rows=0):
    """A page of 106 px rows. With a number of rows, the face grows to fit it."""
    start = f'<div class="sx-page tall" sx-page="{name}" style="height:{106 * rows + 10}px">' if rows else f'<div class="sx-page" sx-page="{name}">'
    return f"  {start}\n" + "".join(panels) + '    <div class="sx-menu"></div>\n  </div>\n'


def corner(symbol, extra=""):
    return mute(symbol).replace('class="sx-mute"', f'class="sx-mute sx-corner{extra}"')


def flags(*rows):
    """Small buttons that light up when on, a few per row."""
    return '<div class="sx-flagbox">' + "".join(
        '<div class="sx-row sx-flags">' + "".join(mute(s, name) for s, name in row) + "</div>" if isinstance(row, list) else f'<div class="sx-row">{row}</div>'
        for row in rows) + "</div>"


def octave(symbol):
    return (f'<p>Octave</p><div sx-step="{symbol}" sx-by="-1">&minus;</div><span sx-say="{symbol}"></span><div sx-step="{symbol}" sx-by="1">+</div>')


def layer_page(x):
    """Everything of layer a or b."""
    p, left, right, half = [], (20, 960), (990, 710), [(20, 830), (870, 830)]
    s = lambda name: f"{x}_{name}"
    p.append(panel((20, 830), 0, head("Layers", pick("scenemode"), pick("scene_active")), count("splitkey", "Split key"), count("polylimit", "Voices"),
                   head("Character", pick("character")), head("Keytrack root", f'<div sx-step="{s("ktrkroot")}" sx-by="-1">&minus;</div><span sx-say="{s("ktrkroot")}"></span><div sx-step="{s("ktrkroot")}" sx-by="1">+</div>')))
    p.append(panel((870, 830), 0, head(f"Layer {x.upper()} keys", pick(s("polymode"))), count(s("octave"), "Octave"), count(s("pbrange_up"), "Bend up"), count(s("pbrange_dn"), "Bend down"),
                   knob(s("pitch"), "Pitch"), knob(s("portamento"), "Glide"), knob(s("drift"), "Drift")))
    for i in (1, 2, 3):
        o = s(f"osc{i}_")
        p.append(panel(left, i, head(f"{x.upper()} osc {i}", pick(o + "type"), octave(o + "octave")), corner(s(f"mute_o{i}")),
                       flags([(s(f"solo_o{i}"), "Solo")], [(o + "keytrack", "Keytrack"), (o + "retrigger", "Retrig")], pick(s(f"route_o{i}"))),
                       knob(o + "pitch", "Pitch"), *(knob(f"{o}param{k}", "") for k in range(7)), knob(s(f"level_o{i}"), "Level")))
    for i in (1, 2):
        f, e = s(f"filter{i}_"), s(f"env{i}_")
        p.append(panel((990, 404), i, head(f"{x.upper()} filter {i}", pick(f + "type"), f'<p>Subtype</p><div sx-step="{f}subtype" sx-by="-1">&minus;</div><span sx-say="{f}subtype"></span><div sx-step="{f}subtype" sx-by="1">+</div>'),
                       knob(f + "cutoff", "Cutoff"), knob(f + "resonance", "Reso"), knob(f + "envmod", "Env"), knob(f + "keytrack", "Keytrack")))
        p.append(panel((1404, 296), i, f'<h6 class="sx-up">{"Amp" if i == 1 else "Filter"} env</h6>',
                       *(knob(e + n, n.capitalize()) for n in ("attack", "decay", "sustain", "release"))))
    p.append(panel(right, 3, head(f"{x.upper()} filter mix", pick(s("fb_config")), pick(s("ws_type"))), flags([(s("f2_cf_is_offset"), "F2 offset")], [(s("f2_link_resonance"), "Link reso")]),
                   knob(s("level_pfg"), "Gain in"), knob(s("f_balance"), "Balance"), knob(s("feedback"), "Feedback"), knob(s("ws_drive"), "Drive"), knob(s("lowcut"), "Low cut")))
    places = [(20, 410), (440, 330), (780, 330)]
    for place, name, title in zip(places, ("noise", "ring12", "ring23"), ("Noise", "Ring 1x2", "Ring 2x3")):
        p.append(panel(place, 4, f'<div class="sx-ons"><h6>{title}</h6>{mute(s("mute_" + name))}</div>', flags([(s("solo_" + name), "Solo")], pick(s("route_" + name))),
                       knob(s("level_" + name), "Level"), *([knob(s("noisecol"), "Color")] if name == "noise" else [])))
    p.append(panel((1120, 580), 4, head("FM routing", pick(s("fm_switch"))), knob(s("fm_depth"), "Depth"), knob(s("vca_level"), "Amp gain"), knob(s("vca_velsense"), "Velocity")))
    p.append(panel((20, 830), 5, '<h6 class="sx-up">Out</h6>', knob(s("volume"), "Volume"), knob(s("pan"), "Pan"), knob(s("pan2"), "Width"), *(knob(s(f"send_fx_{i}"), f"Send {i}") for i in range(1, 5))))
    for i in (1, 2):
        e = s(f"env{i}_")
        p.append(panel([(870, 405), (1295, 405)][i - 1], 5, head(f'{"Amp" if i == 1 else "Filter"} env curves', "<p>Mode</p>" + pick(e + "mode") + "<p>Attack</p>" + pick(e + "attack_shape"),
                       "<p>Decay</p>" + pick(e + "decay_shape") + "<p>Release</p>" + pick(e + "release_shape"), wide=True), cls=" sx-curves"))
    for i in range(12):
        l = s(f"lfo{i}_")
        title = x.upper() + (f" LFO {i + 1}" if i < 6 else f" scene LFO {i - 5}")
        p.append(panel(half[i % 2], 6 + i // 2, head(title, pick(l + "shape") + pick(l + "trigmode"), "<p>Moves</p>" + pick(l + "to"), wide=True), corner(l + "unipolar", " uni"),
                       *(knob(l + n, t) for n, t in (("rate", "Rate"), ("magnitude", "Amount"), ("phase", "Phase"), ("deform", "Deform"), ("delay", "Delay"), ("attack", "Attack"),
                                                     ("hold", "Hold"), ("decay", "Decay"), ("sustain", "Sustain"), ("release", "Release"))), cls=" sx-tight"))
    return page("layer-" + x, *p, rows=12)


def effects_page():
    """All 16 slots: the layers' own on the left, the ones they share on the right."""
    columns = [[("Layer A", (1, 2, 9, 10)), ("Layer B", (3, 4, 11, 12))], [("Send", (5, 6, 13, 14)), ("Global", (7, 8, 15, 16))]]
    slots = ""
    for column in columns:
        slots += "    <div>\n"
        for chain, numbers in column:
            for i, n in enumerate(numbers, 1):
                fx = f"fx{n}_type"
                slots += (f'    <div class="sx-panel">{head(f"{chain} {i}", pick(fx))}<div class="sx-mute sx-corner" sx-bit="{n - 1}" sx-with="{fx}" title="Switches this effect on or off"></div>'
                          f'<div class="sx-grid" sx-with="{fx}">' + "".join(knob(f"fx{n}_p{k}", "") for k in range(12)) + "</div></div>\n")
        slots += "    </div>\n"
    returns = panel((20, 1680), 0, head("Effect chains", pick("fx_bypass")), *(knob(f"volume_FX{i}", f"Send {i} return") for i in range(1, 5)))
    return ('  <div class="sx-page tall" sx-page="effects">\n    <div class="sx-group" style="height:110px">\n' + returns
            + '    </div>\n    <div class="sx-slots">\n' + slots + '    </div>\n    <div class="sx-menu"></div>\n  </div>\n')


UNITS = [(r"octave$", "plus"), (r"splitkey|ktrkroot", "note"), (r"^bend|pbrange|polylimit|subtype", "whole"), (r"_pitch$", "pitch"), (r"envmod", "semitones"),
         (r"cutoff|lowcut", "hertz"), (r"_rate$", "rate"), (r"^glide|portamento|_fade$|_delay$", "off"), (r"_(attack|hold|decay|release)$", "time"), (r"send_fx", "percent")]


def sound_data(ttl, used):
    """Range, name, unit and choices of every sound control, for the script."""
    ports, lists = {}, []
    for part in ttl.split("lv2:port [")[1:]:
        symbol, name = re.search(r'lv2:symbol "([^"]+)" ; lv2:name "([^"]*)"', part).groups()
        if symbol not in used or "lv2:toggled" in part:
            continue
        lo, hi = (float(re.search(rf"lv2:{x}imum ([-0-9.]+)", part)[1]) for x in ("min", "max"))
        port = ports[symbol] = {"min": lo, "max": hi}
        if symbol == "scene_active":
            part += 'lv2:enumeration rdfs:label "Layer A" rdfs:label "Layer B"'
        if "lv2:enumeration" in part:
            choices = [re.findall(r'rdfs:label "([^"]*)"', part)]
            if symbol.endswith(("play_mode", "polymode")):
                choices.append(["Poly", "Mono", "Mono ST", "Mono FP", "Mono ST+FP", "Latch"])     # as on Surge's own buttons
            for key, choice in zip(("names", "said"), choices):
                if choice not in lists:
                    lists.append(choice)
                port[key] = lists.index(choice)
            port["name"] = name
        else:
            port["unit"] = next((u for pattern, u in UNITS if re.search(pattern, symbol)), "decibels" if hi > 1 or lo < -1 else "percent")
        if re.search(r"(osc|fx)\d+_type$", symbol):
            port["type"] = 1
        # Knobs that follow the type: a place in its parameters
        if m := re.fullmatch(r"((?:._)?(osc|fx)\d+_)(p|param)(\d*)", symbol):
            port.update({"of": m[1] + "type", "fx": 1} if m[2] == "fx" else {"of": m[1] + "type"})
            port["at"] = int(m[4])
    names = json.loads(read("names.json"))
    for row in names["osc"]:
        if row[0] == "Twist":   # the engine names only its first model's knobs; these are the hardware's
            row[2:6] = ["Harmonics", "Timbre", "Morph", "Aux mix"]
    return json.dumps({"ports": ports, "lists": lists, **names}, separators=(",", ":"))


def write():
    out = BUNDLE / "modgui"
    pages = layer_page("a") + layer_page("b") + effects_page()
    icon = read("icon.html").replace("@@PAGES@@", pages).replace("@@MUTES@@", mutes())
    ttl = (BUNDLE / "surge-xt.ttl").read_text()
    used = set(re.findall(r'(?:sx-say|mod-port-symbol)="([^"]+)"', pages))
    # Every sound control is on the pages, but for the macros and the volume, which have their knobs below.
    csv = (BUNDLE / "parameters.csv").read_text()
    sounds = {s for s in re.findall(r"^\d{1,3},(\w+),", csv, re.M) if not s.startswith("macro") and s not in ("volume", "fx_disable")}
    assert used == sounds, used ^ sounds
    (out / "script-surge-xt.js").write_text(read("script.js").replace("/*PATCHES*/[]", bank(everything)).replace("/*SOUND*/{ ports: {} }", sound_data(ttl, used)))
    (out / "icon-surge-xt.html").write_text(icon)
    (out / "stylesheet-surge-xt.css").write_text(read("style.css"))
    # The knob, 65 frames of 128 px, is the one RicocheT3K uses.
    (out / "knob.svg").write_text(read("knob.svg"))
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
        modgui:monitoredOutputs [ lv2:symbol "load" ] , [ lv2:symbol "seq_position" ] , [ lv2:symbol "motion_found" ] , [ lv2:symbol "motion_moves" ] , [ lv2:symbol "tempo" ] , [ lv2:symbol "patch_has" ] ;
        modgui:port
{ports} ;
    ] .
""")
    shot = out / "screenshot-surge-xt.png"      # from tools/face_test.js
    if shot.exists():
        im = Image.open(shot).convert("RGBA")
        im.quantize(256, method=Image.Quantize.FASTOCTREE).save(shot)
        im.thumbnail((256, 64), Image.LANCZOS)
        im.save(out / "thumbnail-surge-xt.png")


write()
