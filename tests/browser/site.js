'use strict';
/* Gives every test its own copy of the app, on its own address, in a folder like GitHub Pages uses.
   The copy can be changed while the app is open, which is how a published update looks to a phone. */
const base = require('@playwright/test'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { serve } = require('../../scripts/serve.js'), { readApp } = require('../../scripts/project.js');
const ROOT = path.join(__dirname, '..', '..'), APP = readApp(ROOT), FOLDER = 'huzzah-sudoku', KEY = 'huzzah-sudoku-1';
const { NOON, data } = require('../samples.js');
const SKIP = /^(node_modules|\.git|test-results|playwright-report|docs)([\\/]|$)/;

const test = base.test.extend({
  // Every page is watched for errors and blocked content. A test that expects some can empty the list.
  errors: [async ({ context }, use) => {
    const errors = [];
    const watch = page => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); };
    context.on('page', watch);
    await use(errors);
    base.expect(errors, 'errors in the page').toEqual([]);
  }, { auto: true }],

  site: async ({ context, errors }, use) => {
    void errors;
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-site-')), broken = new Set(), outside = [];
    fs.cpSync(ROOT, root, { recursive: true, filter: from => !SKIP.test(path.relative(ROOT, from)) });
    const server = await serve({ getRoot: () => root, folder: FOLDER, answer: name => (broken.has(name) ? 500 : 0) });
    // Nothing in a test may reach the internet. Any attempt is written down.
    // The app's own security policy stops outside requests too, and a blocked one shows up as an error.
    await context.route(url => url.origin !== new URL(server.url).origin && /^https?:/.test(url.href), route => { outside.push({ url: route.request().url(), body: route.request().postData() }); return route.abort(); });

    const site = {
      url: server.url, root, broken, outside, app: APP,
      edit(name, from, to) { const file = path.join(root, name), text = fs.readFileSync(file, 'utf8'), next = text.replace(from, to); if (next === text) throw new Error(`Nothing changed in ${name}`); fs.writeFileSync(file, next); },
      // Publishes a new version, the way a release would.
      publish(version, main = 'Something new.') {
        site.edit('version.js', /\n {2}version: '[^']+'/, `\n  version: '${version}'`);
        site.edit('version.js', 'notes: [', `notes: [\n    { version: '${version}', date: 'January 1, 2027', main: '${main}', items: ['${main}'] },`);
      },
      // Opens the game at a fixed day and time, with what was already saved. Use null for a brand new device.
      // still: true stops the clock, so time passes only during wait(). more: other things already on the device.
      async open(page, start = data(), { more = {}, still = false } = {}) {
        await page.clock.install({ time: new Date(NOON) }); await page.goto(`${server.url}icon-192.png`);
        await page.evaluate(([k, d, m]) => { if (d) localStorage.setItem(k, typeof d === 'string' ? d : JSON.stringify(d)); for (const [n, v] of Object.entries(m)) localStorage.setItem(n, v); }, [KEY, start, more]);
        await page.goto(server.url); await page.locator('header h1').waitFor({ state: 'attached' }); await page.waitForTimeout(80); if (still) await page.clock.pauseAt(new Date(Date.parse(NOON) + 60_000));
      },
      // Waits until the app is saved on the device and in charge of its own page.
      ready: page => page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(done => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true })); }),
      key: KEY
    };
    await use(site);
    base.expect(outside, 'requests to other websites').toEqual([]);
    await server.close(); fs.rmSync(root, { recursive: true, force: true });
  }
});

const raw = (page, key) => page.evaluate(k => localStorage.getItem(k), key), saved = async (page, key = KEY) => JSON.parse(await raw(page, key));
const everything = page => page.evaluate(() => ({ ...localStorage }));
// The puzzle being played, as it is saved.
const game = async page => { const s = await saved(page); return s.games[s.level]; };
// How to play: the title of its step, and its Back, Next and Finish.
const head = page => page.locator('#ksheet .step h3'), step = (page, name = 'Next') => page.locator('#ksheet .foot').getByRole('button', { name, exact: true });
const sheet = page => page.locator('#ksheet'), feed = page => page.locator('#kfeed'), card = page => page.locator('.sheet:not([hidden])'), wait = (page, ms) => page.clock.runFor(ms);
// Goes on playing, or opens the pause screen.
const resume = async page => { if (await page.locator('#menu').isVisible()) await page.locator('#resume').click(); }, pause = async page => { if (!await page.locator('#menu').isVisible()) await page.locator('#pause').click(); };
// Opens something from the pause screen.
const more = async (page, name) => { await pause(page); await page.locator('#menu').getByRole('button', { name, exact: true }).click(); };
// A square on the board, counted from 0, and a number under it.
const square = (page, i) => page.locator(`#board [data-i="${i}"]`), number = (page, n) => page.locator(`#pad [data-n="${n}"]`), fill = async (page, i, n) => { await square(page, i).click(); await number(page, n).click(); };
// Answers from outside services, made up here. Nothing in a test reaches the real ones.
const answer = async (page, address, reply) => { const got = []; await page.context().route(`${address}**`, route => { got.push({ url: route.request().url(), body: route.request().postData() }); const r = reply(got.length); return r === 'offline' ? route.abort() : route.fulfill({ json: r, headers: { 'Access-Control-Allow-Origin': '*' } }); }); return got; };

module.exports = { test, expect: base.expect, APP, ROOT, FOLDER, KEY, raw, saved, everything, game, head, step, sheet, feed, card, wait, resume, pause, more, square, number, fill, answer };
