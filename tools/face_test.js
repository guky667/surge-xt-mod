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
    else if (el.is('.sx-knob')) el.css('background-position', (p.symbol === 'volume' ? -56 : Math.round(p.value * -64)) * 52 + 'px 0');
});
icon.find('[mod-role=bypass]').addClass('off');
</script>`;
const tmp = root + '/work/face.html';
fs.writeFileSync(tmp, page);

let fails = 0;
const check = (ok, what) => { fails += !ok; console.log(ok ? 'ok   ' : 'FAIL ', what); };

(async () => {
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 820, height: 540 }, hasTouch: true });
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
    check(await sent(['max_notes=1', 'max_notes=2', 'max_unison=0']) && await text('[sx-show=max_notes]') === '2', 'steppers');
    await p.click('[sx-panic]'); await p.waitForTimeout(300);
    check(await sent(['panic=1', 'panic=0']), 'PANIC presses and releases');
    await p.tap('[sx-panic]'); await p.waitForTimeout(300);
    check(await sent(['panic=1', 'panic=0']), 'PANIC by touch fires once');
    await p.evaluate(`[['patch', ${i}], ['layer', 0], ['max_notes', 0], ['load', 42]].forEach(function (c) { send({type: 'change', symbol: c[0], value: c[1]}); })`);
    check(await text('.sx-now strong') === 'JX-10 Double Brass' && await text('.sx-load em') === '42%' && await sent([]), 'follows changes from outside');
    check(await p.evaluate(() => { const l = document.querySelector('.sx-list'), s = l.querySelector('.sel'); return s.offsetTop >= l.scrollTop && s.offsetTop + 22 <= l.scrollTop + l.clientHeight; }), 'scrolls to the loaded patch');
    check(await p.evaluate(() => [...document.querySelectorAll('.mod-pedal, .sx-side')].every(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)), 'nothing spills out');
    check(!errors.length, 'no script errors ' + errors);
    await p.mouse.move(0, 0);
    await p.locator('.mod-pedal').screenshot({ path: gui + '/screenshot-surge-xt.png', omitBackground: true });
    await b.close();
    console.log(fails, 'failed');
    process.exit(fails ? 1 : 0);
})();
