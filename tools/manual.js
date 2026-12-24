// Prints src/manual/manual.html to each version's manual.pdf, with the screenshots from tools/face_test.js.
// Parts between <!--full--> or <!--small--> marks are for one version. Usage: node manual.js. Needs playwright.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const root = path.dirname(__dirname);
const image = name => 'data:image/png;base64,' + fs.readFileSync(`${root}/work/${name}.png`, 'base64');
const source = fs.readFileSync(root + '/src/manual/manual.html', 'utf8');
const versions = [
    { folder: 'modgui', title: 'XT', drop: 'small', images: { PATCHES: 'face-patches', LAYER: 'face-layer', EFFECTS: 'face-effects', SEQ: 'face-seq', MOD: 'face-motion' } },
    { folder: 'modgui-s', title: 'XT-S', drop: 'full', images: { PATCHES: 'face-s-patches', SOUND: 'face-s-sound', LFO: 'face-s-lfo', SEQ: 'face-s-seq', MOD: 'face-s-motion' } }];

(async () => {
    const b = await chromium.launch();
    for (const v of versions) {
        let html = source.replace(new RegExp(`<!--${v.drop}-->[^]*?<!--/${v.drop}-->`, 'g'), '').replaceAll('@@TITLE@@', v.title);
        for (const [key, name] of Object.entries(v.images)) html = html.replace(`@@${key}@@`, image(name));
        const p = await b.newPage();
        await p.setContent(html);
        await p.pdf({ path: `${root}/surge-xt.lv2/${v.folder}/manual.pdf`, format: 'A4', printBackground: true, margin: { top: '13mm', bottom: '12mm', left: '14mm', right: '14mm' } });
    }
    await b.close();
})();
