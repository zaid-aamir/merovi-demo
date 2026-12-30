# Plan

Hackathon Kit is one static page with three features. Each feature is built on its own branch, at the same time, by a separate agent. To keep them from colliding, each one owns its own files.

## Who owns what

| Part | Branch | Files it owns | Block in `index.html` |
| --- | --- | --- | --- |
| 1. Countdown | `feature/countdown` | `js/countdown.js`, `css/countdown.css`, `test/countdown.test.js` | `<!-- feature: countdown -->` |
| 2. Team names | `feature/team-names` | `js/team-names.js`, `css/team-names.css`, `test/team-names.test.js` | `<!-- feature: team-names -->` |
| 3. Schedule | `feature/schedule` | `js/schedule.js`, `css/schedule.css`, `test/schedule.test.js` | `<!-- feature: schedule -->` |

`index.html` is the only shared file. `css/base.css`, `README.md`, `PLAN.md` and `PROGRESS.md` belong to no feature, so feature branches leave them alone.

## Rules for every part

- **One marked block.** All markup goes inside `<main>`, between `<!-- feature: NAME -->` and `<!-- /feature: NAME -->`. The block holds the feature's own stylesheet link, its `<section>` and its script tag.
- **No build step, no dependencies.** The page must also work when `index.html` is opened straight from disk, so use plain scripts, not ES modules (browsers block those on `file://`).
- **No stray globals.** Wrap each script in a function. Export the pure logic with `module.exports` when `module` exists, so Node can test it.
- **Logic apart from the page.** Functions that work things out take the time or the random source as an argument. That makes them testable without a browser.
- **Colours come from `css/base.css`.** Use its variables with a fallback, for example `var(--accent, #2563eb)`. Prefix class names with the feature name.
- **Accessible.** Real headings and buttons, visible keyboard focus, readable contrast in light and dark mode, and no motion for people who turn it off.
- **Any screen.** Works from 320px wide up to a projector.
- **Tests** use Node's built-in `node:test` and `node:assert`.

## Part 1: countdown

- Reads the deadline from the address: `?end=2027-01-09T18:00&tz=Asia/Dubai`.
- `end` is a wall-clock time in `tz`. Without `tz`, it is read in the viewer's own time zone.
- Shows days, hours, minutes and seconds in large type, with the deadline written out below.
- Turns red in the final hour, and says so in words too, not only by colour.
- Shows "Time's up" at the end, and never shows a negative time.
- With a missing or invalid `end` or `tz`, explains how to set it.
- Screen readers hear milestones, not every second.

## Part 2: team names

- Makes random, friendly names from word lists built into the script.
- "Regenerate" makes a new name and never repeats the current one.
- "Copy" puts the name on the clipboard and says that it worked, with a fallback when the clipboard is not available.
- The word lists sit at the top of the file, so they are easy to edit by hand.

## Part 3: schedule

- A small built-in list of events with a title, a start and an end: opening, lunch, judging and a few between them.
- Times are times of day in the `tz` from the address, or the viewer's own time zone without it.
- Highlights what is happening now with text ("Now") as well as colour, and marks what is next.
- Handles the gaps: before the first event, between events and after the last one.
- Updates by itself while the page stays open.

## After the branches merge

- Merge the three pull requests one by one with merge commits, keeping all three blocks in `index.html`.
- Link `css/base.css`, and set the page layout and the dark colours.
- Add `package.json`, usage notes and GitHub Pages, then run the tests once and check the whole page.
