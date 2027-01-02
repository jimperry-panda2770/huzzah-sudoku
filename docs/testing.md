# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | The shared kit wasn't changed inside this game | Seconds |
| `npm run check:standards` | Which of our standards this game doesn't have yet. It only warns. See [Standards](https://github.com/jimperry-panda2770/PWA-Template/blob/main/docs/standards.md) | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | That the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | About 20 minutes |
| `npm test` | Everything | About 20 minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/huzzah-sudoku/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `game.spec.js` | Filling, notes, hints, undo, finishing, levels, the clock, the keyboard, the walkthrough, settings, Help and sharing |
| `data.spec.js` | Saved puzzles, damage, backups, puzzles brought over by a link, full storage |
| `rooms.spec.js` | Rooms with a pretend script, and exactly what is sent |
| `feedback.spec.js` | Feedback, with a pretend answer, and exactly what is sent |
| `walk.spec.js` | How to play: the buttons stay put, one line at the top, the moving pictures, and the sound button |
| `standards.spec.js` | The Back button, System, Light and Dark, Feedback on every screen, and what the picture covers. `private.js` helps it look inside the picture |
| `vote.spec.js` | Voting on ideas, with a pretend list |
| `injection.spec.js` | Harmful code in backups, links, rooms and messages. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, opening without a signal, the fanfare, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, the largest numbers, accessibility in each theme, button size |

`tests/unit/maker.test.js` checks the puzzle maker.

The tests never reach the real feedback, voting or rooms scripts. Their names and rooms are made up. The clock is set to Wednesday, January 6, 2027, and games start from the puzzles in `tests/samples.js`, so the results don't depend on luck.

`tests/browser/site.js` helps: `site.open()` starts the game with something saved, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('game.js')` makes a download fail. Open the game only once in each test: after that, its offline copy answers for every address.

A new screen that shows words from people, files or a service belongs in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The tests name each of these.

- **A damaged save can leave the game stuck.** If the save on the device can still be read, but its level is unknown, a puzzle has parts missing, or today's count or the best times are empty, the game stops, even after a reload. The game never saves one like that by itself. A save that can't be read at all is handled: it is put aside, and the person is told. `boot()` in `game.js` needs the same care as `check()`, and `data.spec.js` has the examples.
- **A square with notes is read aloud as "empty".** People who use a screen reader don't hear its notes.
- **Undo looks pale** when there is nothing to undo, but isn't marked as turned off.
- **Some buttons are a little small.** The four levels are 38 pixels tall, and headings that open are 43. Our rule is 44.
- **On phones,** the pause, Colors and text, setup and finish screens can be pushed sideways, by up to 21 pixels. On the smallest ones, 320 by 568, some also scroll down, Tournament and Computer run past their buttons when they are chosen (up to 31 pixels in the Wide font).

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone in the family uses an app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The phone's Back button, by button and by swipe, also in the walkthrough and with Feedback open
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] Two phones in one room, with the same puzzle
- [ ] The fanfare, also without a signal
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.
