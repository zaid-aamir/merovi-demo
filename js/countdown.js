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

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      parseEnd,
    };
  }
})();
