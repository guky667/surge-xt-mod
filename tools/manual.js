// Prints src/manual/manual.html to the bundle's manual.pdf, with the screenshots from tools/face_test.js.
// Usage: node manual.js. Needs playwright.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const root = path.dirname(__dirname), gui = root + '/surge-xt.lv2/modgui';
const image = p => 'data:image/png;base64,' + fs.readFileSync(p, 'base64');
const html = fs.readFileSync(root + '/src/manual/manual.html', 'utf8')
    .replace('@@PATCHES@@', image(gui + '/screenshot-surge-xt.png'))
    .replace('@@SEQ@@', image(root + '/work/face-seq.png'))
    .replace('@@MOD@@', image(root + '/work/face-motion.png'));

(async () => {
    const b = await chromium.launch();
    const p = await b.newPage();
    await p.setContent(html);
    await p.pdf({ path: gui + '/manual.pdf', format: 'A4', printBackground: true, margin: { top: '13mm', bottom: '12mm', left: '14mm', right: '14mm' } });
    await b.close();
})();
