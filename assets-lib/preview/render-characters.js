// preview/render-characters.js — Buat lembar kontak terpisah Indonesia & Luar Negeri + gabungan + ekspresi & gerak
import { serve, openPage, saveDataUrl, ROOT } from '../tools/serve.js';
import path from 'node:path';

const OUT = path.join(ROOT, 'preview', 'out');
const { srv, url } = await serve();
const { browser, page } = await openPage(1280, 900);
await page.goto(`${url}/preview/characters.html`);
await page.waitForFunction('window.ready === true');

await saveDataUrl(await page.evaluate(() => sheetCharactersIndo()), path.join(OUT, 'characters_indonesia_sheet.png'));
await saveDataUrl(await page.evaluate(() => sheetCharactersLuar()), path.join(OUT, 'characters_luar_sheet.png'));
await saveDataUrl(await page.evaluate(() => sheetCharacters()), path.join(OUT, 'characters_sheet.png'));

for (const id of ['tukang', 'ojol', 'kuntilanak', 'detektif']) {
  await saveDataUrl(await page.evaluate((i) => sheetExpressions(i), id), path.join(OUT, `expressions_${id}.png`));
}
const motions = [['tukang', 'walk', 8, 0.91], ['tukang', 'jump', 8, 1.2], ['tukang', 'hammer', 8, 0.9], ['pocong', 'hop', 8, 0.75], ['kuntilanak', 'float', 8, 2.2], ['zombie', 'lurch', 8, 1.6], ['suster_ngesot', 'crawl', 6, 1.25], ['saksi', 'scared', 6, 0.3]];
for (const [id, clip, n, dur] of motions) {
  await saveDataUrl(await page.evaluate((a, b, c, d) => sheetMotion(a, b, c, d), id, clip, n, dur), path.join(OUT, `motion_${id}_${clip}.png`));
}
await browser.close(); srv.close();
console.log('CHARACTER SHEETS OK ->', OUT);
