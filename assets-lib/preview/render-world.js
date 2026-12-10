// preview/render-world.js — Render lembar kontak terpisah Indonesia & Luar Negeri (lokasi, properti) + VFX
import path from 'node:path';
import { serve, openPage, saveDataUrl, ROOT } from '../tools/serve.js';

const OUT = path.join(ROOT, 'preview', 'out');
const { srv, url } = await serve();
const { browser, page } = await openPage(1280, 900);
await page.goto(`${url}/preview/world.html`);
await page.waitForFunction('window.ready === true');

console.log('Merender lokasi (Indo, Luar, Gabungan)...');
await saveDataUrl(await page.evaluate(() => window.sheetLocationsIndo()), path.join(OUT, 'locations_indonesia_sheet.png'));
await saveDataUrl(await page.evaluate(() => window.sheetLocationsLuar()), path.join(OUT, 'locations_luar_sheet.png'));
await saveDataUrl(await page.evaluate(() => window.sheetLocations()), path.join(OUT, 'locations_sheet.png'));

console.log('Merender properti (Indo, Luar, Gabungan)...');
await saveDataUrl(await page.evaluate(() => window.sheetPropsIndo()), path.join(OUT, 'props_indonesia_sheet.png'));
await saveDataUrl(await page.evaluate(() => window.sheetPropsLuar()), path.join(OUT, 'props_luar_sheet.png'));
await saveDataUrl(await page.evaluate(() => window.sheetProps()), path.join(OUT, 'props_sheet.png'));

console.log('Merender vfx_sheet.png...');
await saveDataUrl(await page.evaluate(() => window.sheetVFX()), path.join(OUT, 'vfx_sheet.png'));

await browser.close();
srv.close();
console.log('WORLD SHEETS OK ->', OUT);
