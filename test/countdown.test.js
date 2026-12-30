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
