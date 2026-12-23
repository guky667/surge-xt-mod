// Drives the face like a user in Chromium, then takes its screenshot (tools/face.py makes the thumbnail).
// Usage: node face_test.js <mod-ui checkout>. Needs playwright.
const fs = require('fs'), path = require('path'), url = require('url');
const { chromium } = require('playwright');

const root = path.dirname(__dirname), gui = root + '/surge-xt.lv2/modgui';
const uri = p => url.pathToFileURL(path.resolve(p)).href, read = p => fs.readFileSync(p, 'utf8');
const ui = uri(process.argv[2]) + '/html';
const ports = [...read(root + '/surge-xt.lv2/surge-xt.ttl').matchAll(/lv2:symbol "([^"]+)" ;.*?lv2:default ([-0-9.]+)/g)]
    .map(m => ({ symbol: m[1], value: +m[2] }));
const html = read(gui + '/icon-surge-xt.html').replace(/\{\{#.*?\}\}.*?\{\{\/.*?\}\}/gs, '').replace('{{{cns}}}', '');
const css = read(gui + '/stylesheet-surge-xt.css').replaceAll('{{{cns}}}', '').replaceAll('{{{ns}}}', '').replaceAll('/resources/', uri(gui) + '/');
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
    else if (el.is('.sx-knob')) el.css('background-position', (p.symbol === 'volume' ? -56 : Math.round(p.value * -64)) * 56 + 'px 0');
});
icon.find('[mod-role=bypass]').addClass('off');
</script>`;
const tmp = root + '/work/face.html';
fs.writeFileSync(tmp, page);

let fails = 0;
const check = (ok, what) => { fails += !ok; console.log(ok ? 'ok   ' : 'FAIL ', what); };

(async () => {
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 1560, height: 600 }, hasTouch: true });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(uri(tmp));
    const sent = async want => (await p.evaluate('log.splice(0).join()')) === want.join();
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
    await p.mouse.move(...await bar('seq_step', 1, .5)); await p.mouse.down(); await p.mouse.move(...await bar('seq_step', 2, -.5)); await p.mouse.up(); await p.mouse.move(...await bar('seq_step', 4, 1));
    check(await sent(['seq_step1=12', 'seq_step2=-12']), 'dragging across the bars draws notes, and stops on release');
    for (let n = 0; n < 3; ++n) await p.click('[sx-kind="0"]');
    check(await sent(['seq_step1=-25', 'seq_step1=25', 'seq_step1=0']), 'note, rest, tie');
    await p.click("[sx-step=seq_rate][sx-by='1']"); await p.click("[sx-step=seq_gate][sx-by='-5']"); await p.click("[sx-step=seq_length][sx-by='1']");
    check(await sent(['seq_rate=6', 'seq_gate=45', 'seq_length=17']) && await text('[sx-show=seq_rate]') === '1/16T', 'speed, gate and length');
    await change([['seq_position', 3], ['seq_length', 12]]);
    check(await count('[sx-bars=seq_step] .now') === 1 && await count('[sx-bars=seq_step] .out') === 52, 'shows the playing step and the length');
    await p.mouse.move(...await bar('seq_step', 64, .5)); await p.mouse.down(); await p.mouse.up();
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
    check(await text('[sx-show=motion_length]') === 'Seq' && await count('[sx-bars=motion_step] .now') === 1, 'modulation follows the sequencer and shows its step');
    await p.click("[sx-step=motion_length][sx-by='1']"); await p.click("[sx-step=motion_length][sx-by='-1']");
    check(await sent(['motion_length=1', 'motion_length=0']), 'its length can be set, and go back to Seq');
    await p.click('[sx-lane="14"]');
    check(await sent(['motion=14']), 'switching sequence');
    await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: root + '/work/face-motion.png', omitBackground: true });
    await p.click('[sx-tab=patches]');
    check(await p.evaluate(() => { const l = document.querySelector('.sx-list'), s = l.querySelector('.sel'); return s.offsetTop >= l.scrollTop && s.offsetTop + 22 <= l.scrollTop + l.clientHeight; }), 'scrolls to the loaded patch');
    check(await p.evaluate(() => [...document.querySelectorAll('.mod-pedal, .sx-side')].every(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)), 'nothing spills out ' + await p.evaluate(() => [...document.querySelectorAll('.mod-pedal, .sx-side')].map(e => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight])));
    check(!errors.length, 'no script errors ' + errors);
    // mod-ui's performance view adds a second copy of the face, which it only wires partly
    await p.evaluate(h => { icon.attr('mod-instance', '/graph/x'); jQuery('<div class="mod-pedal-performance" mod-instance="/graph/x">').html(h).appendTo('body'); }, html);
    await p.waitForTimeout(700);
    check(await text('.mod-pedal-performance .sx-now strong') === 'JX-10 Double Brass' && await count('.mod-pedal-performance .sx-list div') === 11, 'a performance view copy is filled in');
    await p.evaluate(() => jQuery('.mod-pedal-performance [sx-go="1"]').trigger('mousedown'));
    check(await sent([`patch=${i + 1}`]) && await p.locator('.sx-now strong').first().innerText() !== 'JX-10 Double Brass', 'and its buttons work');
    await p.evaluate(i => { jQuery('.mod-pedal-performance').remove(); send({ type: 'change', symbol: 'patch', value: i }); }, i);
    await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: gui + '/screenshot-surge-xt.png', omitBackground: true });
    await b.close();
    console.log(fails, 'failed');
    process.exit(fails ? 1 : 0);
})();
