# How Huzzah Sudoku works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this game.

## What is saved, and where

Everything is on this device. There are no accounts. **Only a backup file survives clearing the browser's data.**

| Name | Holds |
| --- | --- |
| `huzzah-sudoku-1` | Every puzzle in progress, best times, counts and settings |
| `huzzah-sudoku-1.damaged` | A copy of a save that couldn't be read, so it isn't lost |
| `huzzah-sudoku.version` | The version last opened, to say "Updated to version X" once |
| `huzzah-sudoku.stars`, `.phone`, `.outbox` | The last rating, a random number for this device, and feedback waiting to be sent |
| `huzzah-sudoku.voter`, `.votes`, `.votes.draft`, `.votes.wait`, `.ideas` | Voting |
| `huzzah-sudoku.room`, `.player`, `.name`, `.level` | The room this device is in, a random number used only for rooms, and the last name and level typed |

**The first name ends in `-1` and the rest have a dot.** Never "fix" this. A renamed place looks empty to the game.

All our apps share one web address and one storage area, so the beginning of each name keeps them apart.

### The shape

```
{ level, games: { easy: puzzle }, today: { d, n }, total, best: { easy: 300 }, by: { easy: 7 }, opt, tour, setup, installed, unpacked, ver }
puzzle: { p, sol, v, n, u, t, h, done }
```

- `level` is `mini`, `easy`, `medium`, `hard` or `room`. `games.room` also has `l`, the level picked in the room.
- `p` is the puzzle as it came, `sol` its answer and `v` the board now. Each is a list of 81 numbers, or 36 for Mini. 0 is empty.
- `n` holds the notes. Each square's notes are one number, with a bit for each digit.
- `u` is what Undo steps through, up to 200 steps. `t` is seconds, and `h` counts hints.
- `opt.big` is from an early version, and becomes `size: 2`.

### Changing it is high risk

Backup files and the old game's links are different from what is on the device: `check()` solves each puzzle again, and lets in only known parts. A link never replaces a puzzle someone has started, or a faster time. Before any change:

1. Add a test that opens puzzles saved by the published version, and see it fail.
2. Teach the game the new part, in `check()` and `pack()` too. Keep reading the old one.
3. Compare the puzzles, times and counts afterward.

## Making puzzles

`maker.js` fills a board, then takes numbers out only while plain logic still solves it. So each puzzle has one answer and never needs a guess. `tests/unit/maker.test.js` checks that with a separate solver.

In a room, everyone's phone makes the puzzle itself from the same number, with `makeFrom()`. **If `makeFrom()` changes, friends with different versions get different puzzles.** The tests keep four puzzles fixed for this reason.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| The App Feedback script (Google) | When someone presses Send | Stars, kind, comment, the version and random numbers. Nothing about the puzzle |
| The App Feedback script (Google) | When someone opens or sends Vote on ideas | To open it, only the game's name. To vote, the thumbs and random numbers |
| The rooms script (Google) | Only in a room someone started or joined | The name they typed, their level, and progress as a percent. With "Keep my progress private", no progress |

The tests check each of these. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`.

## Offline use and updates

`sw.js` keeps a copy of every file under the game's version. A new version downloads in the background and waits for **Update now**. In the middle of a puzzle, a dot on Pause waits instead. A download that fails is dropped, and the old version keeps working. Phones ask for the fanfare in pieces, so `sw.js` can answer that too.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## How it differs from the template

- **It still has its older `kit.js` and `kit.css`.** `olderKit` in `scripts/app-facts.js` says so, and `npm run check:kit` allows it. `working.js`, `saves.js`, `vote.js` and their styles are already the shared ones, and are compared.
- Its own saving code, in `game.js`.
- Most looks are inside `index.html`, so the security policy allows inline styles. It never allows inline code.
- `rooms.js` and `rooms.css` are shared with Stardust 2048. Stardust's copy has small extra marks for its newer kit.
- `qrcode.js` is other people's code, kept exactly as it came. `qr.svg` has to be made again if the game's address ever changes.
