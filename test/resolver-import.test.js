import { test } from 'node:test';
import assert from 'node:assert/strict';

// Regression 17 Dec 2026: ESM default import of CJS @forge/resolver gave the
// namespace object, so `new Resolver()` threw "out_namespaceObject is not a
// constructor" in the deployed bundle (and "Resolver is not a constructor"
// in plain Node). Importing the resolver module must succeed and expose a
// callable handler plus working Rovo actions.
test('resolver module imports and handler is callable', async () => {
  const mod = await import('../src/resolvers/index.js');
  assert.equal(typeof mod.handler, 'function');
  const res = await mod.scanTextAction({ text: 'nothing secret here' });
  assert.deepEqual(res.findings, []);
});
