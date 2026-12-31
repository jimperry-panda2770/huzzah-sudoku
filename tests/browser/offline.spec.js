'use strict';
// Offline use, the service worker and installing.
const fs = require('node:fs'), { test, expect, FOLDER, saved, sheet, feed, resume, more, game } = require('./site.js'), { data } = require('../samples.js'), { offlineFiles } = require('../../scripts/project.js');

test('every file is kept on the device, in this app’s own folder', async ({ page, site }) => {
  await site.open(page); await site.ready(page); const state = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready, names = await caches.keys(), kept = []; for (const n of names) for (const q of await (await caches.open(n)).keys()) kept.push(new URL(q.url).pathname); return { scope: new URL(r.scope).pathname, names, kept: kept.sort() }; });
  expect(state.scope).toBe(`/${FOLDER}/`); expect(state.names).toEqual([`huzzah-sudoku-${site.app.version}`]); expect(state.kept).toEqual(offlineFiles(fs.readFileSync(`${site.root}/sw.js`, 'utf8')).map(f => `/${FOLDER}/${f === './' ? '' : f}`).sort());
});

test('without a signal it opens, saves, makes new puzzles, and shows every screen', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await resume(page); await page.locator('#hint').click(); await page.reload(); await expect(page.locator('#menuh')).toHaveText('Welcome back'); expect((await game(page)).h).toBe(1); await resume(page); await page.locator('[data-l=medium]').click(); expect((await game(page)).p).toHaveLength(81);
  for (const name of ['Help', 'Play with friends', 'Feedback', 'Share', 'About this app']) { await more(page, name); await expect((name === 'Feedback' ? feed(page) : sheet(page)).locator('h2')).toBeVisible(); await page.keyboard.press('Escape'); await resume(page); }
  const second = await context.newPage(); await second.goto(`${site.url}?from=home`); await expect(second.locator('header h1')).toBeVisible(); expect(await page.evaluate(async () => (await Promise.all(['qr.svg', 'icon-512.png', 'font-lexend.woff2', 'fanfare.mp3'].map(f => fetch(f)))).every(r => r.ok))).toBe(true);
});

test('the fanfare plays without a signal, also when a phone asks for it in pieces', async ({ page, context, site }) => { await site.open(page); await site.ready(page); await context.setOffline(true); const got = await page.evaluate(async () => { const whole = new Uint8Array(await (await fetch('fanfare.mp3')).arrayBuffer()), r = await fetch('fanfare.mp3', { headers: { Range: 'bytes=100-199' } }), part = new Uint8Array(await r.arrayBuffer()); return [r.status, r.headers.get('content-range'), part.length, part.every((b, i) => b === whole[100 + i]), whole.length]; }); expect(got).toEqual([206, `bytes 100-199/${got[4]}`, 100, true, fs.statSync(`${site.root}/fanfare.mp3`).size]); });

test('a backup can be saved and brought back without a signal', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await more(page, 'Settings'); const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#bksave').click()]), text = fs.readFileSync(await file.path());
  await page.locator('#hint').click(); expect((await game(page)).h).toBe(1); await more(page, 'Settings'); await page.locator('#bkload').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: text }); await page.locator('#yes').click(); await expect(page.locator('#toast')).toHaveText('Your backup is back'); expect((await game(page)).h).toBe(0); expect((await saved(page)).best).toEqual(data().best);
});

test('Chromium says the app can be installed', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); const tools = await context.newCDPSession(page), { errors, data: text } = await tools.send('Page.getAppManifest'); expect(errors).toEqual([]); expect(JSON.parse(text).name).toBe('Huzzah Sudoku');
  const { installabilityErrors } = await tools.send('Page.getInstallabilityErrors'); expect(installabilityErrors.map(e => e.errorId).filter(id => id !== 'in-incognito')).toEqual([]); // tests always run in a private window
});

test('nothing is loaded from outside the app’s folder', async ({ page, site }) => { const asked = []; page.on('request', r => { if (r.url().startsWith('http')) asked.push(new URL(r.url()).pathname); }); await site.open(page); await site.ready(page); expect(asked.length).toBeGreaterThan(5); expect(asked.filter(p => !p.startsWith(`/${FOLDER}/`))).toEqual([]); });
