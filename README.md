# Huzzah Sudoku

A free Sudoku game for phones, tablets and computers. Unlimited puzzles in easy, medium and hard, pencil notes, hints, color themes, large numbers and a trumpet fanfare when you finish.

It installs to the home screen and works offline. There are no accounts, no ads and no tracking. Puzzles, times and settings are saved only on the player's own device.

## Publishing an update

1. Open `version.js`. Raise the version number (for example `1.0.0` to `1.1.0`) and add a note at the top of the list saying what changed.
2. Choose **Add file > Upload files**, add every changed file **together with `version.js`**, and commit once.
3. Players see "An update is ready" with your notes the next time they open the game online. It installs when they tap **Update now**.

If `version.js` is not changed, players keep the old copy.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The game |
| `version.js` | Version number and what's-new notes |
| `sw.js` | Offline play and updates |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `fanfare.mp3` | The victory fanfare |
| `font-*.woff2` | Fonts |

Fonts: Figtree, Bitter, Lexend, Nunito, Grenze Gotisch and Atkinson Hyperlegible, used under the SIL Open Font License.
