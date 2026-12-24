// Prints src/manual/manual.html to the bundle's manual.pdf, with the screenshots from tools/face_test.js.
// Usage: node manual.js. Needs playwright.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const root = path.dirname(__dirname);
const image = name => 'data:image/png;base64,' + fs.readFileSync(`${root}/work/${name}.png`, 'base64');
const images = { PATCHES: 'face-patches', LAYER: 'face-layer', EFFECTS: 'face-effects', SEQ: 'face-seq', MOD: 'face-motion' };

(async () => {
    let html = fs.readFileSync(root + '/src/manual/manual.html', 'utf8');
    for (const [key, name] of Object.entries(images)) html = html.replace(`@@${key}@@`, image(name));
    const b = await chromium.launch();
    const p = await b.newPage();
    await p.setContent(html);
    await p.pdf({ path: root + '/surge-xt.lv2/modgui/manual.pdf', format: 'A4', printBackground: true, margin: { top: '13mm', bottom: '12mm', left: '14mm', right: '14mm' } });
    await b.close();
})();
