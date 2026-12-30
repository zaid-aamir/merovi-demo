'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const countdown = require('../js/countdown.js');

const utc = (text) => Date.parse(text);

test('parseEnd reads a date and time', () => {
  assert.deepEqual(countdown.parseEnd('2027-01-09T18:00'), {
    parts: { year: 2027, month: 1, day: 9, hour: 18, minute: 0 },
  });
});

test('parseEnd accepts 29 February only in a leap year', () => {
  assert.ok(countdown.parseEnd('2028-02-29T12:00').parts);
  assert.match(countdown.parseEnd('2027-02-29T12:00').problem, /not a real date/);
});

test('parseEnd rejects dates and times that do not exist', () => {
  for (const text of [
    '2027-02-31T18:00',
    '2027-04-31T18:00',
    '2027-13-01T18:00',
    '2027-00-10T18:00',
    '2027-01-00T18:00',
    '2027-01-09T24:00',
    '2027-01-09T18:60',
  ]) {
    assert.match(countdown.parseEnd(text).problem, /not a real date/, text);
  }
});

test('parseEnd explains the format when it cannot read the text', () => {
  for (const text of [
    'soon',
    '2027-01-09',
    '2027-1-9T18:00',
    '09-01-2027T18:00',
    '2027-01-09T18:00Z',
    '2027-01-09T18:00+04:00',
  ]) {
    assert.match(countdown.parseEnd(text).problem, /should look like 2027-01-09T18:00/, text);
  }
});

function instantOf(text, zone) {
  return countdown.wallTimeToInstant(countdown.parseEnd(text).parts, zone);
}

test('wallTimeToInstant handles whole, half and quarter hour offsets', () => {
  assert.equal(instantOf('2027-01-09T18:00', 'UTC'), utc('2027-01-09T18:00Z'));
  assert.equal(instantOf('2027-01-09T18:00', 'Asia/Dubai'), utc('2027-01-09T14:00Z'));
  assert.equal(instantOf('2027-01-09T18:00', 'Asia/Kolkata'), utc('2027-01-09T12:30Z'));
  assert.equal(instantOf('2027-01-09T18:00', 'Asia/Kathmandu'), utc('2027-01-09T12:15Z'));
});

test('wallTimeToInstant handles midnight and zones a day apart', () => {
  assert.equal(instantOf('2027-01-10T00:00', 'Asia/Dubai'), utc('2027-01-09T20:00Z'));
  // UTC+14 and UTC-11
  assert.equal(instantOf('2027-01-01T00:30', 'Pacific/Kiritimati'), utc('2026-12-31T10:30Z'));
  assert.equal(instantOf('2026-12-31T23:30', 'Pacific/Pago_Pago'), utc('2027-01-01T10:30Z'));
});

test('wallTimeToInstant uses the offset for that time of year', () => {
  assert.equal(instantOf('2027-01-15T12:00', 'America/New_York'), utc('2027-01-15T17:00Z'));
  assert.equal(instantOf('2027-07-15T12:00', 'America/New_York'), utc('2027-07-15T16:00Z'));
});

// New York clocks jump from 02:00 to 03:00 on 14 March 2027, at 07:00 UTC.
test('wallTimeToInstant is right around clocks going forward', () => {
  assert.equal(instantOf('2027-03-14T01:59', 'America/New_York'), utc('2027-03-14T06:59Z'));
  assert.equal(instantOf('2027-03-14T03:00', 'America/New_York'), utc('2027-03-14T07:00Z'));
  // London changes at 01:00 UTC on 28 March 2027.
  assert.equal(instantOf('2027-03-28T00:59', 'Europe/London'), utc('2027-03-28T00:59Z'));
  assert.equal(instantOf('2027-03-28T03:00', 'Europe/London'), utc('2027-03-28T02:00Z'));
});

test('wallTimeToInstant moves a skipped time on by the gap', () => {
  // 02:30 never happens that night. It becomes 03:30 summer time.
  assert.equal(instantOf('2027-03-14T02:30', 'America/New_York'), utc('2027-03-14T07:30Z'));
});

// New York clocks go back from 02:00 to 01:00 on 7 November 2027, at 06:00 UTC.
test('wallTimeToInstant uses the first of a repeated time', () => {
  assert.equal(instantOf('2027-11-07T00:59', 'America/New_York'), utc('2027-11-07T04:59Z'));
  assert.equal(instantOf('2027-11-07T01:30', 'America/New_York'), utc('2027-11-07T05:30Z'));
  assert.equal(instantOf('2027-11-07T02:00', 'America/New_York'), utc('2027-11-07T07:00Z'));
});

test('isKnownZone accepts zone names only', () => {
  assert.equal(countdown.isKnownZone('Asia/Dubai'), true);
  assert.equal(countdown.isKnownZone('UTC'), true);
  assert.equal(countdown.isKnownZone('Mars/Olympus'), false);
  assert.equal(countdown.isKnownZone('+04:00'), false);
  assert.equal(countdown.isKnownZone(''), false);
});

const deadline = utc('2027-01-09T14:00:00Z');
const MINUTE = 60 * 1000;

test('remainingAt splits the time left', () => {
  // 2 days, 3 hours, 4 minutes and 5 seconds is 183845 seconds.
  assert.deepEqual(countdown.remainingAt(deadline, deadline - 183845 * 1000), {
    state: 'normal', days: 2, hours: 3, minutes: 4, seconds: 5,
  });
  assert.deepEqual(countdown.remainingAt(deadline, utc('2027-01-08T14:00:00Z')), {
    state: 'normal', days: 1, hours: 0, minutes: 0, seconds: 0,
  });
  assert.deepEqual(countdown.remainingAt(deadline, utc('2027-01-08T14:00:01Z')), {
    state: 'normal', days: 0, hours: 23, minutes: 59, seconds: 59,
  });
});

