import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executer } from '../lib/cli.js';

test('la version CLI par défaut correspond au paquet publié', async () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const args of [['version'], ['--version']]) {
    const sorties = [];
    assert.equal(await executer(args, { env: {}, ecrire: (texte) => sorties.push(texte) }), 0);
    assert.deepEqual(sorties, [version]);
  }
});
