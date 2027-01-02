'use strict';
// How to play: buttons that stay put, one line at the top, moving pictures, and sound that only a person turns on. And short messages that never cover a button.
const { test, expect, saved, sheet, feed, pause, head, step } = require('./site.js'), { quiet, OPT } = require('../samples.js');
const spots = page => sheet(page).locator('.foot').evaluate(f => [...f.children].map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width].map(Math.round); }));
const around = async (page, n = 0) => { await page.locator('#helpb').click(); await sheet(page).getByRole('button', { name: 'Show me around' }).click(); for (let i = 0; i < n; i++) await step(page).click(); };
const pic = page => sheet(page).locator('.pic');

test('every step, with Back and Next staying put', async ({ page, site }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await site.open(page, quiet()); await around(page); const was = await spots(page);
  for (let i = 1; i < 6; i++) { expect(await spots(page), `step ${i}`).toEqual(was); await expect(sheet(page).locator('.foot p')).toHaveText(`${i} of 6`); await step(page).click(); }
  await expect(sheet(page).getByRole('button', { name: 'Turn sound on' })).toBeInViewport({ ratio: 1 }); await step(page, 'Back').click(); expect(await spots(page)).toEqual(was);
});
test('the picture of each step moves, and stays still for people who prefer that', async ({ page, site }) => {
  await site.open(page, quiet(), { still: true }); await around(page, 1); const first = await pic(page).innerHTML(); await page.clock.runFor(1500); expect(await pic(page).innerHTML()).not.toBe(first); await step(page).click(); await expect(head(page)).toHaveText('Pencil in notes'); const second = await pic(page).innerHTML(); expect(second).not.toBe(first); await page.clock.runFor(1500); expect(await pic(page).innerHTML()).not.toBe(second); await page.keyboard.press('Escape'); await page.clock.runFor(1500);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await around(page, 1); const still = await pic(page).innerHTML(); await page.clock.runFor(3000); expect(await pic(page).innerHTML()).toBe(still);
});
test('seeing it again changes nothing that is saved, and Finish leaves the sound alone', async ({ page, site }) => {
  await site.open(page, quiet({ opt: { ...OPT, snd: true } })); await around(page, 5); await expect(sheet(page).getByRole('button', { name: 'Turn sound off' })).toBeVisible(); await step(page, 'Finish').click(); await expect(sheet(page)).toBeHidden(); expect((await saved(page)).opt.snd).toBe(true); await around(page, 5); await sheet(page).getByRole('button', { name: 'Turn sound off' }).click(); await expect(sheet(page)).toBeHidden(); expect((await saved(page)).opt.snd).toBe(false);
});
test('feedback opens over a step without losing it', async ({ page, site }) => {
  await site.open(page, quiet()); await around(page, 2); await sheet(page).locator('.bar').getByRole('button', { name: 'Feedback' }).click(); await expect(feed(page)).toContainText('Screen: Walkthrough, step 3 of 6.'); await page.keyboard.press('Escape'); await expect(feed(page)).toBeHidden(); await expect(head(page)).toHaveText('Pencil in notes');
});
for (const width of [320, 360, 390]) for (const size of [0, 1, 2, 3]) for (const font of ['clean', 'wide']) test(`the title and top buttons are on one line, ${width} wide, size ${size}, ${font}`, async ({ page, site }) => {
  await page.addInitScript(() => { self.speechSynthesis.getVoices = () => [{ localService: true, lang: 'en-US', name: 'Made up' }]; }); // as on a phone with its own voice
  await page.setViewportSize({ width, height: 700 }); await site.open(page, quiet({ opt: { ...OPT, size, font } })); await around(page);
  const bar = await sheet(page).locator('.bar').evaluate(b => { const t = b.querySelector('h2'), words = document.createRange(); words.selectNodeContents(t); const r = [...b.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return { lines: words.getClientRects().length, cut: t.scrollWidth > t.clientWidth, buttons: r.length, rows: new Set(r.map(x => Math.round(x.top))).size, small: r.some(x => x.width < 44 || x.height < 44), inside: r.every(x => x.right <= innerWidth) }; });
  expect(bar).toEqual({ lines: 1, cut: false, buttons: 3, rows: 1, small: false, inside: true });
  for (let i = 0; i < 6; i++) { expect(await pic(page).evaluate(p => { const edge = p.getBoundingClientRect(); return [...p.querySelectorAll('.mb, .mk, svg')].every(e => { const r = e.getBoundingClientRect(); return r.left >= edge.left - 1 && r.right <= edge.right + 1 && e.scrollWidth <= e.clientWidth + 1; }); }), `the picture of step ${i + 1} fits`).toBe(true); if (i < 5) await step(page).click(); }
});
for (const [width, height] of [[320, 568], [390, 760], [844, 390], [740, 360], [820, 1180], [1440, 900]]) for (const size of [1, 3]) test(`short messages never cover a button, ${width} by ${height}, size ${size}`, async ({ page, site }) => {
  await page.addInitScript(() => { self.speechSynthesis.getVoices = () => [{ localService: true, lang: 'en-US', name: 'Made up' }]; });
  await page.setViewportSize({ width, height }); await site.open(page, quiet({ opt: { ...OPT, size } })); const under = (box, where) => page.evaluate(([b, w]) => { const m = document.querySelector(b).getBoundingClientRect(); return [...document.querySelectorAll(w)].filter(e => e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.right, m.right) - Math.max(r.left, m.left) > 2 && Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top) > 2; }).map(e => e.innerText || e.id); }, [box, where]);
  await page.evaluate(() => Kit.toast('Saved on this device')); await expect(page.locator('#ktoast')).toHaveClass('on'); await page.waitForTimeout(100); expect(await under('#ktoast', '#top button, #ctl button'), 'playing').toEqual([]); await page.locator('#ktoast').click({ position: { x: 20, y: 20 } });
  await pause(page); await page.goBack(); await expect(page.locator('#backnote')).toHaveClass('on'); expect(await under('#backnote', '#menu button, #menu summary'), 'Press back again').toEqual([]); await page.evaluate(() => Kit.toast('Saved on this device')); await page.waitForTimeout(100); expect(await under('#ktoast', '#menu button:not(.rd), #menu summary'), 'Pause').toEqual([]);
});
