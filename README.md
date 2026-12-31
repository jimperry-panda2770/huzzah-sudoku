# Huzzah Sudoku

A free Sudoku game for phones, tablets and computers. Unlimited puzzles in easy, medium and hard, pencil notes, hints, color themes, large numbers and a trumpet fanfare when you finish.

It installs to the home screen and works offline. There are no accounts, no ads and no tracking. Puzzles, times and settings are saved only on the player's own device. Rooms are optional: they share a name, level and progress through a private script, and clear after about a day.

## Changing the game

`main` is what people play, so nothing goes there directly. Each change gets its own branch and pull request, and merging publishes it. When a file people download changes, raise the version in `version.js` and `CHANGELOG.md`, or players won't get it. Players see what's new and install it when they tap **Update now**.

`npm ci`, then `npm run checks` for the quick checks, or `npm test` for everything. [docs/testing.md](docs/testing.md) explains them, and [docs/how-it-works.md](docs/how-it-works.md) says what is saved and what is sent.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The screens and their looks |
| `game.js` | Playing, saving and backups |
| `maker.js` | Makes the puzzles |
| `kit.js`, `kit.css` | Help, feedback, updates, sharing and read aloud. Part of the shared kit, never changed here |
| `back.js`, `back.css` | The phone's Back button. Part of the shared kit, never changed here |
| `snapshot.js` | The picture of the screen for feedback, with names and room codes covered. Part of the shared kit, never changed here |
| `names.js`, `menus.css` | The names the game uses from the kit, and the game's colors for it |
| `rooms.js`, `rooms.css` | Optional rooms for playing with friends, shared with Stardust 2048 |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `qrcode.js` | QR Code Generator by Kazuhiko Arase, MIT license |
| `version.js` | Version number, what's-new notes and web addresses |
| `saves.js` | Warns when saving fails, and keeps a copy of a damaged save. The same in every app that has it |
| `sw.js` | Offline play and updates |
| `CLAUDE.md`, `.claude/`, `.github/`, `docs/`, `scripts/`, `tests/` | Rules, checks, tests and guides. Never downloaded by players |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `fanfare.mp3` | The victory fanfare |
| `qr.svg` | The code people scan to open the game |
| `font-*.woff2`, `fonts-license.txt` | Fonts and their license |

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic. With thanks to the makers of the Figtree, Bitter, Lexend, Nunito, Grenze Gotisch and Atkinson Hyperlegible fonts (SIL Open Font License), and eSpeak NG for the voices in the cheering crowd.
