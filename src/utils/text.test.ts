import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Person } from '../schema.ts';
import { addBullets, continueBullets, normalizeBullets } from './bullets.ts';
import { findNodeByLabel, getNodeLabel } from './nodeLabels.ts';

const apply = (text: string, edit: ReturnType<typeof continueBullets>) =>
  edit && text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);

test('bullets are added, continued and ended', () => {
  assert.equal(apply('', addBullets('', 0, 0)), '- ');
  assert.equal(apply('a\nb\n- c', addBullets('a\nb\n- c', 2, 7)), 'a\n- b\n- c');
  assert.equal(apply('- a', continueBullets('- a', 3)), '- a\n- ');
  assert.equal(apply('- a\n- ', continueBullets('- a\n- ', 6)), '- a\n');
  assert.equal(continueBullets('plain', 5), null);
  assert.equal(normalizeBullets('• a\n•b'), '- a\n- b');
});

test('nodes are found by name, and by id when names repeat', () => {
  const people = ['Ram', 'Sita', 'ram'].map((name, index) => ({ id: index + 1, name, about: '', x: 0, y: 0, z: 0 }) as Person);
  assert.equal(findNodeByLabel(' sita ', people)?.id, 2);
  assert.equal(getNodeLabel(people[2], people), 'ram (#3)');
  assert.equal(findNodeByLabel('ram (#3)', people)?.id, 3);
  assert.equal(findNodeByLabel('ram', people), undefined);
});
