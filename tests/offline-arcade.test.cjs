'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const origin = 'https://bicipark.test';
const source = readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

test('offline arcade deep links use the installed shell without dropping asset versions', async () => {
  const handlers = {};
  const shell = new Map();
  const key = request => new URL(request.url || request, origin).href;
  vm.runInNewContext(source, {
    URL, Response,
    self: {location: {origin}, addEventListener(type, fn) { handlers[type] = fn; }},
    caches: {
      open: async () => ({
        addAll(files) {
          for (const file of files) shell.set(key(file), file);
        }
      }),
      match: async request => shell.get(key(request))
    },
    fetch: async () => { throw new Error('offline'); }
  });
  let installed;
  handlers.install({waitUntil(promise) { installed = promise; }});
  await installed;

  function offline(url, mode = 'navigate') {
    let result;
    handlers.fetch({
      request: {method: 'GET', headers: new Headers(), url: key(url), mode},
      respondWith(promise) { result = promise; }
    });
    return result;
  }

  const games = [
    '/cosmic-pedal/', '/bike-adventure/', '/block-ride-lab/', '/retro-arcade/',
    '/retro-world/', '/pedal-estellar/', '/penguin-pedal/', '/nyc-courier/',
    '/neon-pursuit/', '/arcade-classics/', '/pedal-convoy/'
  ];
  const missing = [];
  for (const game of games) {
    if (await offline(game + '?source=play') !== game) missing.push(game);
  }
  assert.deepEqual(missing, []);
  assert.equal(await offline('/unknown/?source=play'), '/offline.html');
  assert.equal((await offline('/pedal-convoy/game.js?v=unknown', 'cors')).status, 503);
  assert.equal(offline('/api/private?source=play'), undefined);
});