test('remainingAt starts the final hour at exactly 60 minutes', () => {
  assert.deepEqual(countdown.remainingAt(deadline, deadline - 60 * MINUTE - 1), {
    state: 'normal', days: 0, hours: 1, minutes: 0, seconds: 1,
  });
  assert.deepEqual(countdown.remainingAt(deadline, deadline - 60 * MINUTE), {
    state: 'final', days: 0, hours: 1, minutes: 0, seconds: 0,
  });
  assert.equal(countdown.remainingAt(deadline, deadline - 59 * MINUTE).state, 'final');
});

test('remainingAt shows the last second until the deadline', () => {
  assert.deepEqual(countdown.remainingAt(deadline, deadline - 1), {
    state: 'final', days: 0, hours: 0, minutes: 0, seconds: 1,
  });
});

test('remainingAt is over at the deadline and never negative', () => {
  const over = { state: 'over', days: 0, hours: 0, minutes: 0, seconds: 0 };
  assert.deepEqual(countdown.remainingAt(deadline, deadline), over);
  assert.deepEqual(countdown.remainingAt(deadline, deadline + 1), over);
  assert.deepEqual(countdown.remainingAt(deadline, utc('2030-01-01T00:00:00Z')), over);
});

test('readDeadline reads end and tz from the address', () => {
  assert.deepEqual(
    countdown.readDeadline('?end=2027-01-09T18:00&tz=Asia/Dubai', 'America/New_York'),
    { deadline: utc('2027-01-09T14:00Z'), zone: 'Asia/Dubai' }
  );
  // The same address after a browser has escaped it.
  assert.deepEqual(
    countdown.readDeadline('?end=2027-01-09T18%3A00&tz=Asia%2FDubai', 'America/New_York'),
    { deadline: utc('2027-01-09T14:00Z'), zone: 'Asia/Dubai' }
  );
});

test("readDeadline uses the viewer's zone without tz", () => {
  const expected = { deadline: utc('2027-01-09T23:00Z'), zone: 'America/New_York' };
  assert.deepEqual(countdown.readDeadline('?end=2027-01-09T18:00', 'America/New_York'), expected);
  assert.deepEqual(countdown.readDeadline('?end=2027-01-09T18:00&tz=', 'America/New_York'), expected);
});

test('readDeadline keeps a plus sign in a zone name', () => {
  // Etc/GMT+4 is four hours behind UTC, so 18:00 there is 22:00 UTC.
  const expected = { deadline: utc('2027-01-09T22:00Z'), zone: 'Etc/GMT+4' };
  assert.deepEqual(countdown.readDeadline('?end=2027-01-09T18:00&tz=Etc/GMT+4', 'UTC'), expected);
  assert.deepEqual(countdown.readDeadline('?end=2027-01-09T18:00&tz=Etc/GMT%2B4', 'UTC'), expected);
});

test('readDeadline explains what is wrong', () => {
  const problem = (search) => countdown.readDeadline(search, 'UTC').problem;
  assert.match(problem(''), /No deadline is set/);
  assert.match(problem('?end='), /No deadline is set/);
  assert.match(problem('?tz=Asia/Dubai'), /No deadline is set/);
  assert.match(problem('?end=tomorrow'), /"tomorrow" is not a valid end/);
  assert.match(problem('?end=2027-02-31T18:00&tz=Asia/Dubai'), /not a real date/);
  assert.match(problem('?end=2027-01-09T18:00&tz=Mars/Olympus'), /"Mars\/Olympus" is not a known time zone/);
});

test('the day the clocks go forward is 23 hours long', () => {
  const { deadline: noon } = countdown.readDeadline('?end=2027-03-14T12:00&tz=America/New_York', 'UTC');
  // Noon the day before, in winter time, is 17:00 UTC.
  assert.deepEqual(countdown.remainingAt(noon, utc('2027-03-13T17:00Z')), {
    state: 'normal', days: 0, hours: 23, minutes: 0, seconds: 0,
  });
});

test('describeDeadline writes the deadline in its own zone', () => {
  const text = countdown.describeDeadline(utc('2027-01-09T20:00Z'), 'Asia/Dubai');
  // 20:00 UTC is midnight in Dubai, so the date there is already the 10th.
  assert.match(text, /Sunday/);
  assert.match(text, /10 January 2027/);
  assert.match(text, /00:00 \(Asia\/Dubai\)$/);
});

test('milestoneBetween speaks only when a milestone is passed', () => {
  const at = (before, after) =>
    countdown.milestoneBetween(deadline, deadline - before, deadline - after);
  assert.equal(at(60 * MINUTE + 1, 60 * MINUTE), 'Final hour: 60 minutes or less left');
  assert.equal(at(60 * MINUTE, 60 * MINUTE - 1000), '');
  assert.equal(at(45 * MINUTE, 44 * MINUTE), '');
  assert.equal(at(1000, 0), "Time's up");
  assert.equal(at(0, -1000), '');
});

test('milestoneBetween gives only the latest one after a long sleep', () => {
  const at = (before, after) =>
    countdown.milestoneBetween(deadline, deadline - before, deadline - after);
  assert.equal(at(120 * MINUTE, 7 * MINUTE), '10 minutes or less left');
  assert.equal(at(120 * MINUTE, -5 * MINUTE), "Time's up");
});
