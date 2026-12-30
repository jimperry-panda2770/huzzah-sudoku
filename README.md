# Huzzah Sudoku

A free Sudoku game for phones, tablets and computers. Unlimited puzzles in easy, medium and hard, pencil notes, hints, color themes, large numbers and a trumpet fanfare when you finish.

It installs to the home screen and works offline. There are no accounts, no ads and no tracking. Puzzles, times and settings are saved only on the player's own device. Rooms are optional: they share a name, level and progress through a private script, and clear after about a day.

## Publishing an update

1. Open `version.js`. Raise the version number (for example `1.0.0` to `1.1.0`) and add a note at the top of the list saying what changed.
2. Choose **Add file > Upload files**, add every changed file **together with `version.js`**, and commit once.
3. Players see "An update is ready" with your notes the next time they open the game online. It installs when they tap **Update now**.

If `version.js` is not changed, players keep the old copy.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The screens and their looks |
| `game.js` | Playing, saving and backups |
| `maker.js` | Makes the puzzles |
| `kit.js`, `kit.css` | Parts shared with the other apps: help, feedback, updates, sharing, read aloud |
| `rooms.js`, `rooms.css` | Optional rooms for playing with friends, shared with Stardust 2048 |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. Made to be shared with the other apps |
| `qrcode.js` | QR Code Generator by Kazuhiko Arase, MIT license |
| `version.js` | Version number, what's-new notes and web addresses |
| `saves.js` | Warns when saving fails, and keeps a copy of a damaged save. The same in every app that has it |
| `sw.js` | Offline play and updates |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `fanfare.mp3` | The victory fanfare |
| `qr.svg` | The code people scan to open the game |
| `font-*.woff2`, `fonts-license.txt` | Fonts and their license |

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic. With thanks to the makers of the Figtree, Bitter, Lexend, Nunito, Grenze Gotisch and Atkinson Hyperlegible fonts (SIL Open Font License), and eSpeak NG for the voices in the cheering crowd.
