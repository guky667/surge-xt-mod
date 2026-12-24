// Drives the face like a user in Chromium, then takes its pictures (tools/face.py makes the thumbnail).
// Usage: node face_test.js <mod-ui checkout>. Needs playwright.
const fs = require('fs'), path = require('path'), url = require('url');
const { chromium } = require('playwright');

const root = path.dirname(__dirname), bundle = root + '/surge-xt.lv2', gui = bundle + '/modgui';
const uri = p => url.pathToFileURL(path.resolve(p)).href, read = p => fs.readFileSync(p, 'utf8');
const ui = uri(process.argv[2]) + '/html';
/* The face as a web page, with a stand-in for mod-ui. */
const ports = [...read(`${bundle}/surge-xt.ttl`).matchAll(/lv2:symbol "([^"]+)" ;.*?lv2:default ([-0-9.]+) ; lv2:minimum ([-0-9.]+) ; lv2:maximum ([-0-9.]+)/g)]
    .map(m => ({ symbol: m[1], value: +m[2], min: +m[3], max: +m[4] }));
const makePage = () => {
    const html = read(gui + '/icon-surge-xt.html').replace(/\{\{#.*?\}\}.*?\{\{\/.*?\}\}/gs, '').replace('{{{cns}}}', '_test');   // MOD renames the face like this
    const css = read(gui + '/stylesheet-surge-xt.css').replaceAll('{{{cns}}}', '_test').replaceAll('{{{ns}}}', '').replaceAll('/resources/', uri(gui) + '/');
    const page = `<meta charset=utf-8><link rel=stylesheet href="${ui}/fonts/cooper/stylesheet.css">
<style>* {font-family:'cooper hewitt',sans-serif!important} body{margin:20px;background:transparent} ${css}</style>${html}
<script src="${ui}/js/lib/jquery-1.9.1.min.js"></script><script>
var log = [], data = {}, icon = jQuery('.mod-pedal'), ports = ${JSON.stringify(ports)};
var funcs = {set_port_value: function (s, v) { log.push(s + '=' + v); }};
var face = ${read(gui + '/script-surge-xt.js')};
var send = function (e) { e.icon = icon; e.data = data; face(e, funcs); };
send({type: 'start', ports: ports});
ports.forEach(function (p) {
    var el = icon.find('[mod-port-symbol=' + p.symbol + ']');
    if (el.is('[mod-widget=switch]')) el.addClass(p.value ? 'on' : 'off');
    else if (el.is('.sx-knob')) el.css('background-position', Math.round((p.value - p.min) / (p.max - p.min) * -64) * el.height() + 'px 0');
});
icon.find('[mod-role=bypass]').addClass('off');
</script>`;
    const tmp = `${root}/work/face.html`;
    fs.writeFileSync(tmp, page);
    return { html, address: uri(tmp) };
};
const { html, address } = makePage();

let fails = 0;
const check = (ok, what) => { fails += !ok; console.log(ok ? 'ok   ' : 'FAIL ', what); };

(async () => {
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 1800, height: 1700 }, hasTouch: true });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(address);
    // What the face sent since the last look, without the notes it lets you hear
    const sent = async want => (await p.evaluate("log.splice(0).filter(l => !/audition/.test(l)).join()")) === want.join();
    const text = s => p.innerText(s), count = s => p.locator(s).count();
    const names = read(root + '/surge-xt.lv2/patches.txt').trim().split('\n');

    check(await text('.sx-now strong') === 'Init Saw', 'shows the default patch');
    check(await count('.sx-cats div') === new Set(names.map(n => n.split('/')[0])).size, 'lists every category');
    await p.click(".sx-cats div:text-is('Brass')");
    await p.click(".sx-list div:has-text('JX-10 Double Brass')");
    const i = names.indexOf('Brass/JX-10 Double Brass');
    check(await sent([`patch=${i}`]) && await text('.sx-now strong') === 'JX-10 Double Brass', 'clicking a patch loads it');
    await p.click("[sx-go='1']");
    check(await sent([`patch=${i + 1}`]), 'next patch');
    await p.click("[sx-go='-1']"); await p.click("[sx-go='-1']");
    check(await sent([`patch=${i}`, `patch=${i - 1}`]), 'previous patch');
    await p.fill('.sx-search', 'korg tri');
    check(await count('.sx-list div') === 1, 'search finds a patch');
    await p.click('.sx-list div');
    check(await sent([`patch=${names.indexOf('Polysynths/Korg Triton')}`]), 'a search result loads');
    await p.click(".sx-cats div:text-is('Pads')");
    check(await p.inputValue('.sx-search') === '' && await count('.sx-list div') === names.filter(n => n.startsWith('Pads/')).length, 'a category clears the search');
    await p.click("[sx-set=layer][sx-value='1']");
    check(await sent(['layer=1']) && await text('[sx-set=layer].sel') === 'A only', 'layer buttons');
    await p.click("[sx-step=max_notes][sx-by='1']"); await p.click("[sx-step=max_notes][sx-by='1']");
    await p.click("[sx-step=max_unison][sx-by='-1']");
    check(await sent(['max_notes=1', 'max_notes=2']) && await text('[sx-show=max_notes]') === '2', 'steppers');
    await p.click('[sx-fire=panic]'); await p.waitForTimeout(300);
    check(await sent(['panic=1', 'panic=0']), 'PANIC presses and releases');
    await p.tap('[sx-fire=panic]'); await p.waitForTimeout(300);
    check(await sent(['panic=1', 'panic=0']), 'PANIC by touch fires once');
    await p.evaluate(`[['patch', ${i}], ['layer', 0], ['max_notes', 0], ['load', 42]].forEach(function (c) { send({type: 'change', symbol: c[0], value: c[1]}); })`);
    check(await text('.sx-now strong') === 'JX-10 Double Brass' && await text('.sx-load em') === '42%' && await sent([]), 'follows changes from outside');
    // The step pages. A mouse press right after a touch would be taken for its echo, so wait.
    await p.waitForTimeout(1000);
    const bar = async (box, i, up) => { const r = await p.locator(`[sx-bars=${box}]`).boundingBox(); return [r.x + r.width * (i - .5) / 64, r.y + r.height * (1 - up) / 2]; };
    const change = list => p.evaluate(l => l.forEach(c => send({ type: 'change', symbol: c[0], value: c[1] })), list);
    await p.click('[sx-tab=seq]');
    check(await p.isVisible('[sx-bars=seq_step]') && !await p.isVisible('.sx-list'), 'the Sequencer tab opens');
    await p.click('[sx-toggle=seq_run]'); await p.click('[sx-toggle=seq_hold]'); await p.click('[sx-toggle=seq_hold]');
    check(await sent(['seq_run=1', 'seq_hold=1', 'seq_hold=0']), 'Play and Hold toggle');
    const head = box => p.evaluate(b => { const h = document.querySelector(`[sx-bars=${b}] .sx-head`), r = h.getBoundingClientRect(); return r.width ? Math.round((r.left - h.parentNode.getBoundingClientRect().left) / r.width) + 1 : 0; }, box);
    const semis = n => n / 24 * .94;
    await p.mouse.move(...await bar('seq_step', 1, semis(12))); await p.mouse.down(); await p.mouse.move(...await bar('seq_step', 2, semis(-12))); await p.mouse.up(); await p.mouse.move(...await bar('seq_step', 4, 1));
    check(await sent(['seq_step1=12', 'seq_step2=-12']), 'dragging across the bars draws notes, and stops on release');
    // Hearing the steps: on press, along a drag, off on release; ties and rests are silent
    const heard = async () => { await p.waitForTimeout(250); return p.evaluate("log.splice(0).filter(l => /audition/.test(l)).map(l => l.split('=')[1]).join()"); };
    await heard();
    await p.mouse.move(...await bar('seq_step', 1, semis(12))); await p.mouse.down(); await p.waitForTimeout(400);
    const holding = await heard();
    await p.mouse.move(...await bar('seq_step', 2, semis(-12))); await p.mouse.up();
    check(holding === '12' && await heard() === '-12,-25', 'a step sounds while you hold it');
    await p.click('[sx-fire=seq_up]'); await p.waitForTimeout(250); await p.click('[sx-fire=seq_down]'); await p.waitForTimeout(250);
    check(await sent(['seq_up=1', 'seq_up=0', 'seq_down=1', 'seq_down=0']), 'the sequence moves up and down');
    const cell = (v, n) => `[sx-kinds=${v}]>div:nth-child(${n})`;
    for (let n = 0; n < 3; ++n) await p.click(cell('seq_step', 1));
    check(await sent(['seq_step1=25', 'seq_step1=-25', 'seq_step1=0']), 'note, tie, rest');
    await p.click(cell('seq2_step', 1)); await p.mouse.move(...await bar('seq_step', 2, semis(-7))); await p.mouse.down(); await p.mouse.up();
    check(await sent(['seq2_step1=7', 'seq2_step2=-7']) && await text('[sx-voice].sel') === '2', 'the second voice starts a fifth up, and is then the one to draw');
    await p.hover(cell('seq2_step', 3)); await p.mouse.down(); await p.hover(cell('seq2_step', 4)); await p.hover(cell('seq2_step', 6)); await p.mouse.up();
    check(await sent(['seq2_step3=19', 'seq2_step4=7', 'seq2_step6=14']), 'dragging over the numbers fills several');
    await p.click('.sx-clear'); await p.waitForTimeout(250);
    check(await sent(['seq_clear2=1', 'seq_clear2=0']) && await text(cell('seq2_step', 1)) === '\u00b7' && await text(cell('seq_step', 2)) === '-12', 'Clear empties the voice being drawn');
    await p.click('[sx-voice="1"]');
    await change([1, 3, 6, 7, 9, 11, 14, 15].map(n => ['seq2_step' + n, 7]).concat([['seq2_step4', 25], ['seq2_step2', -5], ['seq2_step12', 25], ['seq2_step16', 14]]));
    check(await p.evaluate(() => { const t = n => document.querySelector(`.sx-notes>div:nth-child(${n}) .v2`); return t(3).style.top === t(4).style.top && t(4).classList.contains('tie'); }), 'a tie stays at its pitch');
    await p.click("[sx-step=seq_rate][sx-by='1']"); await p.click("[sx-step=seq_gate][sx-by='-5']"); await p.click("[sx-step=seq_length][sx-by='1']");
    check(await sent(['seq_rate=6', 'seq_gate=45', 'seq_length=17']) && await text('[sx-show=seq_rate]') === '1/16T', 'speed, gate and length');
    await change([['tempo', 97.5]]);
    check(await text('[sx-bpm]') === 'Board 97.5', "shows the pedalboard's tempo");
    await p.click("[sx-step=seq_bpm][sx-by='1']"); await p.click('[sx-bpm]'); await p.click('[sx-bpm]');
    check(await sent(['seq_bpm=99', 'seq_bpm=0', 'seq_bpm=98']) && await text('[sx-bpm]') === '98', 'and one of its own');
    await change([['seq_bpm', 120], ['tempo', 120], ['seq_rate', 5], ['seq_length', 16]]);
    // 1/16 at 120 BPM is 125 ms a step. Report it 0 to 90 ms late, and time what the face shows.
    const jitter = await p.evaluate(async () => {
        const h = document.querySelector('[sx-bars=seq_step] .sx-head'), seen = [], t0 = Date.now();
        new MutationObserver(() => { if (h.style.transform !== seen.last) { seen.last = h.style.transform; seen.push(Date.now()); } }).observe(h, { attributes: true });
        for (let k = 0; k < 24; ++k) setTimeout(() => send({ type: 'change', symbol: 'seq_position', value: k % 16 + 1 }), k * 125 + [70, 0, 90, 30, 60][k % 5]);
        await new Promise(r => setTimeout(r, 3100));
        const gaps = seen.slice(4).map((t, i, a) => i ? t - a[i - 1] : 125);
        return { steps: seen.length, worst: Math.max(...gaps.map(g => Math.abs(g - 125))) };
    });
    check(jitter.steps >= 23 && jitter.steps <= 27 && jitter.worst < 45, 'the playing step moves evenly, though reports come late ' + JSON.stringify(jitter));
    await change([['seq_position', 0]]);
    check(await head('seq_step') === 0, 'and goes away when it stops');
    await change([['seq_direction', 3], ['seq_rate', 6]]);
    await change([['seq_position', 3], ['seq_length', 12]]);
    check(await head('seq_step') === 3 && await count('[sx-bars=seq_step] .out') === 52, 'shows the playing step and the length');
    await p.mouse.move(...await bar('seq_step', 64, semis(12))); await p.mouse.down(); await p.mouse.up();
    check(await sent(['seq_step64=12']), 'all 64 steps are there to draw');
    const plus = await p.locator("[sx-step=seq_length][sx-by='1']").boundingBox();
    await p.mouse.move(plus.x + 5, plus.y + 5); await p.mouse.down(); await p.waitForTimeout(3600); await p.mouse.up();
    check(await text('[sx-show=seq_length]') === '64', 'plus repeats while held, up to the limit');
    await p.evaluate(() => { log.length = 0; });
    await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-seq.png', omitBackground: true });
    await p.click('[sx-tab=motion]');
    await p.click('[sx-fire=motion_pitch]'); await p.waitForTimeout(250);
    check(await sent(['motion_pitch=1', 'motion_pitch=0']), 'adding a motion sequence');
    await change([['motion_found', (1 << 5) + (1 << 13)], ['motion', 6], ['motion_moves', 2], ...Array.from({ length: 64 }, (_, i) => [1, -.25, .25, -.5, 1, 0, .5, -.5][i % 8]).map((v, i) => ['motion_step' + (i + 1), v])]);
    check(await count('[sx-lane]') === 2 && await text('[sx-lane].sel') === 'A6', 'shows the sequences found');
    await p.mouse.move(...await bar('motion_step', 9, .52)); await p.mouse.down(); await p.mouse.up();
    check(await sent(['motion_step9=0.5']), 'pitch steps snap to semitones');
    check(await text('[sx-show=motion_length]') === 'Seq' && await head('motion_step') === 3, 'modulation follows the sequencer and shows its step');
    await p.click("[sx-step=motion_length][sx-by='1']"); await p.click("[sx-step=motion_length][sx-by='-1']");
    check(await sent(['motion_length=1', 'motion_length=0']), 'its length can be set, and go back to Seq');
    await p.click('[sx-lane="14"]');
    check(await sent(['motion=14']), 'switching sequence');
    await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-motion.png', omitBackground: true });
    await p.click('[sx-tab=patches]');
    check(await p.evaluate(() => { const l = document.querySelector('.sx-list'), s = l.querySelector('.sel'); return s.offsetTop >= l.scrollTop && s.offsetTop + 28 <= l.scrollTop + l.clientHeight; }), 'scrolls to the loaded patch');
    check(await p.evaluate(() => [...document.querySelectorAll('.mod-pedal, .sx-side')].every(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)), 'nothing spills out ' + await p.evaluate(() => [...document.querySelectorAll('.mod-pedal, .sx-side')].map(e => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight])));
    check(!errors.length, 'no script errors ' + errors);
    // The velocity slider, and what the patch plays by itself
    await p.evaluate('log.splice(0)');
    const slide = await p.locator('[sx-slide]').boundingBox();
    await p.mouse.move(slide.x + slide.width / 2, slide.y + 15); await p.mouse.down(); await p.mouse.move(slide.x + slide.width + 50, slide.y + 15); await p.mouse.up();
    check(/^fixed_velocity=6[34],.*fixed_velocity=127$/.test((await p.evaluate('log.splice(0).join()')).replace(/^((?!fixed).)*?,(?=fixed)/, '')) && await text('.sx-vel em') === 'MAX', 'the velocity slider goes up to MAX');
    await p.mouse.move(slide.x + 40, slide.y + 15); await p.mouse.down(); await p.mouse.move(slide.x - 9, slide.y + 15); await p.mouse.up();
    check(/fixed_velocity=0$/.test(await p.evaluate('log.splice(0).join()')) && await text('.sx-vel em') === 'Dynamic', 'and down to Dynamic');
    const offer = () => p.evaluate(() => [...document.querySelectorAll('.sx-own, .sx-own *')].filter(e => e.offsetWidth).map(e => e.children.length ? 'box' : e.innerText).join('|'));
    await p.click('[sx-tab=seq]'); await change([['patch_has', 0]]);
    check(await offer() === '', 'no offer without notes in the patch');
    await change([['patch_has', 3]]);
    check(/plays its own notes.*Edit them here.*Strip/.test(await offer()), 'a patch with notes offers them');
    await p.click('[sx-fire=seq_from_patch]'); await p.waitForTimeout(250); await p.click('[sx-fire=patch_strip]'); await p.waitForTimeout(250);
    check(await sent(['seq_from_patch=1', 'seq_from_patch=0', 'patch_strip=1', 'patch_strip=0']), 'and both buttons work');
    await p.mouse.move(0, 0); await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-own.png' });
    await change([['patch_has', 2]]);
    check(/modulation steps/.test(await offer()) && !/Edit/.test(await offer()), 'steps without notes can only go');
    await change([['patch_has', 0]]); await p.click('[sx-tab=patches]');
    // The sound pages, which make the face taller
    const known = new Set([...read(bundle + '/surge-xt.ttl').matchAll(/lv2:symbol "([^"]+)"/g)].map(m => m[1]));
    const used = await p.evaluate(() => ['mod-port-symbol', 'sx-say', 'sx-step', 'sx-pick', 'sx-show', 'sx-toggle', 'sx-fire'].flatMap(a => [...document.querySelectorAll(`[${a}]`)].map(e => e.getAttribute(a))));
    check(used.length > 500 && used.every(u => known.has(u)), 'every control on it exists ' + used.filter(u => !known.has(u)));
    const said = { a_filter1_cutoff: 12, a_env1_attack: -3, a_osc1_pitch: -1.5, a_filter2_envmod: 24, a_ws_drive: 6, a_level_o1: .8 };
    await change(Object.entries(said));
    const words = (await p.evaluate(l => l.map(s => document.querySelector(`[sx-say=${s}]`).textContent), Object.keys(said))).join('|');
    check(words === '880 Hz|125 ms|-1.50 st|+24 st|6.0 dB|80%', 'values read in real units ' + words);
    await change(Object.keys(said).map(s => [s, ports.find(q => q.symbol === s).value]));
    const tall = () => p.evaluate(() => document.querySelector('.mod-pedal').offsetHeight);
    const inside = () => p.evaluate(() => [...document.querySelectorAll('.sx-page.sel .sx-panel, .sx-page.sel .sx-cell:not(.none), .sx-page.sel .sx-cell:not(.none) span, .sx-page.sel .sx-panel .sx-row>*, .sx-page.sel .sx-panel h6')]
        .filter(e => { const r = e.getBoundingClientRect(), q = e.closest('.sx-panel').getBoundingClientRect(), t = document.createRange(); if (!r.width) return false; t.selectNodeContents(e); const w = t.getBoundingClientRect(); return r.right > q.right + 1 || r.bottom > q.bottom + 1 || (!e.matches('.sx-pick, .sx-panel, .sx-head2') && w.width > r.width + 5); }).map(e => (e.className || e.tagName) + ':' + e.innerText));
    const before = await tall();
    for (const x of ['a', 'b']) {
        await p.click(`[sx-tab=layer-${x}]`);
        const other = x === 'a' ? 'b' : 'a';
        check(await tall() > 1500 && !await count(`.sx-page.sel [mod-port-symbol^=${other}_], .sx-page.sel [sx-pick^=${other}_]`), `layer ${x} opens on a taller face`);
        await change([['scenemode', 0], ['scene_active', 0], ['layer', 0]]);
        check(await text('.sx-silent') === (x === 'a' ? '' : 'Layer B is silent: Layers is on Single. Choose Dual to hear both'), `layer ${x} says when it's silent`);
        await change([['scenemode', 2]]);
        check(await text('.sx-silent') === '', 'and not in Dual');
        await change([['layer', x === 'a' ? 2 : 1]]);
        check(/Lighten plays only/.test(await text('.sx-silent')), 'nor when Lighten leaves it out');
        await change([['layer', 0], ['scenemode', 0]]);
        const over = await inside(); check(!over.length, 'nothing spills out ' + over);
    }
    await p.click('[sx-pick=b_filter1_type]'); await p.mouse.click(5, 5);
    check(!await count('.sx-menu.open') && await sent([]), 'pressing elsewhere closes the list');
    await p.click('[sx-pick=b_lfo9_to]'); await p.click(".sx-page.sel .sx-menu div:text-is('Pan')");
    check(await sent(['b_lfo9_to=13']) && await text('.sx-page.sel [sx-say=b_lfo9_to]') === 'Pan', 'the last LFOs get a target, from a list that fits');
    await p.click('[sx-pick=b_osc2_type]'); await p.click(".sx-page.sel .sx-menu div:text-is('String')");
    check(await sent(['b_osc2_type=9']) && await p.evaluate(() => ['a', 'b'].map(x => document.querySelector(`[sx-name=${x}_osc2_param0]`).innerText || document.querySelector(`[sx-name=${x}_osc2_param0]`).textContent).join()) === 'Shape,Exciter', 'names follow the type, in that layer only');
    await p.click('[sx-tab=effects]');
    const empty = await tall();
    await p.click('[sx-pick=fx5_type]'); await p.click(".sx-page.sel .sx-menu div:text-is('Delay')");
    check(await sent(['fx5_type=1']) && await tall() > empty && await text('[sx-name=fx5_p2]') === 'Feedback', 'an effect unfolds its knobs');
    await p.click('[sx-bit="4"]'); await p.click('[sx-bit="4"]');
    check(await sent(['fx_disable=16', 'fx_disable=0']), 'and has a switch');
    await change([['fx1_type', 5], ['fx6_type', 11], ['fx7_type', 9]]);
    let out = await inside(); check(!out.length, 'nothing spills out ' + out);
    await p.mouse.move(0, 0);
    const place = () => p.evaluate(() => ports.forEach(q => { const v = data.values[q.symbol]; jQuery('.sx-knob[mod-port-symbol=' + q.symbol + ']').each(function () { jQuery(this).css('background-position', Math.round((v - q.min) / (q.max - q.min) * -64) * jQuery(this).height() + 'px 0'); }); }));
    await change([['fx5_p0', .5], ['fx5_p1', .6], ['fx5_p2', .4], ['fx5_p10', .3], ['fx6_p1', .4], ['fx6_p2', .55], ['fx6_p9', .3], ['fx1_p4', .6], ['fx1_p10', .5], ['fx7_p1', .3], ['fx7_p2', .4], ['fx7_p6', .5]]); await place();
    await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-effects.png', omitBackground: true });
    await change([['a_osc2_type', 9], ['a_osc3_type', 2], ['a_filter1_type', 2], ['a_filter1_resonance', .35], ['a_lfo2_to', 9], ['a_lfo2_rate', 2]]); await place();
    await p.click('[sx-tab=layer-a]'); await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-layer.png', omitBackground: true });
    await p.click('[sx-tab=patches]');
    check(await tall() === before && before === 644, 'the other tabs keep their size');
    // mod-ui's performance view adds a second copy of the face, which it only wires partly
    await p.evaluate(h => { icon.attr('mod-instance', '/graph/x'); jQuery('<div class="mod-pedal-performance" mod-instance="/graph/x">').html(h).appendTo('body'); }, html);
    await p.waitForTimeout(700);
    check(await text('.mod-pedal-performance .sx-now strong') === 'JX-10 Double Brass' && await count('.mod-pedal-performance .sx-list div') === 11, 'a performance view copy is filled in');
    await p.evaluate(() => jQuery('.mod-pedal-performance [sx-go="1"]').trigger('mousedown'));
    check(await sent([`patch=${i + 1}`]) && await p.locator('.sx-now strong').first().innerText() !== 'JX-10 Double Brass', 'and its buttons work');
    await p.evaluate(i => { jQuery('.mod-pedal-performance').remove(); send({ type: 'change', symbol: 'patch', value: i }); }, i);
    await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-patches.png', omitBackground: true });
    check(!errors.length, 'no script errors ' + errors);
    // The Store and the pedalboard's plugin bar show a simple picture
    await p.setContent('<body style="margin:0;background:transparent">' + read(root + '/src/face/picture.svg'));
    await p.locator('svg').screenshot({ path: gui + '/screenshot-surge-xt.png', omitBackground: true });
    await b.close();
    console.log(fails, 'failed');
    process.exit(fails ? 1 : 0);
})();
