import test from 'node:test';
import assert from 'node:assert/strict';
import { validateQuery, collectPages, safeError, MAX_QUERY_CHARS } from '../src/core/paging.js';

test('validateQuery falls back on empty/missing and trims', () => {
  assert.deepEqual(validateQuery(undefined, 'FB'), { ok: true, query: 'FB' });
  assert.deepEqual(validateQuery('   ', 'FB'), { ok: true, query: 'FB' });
  assert.deepEqual(validateQuery('  type=page  ', 'FB'), { ok: true, query: 'type=page' });
});
test('validateQuery rejects non-string and overlong input', () => {
  assert.equal(validateQuery(42, 'FB', 'JQL').ok, false);
  const long = validateQuery('x'.repeat(MAX_QUERY_CHARS + 1), 'FB', 'CQL');
  assert.equal(long.ok, false);
  assert.match(long.error, /CQL is too long/);
  assert.equal(validateQuery('x'.repeat(MAX_QUERY_CHARS), 'FB').ok, true);
});
test('collectPages follows tokens to exhaustion', async () => {
  const seen = [];
  const { items, truncated, pages } = await collectPages(async (token) => {
    seen.push(token);
    if (!token) return { items: [1, 2], nextToken: 't2' };
    if (token === 't2') return { items: [3], nextToken: 't3' };
    return { items: [4, 5], nextToken: null };
  });
  assert.deepEqual(items, [1, 2, 3, 4, 5]);
  assert.deepEqual(seen, [undefined, 't2', 't3']);
  assert.equal(truncated, false);
  assert.equal(pages, 3);
});
test('collectPages stops at page cap and flags truncation honestly', async () => {
  let calls = 0;
  const { items, truncated, pages } = await collectPages(async () => {
    calls += 1;
    return { items: Array.from({ length: 25 }, (_, i) => i), nextToken: 'more' };
  });
  assert.equal(calls, 4);
  assert.equal(pages, 4);
  assert.equal(items.length, 100);
  assert.equal(truncated, true);
});
test('collectPages slices oversized page at item cap and flags truncation', async () => {
  const { items, truncated } = await collectPages(
    async () => ({ items: Array.from({ length: 250 }, (_, i) => i), nextToken: null }),
  );
  assert.equal(items.length, 100);
  assert.equal(truncated, true);
});
test('collectPages exact cap with no more data is not truncated', async () => {
  let n = 0;
  const { items, truncated } = await collectPages(async () => {
    n += 1;
    return { items: Array.from({ length: 25 }, (_, i) => i), nextToken: n < 4 ? 'more' : null };
  });
  assert.equal(items.length, 100);
  assert.equal(truncated, false);
});
test('collectPages propagates fetch errors (resolver turns them user-safe)', async () => {
  await assert.rejects(
    collectPages(async () => { throw Object.assign(new Error('boom'), { status: 401 }); }),
    /boom/,
  );
});
test('safeError shows status only, never raw detail', () => {
  assert.match(safeError('Jira search', 401), /Jira search failed \(401\)/);
  assert.match(safeError('Confluence search', undefined), /^Confluence search failed\./);
  assert.equal(safeError('Jira search', 'stack trace here').includes('stack'), false);
});
test('safeError explains Confluence-not-active 404 as a setup state', () => {
  const msg = safeError('Confluence search', 404);
  assert.match(msg, /not active on this site yet/);
  assert.match(msg, /Paste and Jira scans work without it/);
  assert.equal(msg.includes('404'), false);
  // Other Confluence errors and Jira 404 keep the generic form.
  assert.match(safeError('Confluence search', 401), /failed \(401\)/);
  assert.match(safeError('Jira search', 404), /failed \(404\)/);
});
