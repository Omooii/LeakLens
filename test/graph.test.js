import { test } from 'node:test';
import assert from 'node:assert/strict';
import { graphData, parseReporterGraph, parsePageGraph, userAri, pageAri, REPORTER_GRAPH_QUERY, GRAPH_OPERATION } from '../src/core/graph.js';

test('operation name matches company_operation rule', () => {
  const [company, operation] = GRAPH_OPERATION.split('_');
  assert.ok(company.length >= 3 && operation.length >= 4);
});

test('graphData rejects HTTP-200 error payloads', () => {
  assert.equal(graphData({ errors: [{ message: 'DataFetchingException' }] }), null);
  assert.equal(graphData(null), null);
  assert.deepEqual(graphData({ data: { x: 1 } }), { x: 1 });
});

test('parseReporterGraph matches issue and extracts people/teams', () => {
  const data = {
    atlassianUserReportedJiraWorkItems: { edges: [{ node: {
      key: 'LT-1', reporter: { accountId: 'a1', name: 'Abi' }, assignee: null } }] },
    atlassianUserInTeams: { edges: [{ node: { displayName: 'Core' } }] },
  };
  const parsed = parseReporterGraph(data, 'LT-1');
  assert.equal(parsed.matched, true);
  assert.equal(parsed.reportedCount, 1);
  assert.deepEqual(parsed.teams, ['Core']);
  assert.deepEqual(parsed.people, [{ accountId: 'a1', name: 'Abi' }]);
  assert.equal(parseReporterGraph(data, 'LT-99').matched, false);
  assert.equal(parseReporterGraph(null, 'LT-1').reportedCount, 0);
});

test('parsePageGraph extracts contributors; userAri format', () => {
  const data = { confluencePageContributors: { edges: [{ node: { accountId: 'a2', name: 'Bo' } }] } };
  assert.deepEqual(parsePageGraph(data).people, [{ accountId: 'a2', name: 'Bo' }]);
  assert.equal(userAri('712020:x'), 'ari:cloud:identity::user/712020:x');
});

test('pageAri includes cloudId segment; reporter query fragments accountId', () => {
  assert.equal(pageAri('cloud-1', '163855'), 'ari:cloud:confluence:cloud-1:page/163855');
  assert.equal(pageAri(null, '163855'), null);
  assert.ok(REPORTER_GRAPH_QUERY.includes('... on AtlassianUser { accountId }'));
  assert.ok(!REPORTER_GRAPH_QUERY.includes('reporter { accountId'));
});
