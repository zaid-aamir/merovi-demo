// Team names: a random, friendly name such as "Curious Otters".
(function () {
  'use strict';

  // The word lists. Edit them freely: one word per line, no quotes or commas.
  // Blank lines and repeated words are ignored.

  const FIRST_WORDS = parseWords(`
    Brave
    Bright
    Calm
    Caring
    Cheerful
    Clever
    Cosmic
    Creative
    Curious
    Daring
    Dazzling
    Eager
    Friendly
    Gentle
    Gleaming
    Happy
    Helpful
    Hopeful
    Inventive
    Jolly
    Joyful
    Kind
    Lively
    Merry
    Mighty
    Nimble
    Patient
    Playful
    Quick
    Radiant
    Sparkling
    Speedy
    Steady
    Sunny
    Thoughtful
    Upbeat
  `);

  const SECOND_WORDS = parseWords(`
    Acorns
    Breezes
    Bridges
    Builders
    Butterflies
    Clouds
    Comets
    Compasses
    Explorers
    Gadgets
    Gardeners
    Inventors
    Islands
    Kites
    Koalas
    Lanterns
    Lighthouses
    Maples
    Meadows
    Mountains
    Orchids
    Otters
    Pandas
    Pebbles
    Planets
    Puzzles
    Rivers
    Robins
    Sparrows
    Storytellers
    Sunflowers
    Thinkers
    Turtles
    Voyagers
    Waves
    Willows
  `);

  // Turns a block of text with one word per line into a list.
  function parseWords(text) {
    const words = text.split('\n').map((line) => line.trim()).filter(Boolean);
    return [...new Set(words)];
  }

  // A whole number from 0 to length - 1. `random` works like Math.random;
  // anything it returns outside 0 to 1 is pulled back into range.
  function randomIndex(length, random) {
    const index = Math.floor(random() * length);
    return Math.min(Math.max(index || 0, 0), length - 1);
  }

  // A random name, or null when either list is empty.
  function makeName(random, firstWords = FIRST_WORDS, secondWords = SECOND_WORDS) {
    if (!firstWords.length || !secondWords.length) return null;
    const first = firstWords[randomIndex(firstWords.length, random)];
    const second = secondWords[randomIndex(secondWords.length, random)];
    return `${first} ${second}`;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FIRST_WORDS, SECOND_WORDS, parseWords, makeName };
  }
})();
