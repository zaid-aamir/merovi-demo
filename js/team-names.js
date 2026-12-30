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

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FIRST_WORDS, SECOND_WORDS, parseWords };
  }
})();
