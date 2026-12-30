# Hackathon Kit

Demo repo for [Merovi](https://merovi.pages.dev). The commits and pull requests were made with Claude Code on purpose, and each one says so.

**Live page:** <https://zaid-aamir.github.io/merovi-demo/>

## What it is

One static page that a hackathon can open on a projector. It has no build step and no dependencies: just HTML, CSS and JavaScript.

It has three parts:

- **Countdown timer** to the submission deadline, set in the page address.
- **Team name generator** that makes random, friendly names.
- **Schedule panel** that highlights what is happening now.

## How to use

Open `index.html` in a browser. There is nothing to install or build.

Set the deadline at the end of the page address:

```
index.html?end=2027-01-09T18:00&tz=Asia/Dubai
```

- `end` is the deadline: the date, a `T`, and the 24-hour time.
- `tz` is the [time zone name](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). The schedule uses it too. Leave it out to use the time zone of the computer showing the page.

To change the schedule, edit the list at the top of `js/schedule.js`. To change the team names, edit the word lists at the top of `js/team-names.js`.

To run the tests, use `npm test` (Node.js 22 or newer).

## Why it exists

The kit was made so that Merovi can be shown on a small, real project with genuine AI signatures, without scanning anyone else's work.

## Demo event window

This repo was built during a pretend hackathon, so that Merovi can show which commits came before, during and after an event.

| | Dubai time (UTC+4) | UTC |
| --- | --- | --- |
| Start | 2026-12-30 07:27 | 2026-12-30 03:27 |
| End | 2026-12-30 15:27 | 2026-12-30 11:27 |

## License

[MIT](LICENSE)
