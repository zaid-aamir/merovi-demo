// Countdown to a deadline set in the page address, for example
// ?end=2027-01-09T18:00&tz=Asia/Dubai
(function () {
  'use strict';

  // Reads "2027-01-09T18:00" into numbers. Returns { parts } or { problem }.
  function parseEnd(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(text);
    if (!match) {
      return { problem: `"${text}" is not a valid end. It should look like 2027-01-09T18:00.` };
    }
    const [year, month, day, hour, minute] = match.slice(1).map(Number);

    // Date.UTC rolls impossible dates over (31 February becomes 3 March),
    // so a real date is one that comes back unchanged.
    const check = new Date(Date.UTC(year, month - 1, day, hour, minute));
    const isReal =
      check.getUTCFullYear() === year &&
      check.getUTCMonth() === month - 1 &&
      check.getUTCDate() === day &&
      check.getUTCHours() === hour &&
      check.getUTCMinutes() === minute;
    if (!isReal) {
      return { problem: `"${text}" is not a real date and time. Check the day, month and 24-hour time.` };
    }
    return { parts: { year, month, day, hour, minute } };
  }

  const DAY = 24 * 60 * 60 * 1000;

  function isKnownZone(zone) {
    // Some browsers also accept offsets such as "+04:00". Only names work everywhere.
    if (!/^[A-Za-z]/.test(zone)) return false;
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  }

  // How far ahead of UTC the clocks in `zone` are at `instant`, in milliseconds.
  function zoneOffset(instant, zone) {
    const clock = {};
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    for (const { type, value } of formatter.formatToParts(instant)) {
      clock[type] = Number(value);
    }
    const wall = Date.UTC(
      clock.year, clock.month - 1, clock.day, clock.hour, clock.minute, clock.second
    );
    return wall - Math.floor(instant / 1000) * 1000;
  }

  // Turns a wall-clock time in `zone` into an instant (milliseconds since 1970).
  // - A time that happens twice, when clocks go back, means the first one.
  // - A time that is skipped, when clocks go forward, moves on by the gap:
  //   02:30 becomes 03:30. Both match what JavaScript's own Date does.
  function wallTimeToInstant(parts, zone) {
    const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    // A clock change close to this time gives different offsets a day either side.
    const before = zoneOffset(wall - DAY, zone);
    const after = zoneOffset(wall + DAY, zone);
    for (const offset of [before, after]) {
      const instant = wall - offset;
      if (zoneOffset(instant, zone) === offset) return instant;
    }
    return wall - before;
  }

  const HOUR = 60 * 60 * 1000;

  // What to show at `now`. The state is "normal", "final" (60 minutes or less) or "over".
  function remainingAt(deadline, now) {
    const left = Math.max(0, deadline - now);
    // Round up, so the last second shows as 1 and zero means the time is really up.
    const total = Math.ceil(left / 1000);
    return {
      state: left === 0 ? 'over' : left <= HOUR ? 'final' : 'normal',
      days: Math.floor(total / 86400),
      hours: Math.floor(total / 3600) % 24,
      minutes: Math.floor(total / 60) % 60,
      seconds: total % 60,
    };
  }

  // Reads the deadline from the address, such as "?end=...&tz=...".
  // Returns { deadline, zone } or { problem }.
  function readDeadline(search, viewerZone) {
    const params = new URLSearchParams(search);
    const end = (params.get('end') || '').trim();
    // A plain "+" in an address is read as a space, which would break Etc/GMT+4.
    const zone = (params.get('tz') || '').trim().replace(/ /g, '+') || viewerZone;

    if (!end) return { problem: 'No deadline is set yet.' };
    const { parts, problem } = parseEnd(end);
    if (problem) return { problem };
    if (!isKnownZone(zone)) {
      return { problem: `"${zone}" is not a known time zone. Use a name like Asia/Dubai.` };
    }
    return { deadline: wallTimeToInstant(parts, zone), zone };
  }

  function describeDeadline(deadline, zone) {
    const date = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(deadline);
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(deadline);
    return `${date}, ${time} (${zone})`;
  }

  // What screen readers hear, soonest to the deadline first. "Or less" keeps
  // each one true when a sleeping laptop wakes up late.
  const MILESTONES = [
    { left: 0, message: "Time's up" },
    { left: HOUR / 60, message: '1 minute or less left' },
    { left: HOUR / 12, message: '5 minutes or less left' },
    { left: HOUR / 6, message: '10 minutes or less left' },
    { left: HOUR / 2, message: '30 minutes or less left' },
    { left: HOUR, message: 'Final hour: 60 minutes or less left' },
    { left: DAY, message: '1 day or less left' },
  ];

  // The message for the latest milestone passed between two moments, or "".
  function milestoneBetween(deadline, previous, now) {
    const passed = MILESTONES.find(
      ({ left }) => deadline - previous > left && deadline - now <= left
    );
    return passed ? passed.message : '';
  }

  function start(section) {
    const find = (name) => section.querySelector(`.countdown-${name}`);
    const clock = find('clock');
    const status = find('status');
    const announce = find('announce');

    const viewerZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const { deadline, zone, problem } = readDeadline(window.location.search, viewerZone);
    if (problem) {
      find('problem').textContent = problem;
      find('help').hidden = false;
      return;
    }

    find('deadline').textContent = describeDeadline(deadline, zone);
    find('deadline').hidden = false;

    const units = ['days', 'hours', 'minutes', 'seconds'].map((name) => {
      const unit = clock.querySelector(`[data-unit="${name}"]`);
      return {
        name,
        number: unit.querySelector('.countdown-number'),
        label: unit.querySelector('.countdown-label'),
      };
    });

    let previous = null;

    function tick() {
      const now = Date.now();
      const remaining = remainingAt(deadline, now);
      const isOver = remaining.state === 'over';

      for (const { name, number, label } of units) {
        const value = remaining[name];
        number.textContent = name === 'days' ? value : String(value).padStart(2, '0');
        label.textContent = value === 1 ? name.slice(0, -1) : name;
      }
      section.dataset.state = remaining.state;
      clock.hidden = isOver;
      status.textContent = { normal: '', final: 'Final hour', over: "Time's up" }[remaining.state];
      status.hidden = remaining.state === 'normal';

      const milestone = previous === null ? '' : milestoneBetween(deadline, previous, now);
      if (milestone) announce.textContent = milestone;
      previous = now;

      // Wake up when the shown second changes, so the clock never drifts or skips.
      if (!isOver) setTimeout(tick, (deadline - now) % 1000 || 1000);
    }

    tick();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      parseEnd,
      isKnownZone,
      wallTimeToInstant,
      remainingAt,
      readDeadline,
      describeDeadline,
      milestoneBetween,
    };
  }

  if (typeof document !== 'undefined') {
    start(document.getElementById('countdown'));
  }
})();
