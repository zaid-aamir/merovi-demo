'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  FIRST_WORDS,
  SECOND_WORDS,
  parseWords,
  makeName,
  makeDifferentName,
} = require('../js/team-names.js');

// Random sources that return the given values in turn, then start again.
function sequence(...values) {
  let calls = 0;
  return () => values[calls++ % values.length];
}

const FIRST = ['Red', 'Blue'];
const SECOND = ['Cats', 'Dogs', 'Birds'];

test('the built-in lists have clean, unrepeated words', () => {
  for (const words of [FIRST_WORDS, SECOND_WORDS]) {
    assert.ok(words.length > 1);
    assert.equal(new Set(words).size, words.length);
    for (const word of words) {
      assert.notEqual(word, '');
      assert.equal(word, word.trim());
    }
  }
});

test('parseWords reads one word per line', () => {
  assert.deepEqual(parseWords('\n  Red\n  Blue\n'), ['Red', 'Blue']);
});

test('parseWords ignores blank lines, spaces, Windows line ends and repeats', () => {
  assert.deepEqual(parseWords('Red\r\n\r\n   \r\n Blue \r\nRed\r\n'), ['Red', 'Blue']);
});

test('parseWords returns an empty list for empty text', () => {
  assert.deepEqual(parseWords(' \n \n'), []);
});

test('makeName joins one word from each list', () => {
  assert.equal(makeName(sequence(0, 0), FIRST, SECOND), 'Red Cats');
  assert.equal(makeName(sequence(0.5, 0.5), FIRST, SECOND), 'Blue Dogs');
  assert.equal(makeName(sequence(0.999, 0.999), FIRST, SECOND), 'Blue Birds');
});

test('makeName uses the built-in lists by default', () => {
  assert.equal(makeName(() => 0), `${FIRST_WORDS[0]} ${SECOND_WORDS[0]}`);
});

test('makeName copes with a random source that goes out of range', () => {
  assert.equal(makeName(() => 1, FIRST, SECOND), 'Blue Birds');
  assert.equal(makeName(() => -1, FIRST, SECOND), 'Red Cats');
  assert.equal(makeName(() => NaN, FIRST, SECOND), 'Red Cats');
});

test('makeName returns null when a list is empty', () => {
  assert.equal(makeName(() => 0, [], SECOND), null);
  assert.equal(makeName(() => 0, FIRST, []), null);
});

test('makeDifferentName never returns the current name', () => {
  for (const first of FIRST) {
    for (const second of SECOND) {
      const current = `${first} ${second}`;
      for (let value = 0; value <= 1; value += 0.05) {
        const next = makeDifferentName(current, () => value, FIRST, SECOND);
        assert.notEqual(next, null);
        assert.notEqual(next, current);
      }
    }
  }
});

test('makeDifferentName can reach every other name', () => {
  const reached = new Set();
  for (let value = 0; value < 1; value += 0.01) {
    reached.add(makeDifferentName('Red Cats', () => value, FIRST, SECOND));
  }
  assert.deepEqual([...reached].sort(), [
    'Blue Birds', 'Blue Cats', 'Blue Dogs', 'Red Birds', 'Red Dogs',
  ]);
});

test('makeDifferentName keeps changing with a constant random source', () => {
  for (const value of [0, 0.5, 0.999, 1]) {
    let name = makeName(() => value);
    for (let i = 0; i < 20; i += 1) {
      const next = makeDifferentName(name, () => value);
      assert.notEqual(next, name);
      name = next;
    }
  }
});

test('makeDifferentName swaps between the only two names', () => {
  const lists = [['Red'], ['Cats', 'Dogs']];
  assert.equal(makeDifferentName('Red Cats', () => 0, ...lists), 'Red Dogs');
  assert.equal(makeDifferentName('Red Dogs', () => 0.999, ...lists), 'Red Cats');
});

test('makeDifferentName returns null when there is no other name', () => {
  assert.equal(makeDifferentName('Red Cats', () => 0, ['Red'], ['Cats']), null);
  assert.equal(makeDifferentName('Red Cats', () => 0, ['Red', 'Red'], ['Cats']), null);
  assert.equal(makeDifferentName('Red Cats', () => 0, [], []), null);
});

test('makeDifferentName accepts a current name that is not in the lists', () => {
  assert.equal(makeDifferentName('Green Fish', () => 0, FIRST, SECOND), 'Red Cats');
  assert.equal(makeDifferentName(null, () => 0, FIRST, SECOND), 'Red Cats');
});
