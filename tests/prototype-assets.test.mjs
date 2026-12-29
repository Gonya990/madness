import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Standalone slide and template exports intentionally ship local script copies.
// A missing or divergent asset breaks those exports even when Vite still builds.
const root = new URL('../project/', import.meta.url);
const asset = (path) => readFile(new URL(path, root));

test('standalone template helper copies remain synchronized', async () => {
  assert.deepEqual(await asset('templates/landing/support.js'), await asset('templates/presentation/support.js'));
  assert.deepEqual(await asset('slides/deck-stage.js'), await asset('templates/presentation/deck-stage.js'));
});

test('standalone exports retain scripts referenced by local HTML', async () => {
  const entries = [
    ['slides/index.html', 'deck-stage.js'],
    ['templates/presentation/Presentation.dc.html', './deck-stage.js'],
    ['templates/presentation/Presentation.dc.html', './support.js'],
    ['templates/landing/Landing.dc.html', './support.js'],
    ...['dashboard', 'docs', 'editor', 'marketing', 'mobile'].map((name) => [`ui_kits/${name}/index.html`, '../../_ds_bundle.js']),
  ];
  for (const [html, script] of entries) {
    const document = new URL(html, root);
    assert.ok((await readFile(document, 'utf8')).includes(`"${script}"`), `${html} references ${script}`);
    assert.ok((await readFile(new URL(script, document))).length > 0, `${html} loads ${script}`);
  }
});
