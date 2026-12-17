import test from 'node:test';
import assert from 'node:assert/strict';
import { scanText, blastRadius, remediationPlan } from '../src/core/scanner.js';

test('detects AWS key and never returns it raw', () => {
  const raw = 'AKIAIOSFODNN7EXAMPLE';
  const [f] = scanText(`key ${raw}`);
  assert.equal(f.type, 'aws-access-key');
  assert.equal(JSON.stringify(f).includes(raw), false);
});
test('ignores placeholders', () => {
  assert.equal(scanText('api_key = "changeme" password: example').length, 0);
});
test('dedupes same secret', () => {
  const s = 'ghp_1234567890abcdefghijklmnopqrstuv';
  assert.equal(scanText(`${s} ${s}`).length, 1);
});
test('blast radius dedupes people and scores public exposure high', () => {
  const b = blastRadius({ people: [{accountId:'1',name:'A'},{accountId:'1',name:'A'},{accountId:'2',name:'B'}], teams:['Core'], watchers:5, visibility:'public', ageDays:60 });
  assert.equal(b.people.length, 2);
  assert.ok(b.score >= 50);
});
test('remediation starts with rotation', () => {
  const plan = remediationPlan({type:'github-token'}, blastRadius({}));
  assert.match(plan[0], /Rotate or revoke/);
});

import { adfToText, MAX_SCAN_CHARS } from '../src/core/scanner.js';

test('ignores placeholder-prefixed values', () => {
  assert.equal(scanText('api_key = your-api-key-here-123456').length, 0);
  assert.equal(scanText('password: changeme-please-12345').length, 0);
});
test('specific pattern wins over generic for same secret (no duplicate)', () => {
  const tok = 'ghp_' + 'A'.repeat(36);
  const findings = scanText(`api_key = ${tok}`);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].type, 'github-token');
});
test('detects slack, jwt and private key header', () => {
  assert.equal(scanText('xoxb-' + '1234567890abc')[0].type, 'slack-token');
  const jwt = ['eyJ' + 'a'.repeat(12), 'b'.repeat(12), 'c'.repeat(12)].join('.');
  assert.equal(scanText(jwt)[0].type, 'jwt');
  assert.equal(scanText('-----BEGIN RSA PRIVATE KEY-----')[0].type, 'private-key');
});
test('input is capped', () => {
  const big = 'x'.repeat(MAX_SCAN_CHARS + 100) + ' AKIA' + 'Z'.repeat(16);
  assert.equal(scanText(big).length, 0);
});
test('adfToText extracts nested text only', () => {
  const adf = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello' }, { type: 'text', text: 'world' }] }] };
  assert.equal(adfToText(adf), 'hello world');
  assert.equal(adfToText(null), '');
});
test('blast radius boundaries', () => {
  assert.equal(blastRadius({}).level, 'low');
  assert.equal(blastRadius({ visibility: 'public', watchers: 99, ageDays: 9999 }).score <= 100, true);
});
