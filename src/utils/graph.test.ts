import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { STORAGE_KEY } from '../constants.ts';
import type { Graph } from '../schema.ts';
import {
  addCommunication,
  addConnection,
  addPerson,
  type GraphChange,
  removeConnection,
  removePerson,
  updatePerson,
} from './graphChanges.ts';
import { EMPTY_GRAPH, parseGraph, readGraph, writeGraph } from './graphStorage.ts';

const stored = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  },
});

const apply = (change: GraphChange) => writeGraph(change(readGraph()));
const makePerson = (name: string) => ({ name, about: '', x: 0, y: 0, z: 0 });

beforeEach(() => {
  stored.clear();
  assert.deepEqual(readGraph(), EMPTY_GRAPH);
  apply(addPerson(makePerson('Ada')));
  apply(addPerson(makePerson('Grace')));
  apply(addPerson(makePerson('Lin')));
  apply(addConnection(1, 2));
  apply(addConnection(2, 3));
  apply(addCommunication(1, { date: '2026-12-27', channel: 'call', summary: 'Hello' }));
});

test('changes persist, and deletes take dependent records with them', () => {
  assert.equal(apply(updatePerson(1, { x: 9 })).people[0].name, 'Ada');
  assert.equal(readGraph().people[0].x, 9);
  assert.throws(() => apply(updatePerson(99, { x: 1 })), /no longer exists/);

  assert.equal(apply(removeConnection(2)).communications.length, 1);
  const graph = apply(removePerson(1));
  assert.deepEqual([graph.people.length, graph.connections.length, graph.communications.length], [2, 0, 0]);
});

test('invalid changes are rejected and leave storage untouched', () => {
  const before = stored.get(STORAGE_KEY);
  assert.throws(() => apply(addPerson(makePerson('  '))), /Name is required/);
  assert.throws(() => apply(addConnection(2, 1)), /already connected/);
  assert.throws(() => apply(addConnection(1, 1)), /itself/);
  assert.throws(() => apply(addConnection(1, 99)), /missing/);
  assert.equal(stored.get(STORAGE_KEY), before);
});

test('imports round-trip, and broken files or storage are refused', () => {
  const graph = readGraph();
  const corrupt = (changes: Partial<Graph>) => () => parseGraph(JSON.stringify({ ...graph, ...changes }));
  assert.deepEqual(parseGraph(JSON.stringify(graph)), graph);
  assert.throws(corrupt({ people: [graph.people[0], ...graph.people] }), /same id/);
  assert.throws(corrupt({ connections: [] }), /missing/);
  assert.throws(() => parseGraph('{}'));
  assert.throws(() => parseGraph('nope'), /valid JSON/);

  stored.set(STORAGE_KEY, 'nope');
  assert.throws(() => apply(addPerson(makePerson('Eve'))), /can’t be read/);
  assert.equal(stored.get(STORAGE_KEY), 'nope');
});
