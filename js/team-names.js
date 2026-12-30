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

  // A random name that is not `current`, or null when there is no other name.
  // It starts at a random pair of words and steps past `current`, so it always
  // finishes, however short the lists are and whatever `random` returns.
  function makeDifferentName(current, random, firstWords = FIRST_WORDS, secondWords = SECOND_WORDS) {
    const total = firstWords.length * secondWords.length;
    if (!total) return null;
    const start = randomIndex(total, random);
    for (let step = 0; step < total; step += 1) {
      const pair = (start + step) % total;
      const first = firstWords[Math.floor(pair / secondWords.length)];
      const second = secondWords[pair % secondWords.length];
      const name = `${first} ${second}`;
      if (name !== current) return name;
    }
    return null;
  }

  // Everything below needs the page.
  function start() {
    const tool = document.getElementById('team-names-tool');
    if (!tool) return;
    const nameText = document.getElementById('team-names-name');
    const regenerateButton = document.getElementById('team-names-regenerate');
    const spoken = document.getElementById('team-names-spoken');
    let name = makeName(Math.random);
    let speechTimer;

    // Tells screen readers. Emptying the line first means the same message can
    // be read out twice, and after fast clicks only the last one is read.
    function speak(message) {
      clearTimeout(speechTimer);
      spoken.textContent = '';
      speechTimer = setTimeout(() => { spoken.textContent = message; }, 100);
    }

    function regenerate() {
      const next = makeDifferentName(name, Math.random);
      if (next === null) {
        speak('There is no other name to make.');
        return;
      }
      name = next;
      nameText.textContent = name;
      speak(`New team name: ${name}`);
    }

    tool.hidden = false;
    if (name === null) {
      nameText.textContent = 'No words to make a name from';
      regenerateButton.disabled = true;
      return;
    }
    nameText.textContent = name;
    regenerateButton.addEventListener('click', regenerate);
  }

  if (typeof document !== 'undefined') start();

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FIRST_WORDS, SECOND_WORDS, parseWords, makeName, makeDifferentName };
  }
})();
