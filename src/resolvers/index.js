import ResolverModule from '@forge/resolver';
import apiModule, { route } from '@forge/api';

// @forge/* ship CommonJS with __esModule; under ESM ("type":"module") and
// Forge's webpack bundle the default import is the namespace object, not the
// class/API itself ("out_namespaceObject is not a constructor", 17 Dec 2026).
// Unwrap .default when present so both bundler and plain Node work.
const Resolver = ResolverModule.default ?? ResolverModule;
const api = apiModule.default ?? apiModule;
import { scanText, blastRadius, remediationPlan, adfToText } from '../core/scanner.js';
import { PAGE_SIZE, validateQuery, collectPages, safeError } from '../core/paging.js';
import { GRAPH_OPERATION, REPORTER_GRAPH_QUERY, PAGE_GRAPH_QUERY, userAri, pageAri, graphData, parseReporterGraph, parsePageGraph } from '../core/graph.js';

// Teamwork Graph enrichment: curated queries only, asUser (permission-
// filtered). Failure/empty graph never blocks the scan; it is logged so
// empty rows are not mistaken for proof. Returns null on any failure.
async function graphQuery(query, variables) {
  try {
    const res = await api.asUser().requestTeamworkGraph(query, variables, GRAPH_OPERATION);
    const payload = typeof res?.json === 'function' ? await res.json() : res;
    return graphData(payload);
  } catch (e) { console.log('teamwork-graph call failed:', e?.message ?? e); return null; }
}

function withRemediation(finding) {
  const blast = finding.blast ?? blastRadius({});
  return { ...finding, blast, remediation: remediationPlan(finding, blast) };
}

const resolver = new Resolver();

resolver.define('scanText', async ({ payload }) => {
  if (payload?.text !== undefined && typeof payload.text !== 'string') {
    return { error: 'Text to scan must be text.', findings: [] };
  }
  return { findings: scanText(payload?.text ?? '', { kind: 'paste' }).map(withRemediation) };
});

resolver.define('scanJira', async ({ payload }) => {
  const check = validateQuery(payload?.jql, 'updated >= -30d ORDER BY updated DESC', 'JQL');
  if (!check.ok) return { error: check.error, findings: [] };
  try {
    // /search/jql pages via nextPageToken (no total count). Cap: 4 pages /
    // 100 issues; `truncated` tells the UI honestly when the cap stopped us.
    const { items: issues, truncated } = await collectPages(async (nextPageToken) => {
      const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          jql: check.query,
          maxResults: PAGE_SIZE,
          ...(nextPageToken ? { nextPageToken } : {}),
          fields: ['summary', 'description', 'reporter', 'assignee', 'watches', 'created'],
        }),
      });
      if (!res.ok) throw Object.assign(new Error('jira search'), { status: res.status });
      const data = await res.json();
      return { items: data.issues ?? [], nextToken: data.nextPageToken || null };
    });
    const findings = [];
    for (const issue of issues) {
      const found = scanText(
        `${issue.fields?.summary ?? ''}\n${adfToText(issue.fields?.description)}`,
        { kind: 'jira', key: issue.key });
      if (!found.length) continue;
      let people = [issue.fields?.reporter, issue.fields?.assignee].filter(Boolean)
        .map(u => ({ accountId: u.accountId, name: u.displayName }));
      let teams = [];
      let graph = null;
      const reporterId = issue.fields?.reporter?.accountId;
      if (reporterId) {
        const data = await graphQuery(REPORTER_GRAPH_QUERY, { userId: userAri(reporterId) });
        if (data) {
          const parsed = parseReporterGraph(data, issue.key);
          graph = { source: 'teamwork-graph', reportedItems: parsed.reportedCount, matchedIssue: parsed.matched, teams: parsed.teams };
          console.log(`teamwork-graph ${issue.key}: reported=${parsed.reportedCount} matched=${parsed.matched} teams=${parsed.teams.length}`);
          if (parsed.people.length) people = parsed.people;
          teams = parsed.teams;
        }
      }
      const blast = blastRadius({
        people, teams,
        watchers: issue.fields?.watches?.watchCount ?? 0,
        visibility: 'project',
        ageDays: issue.fields?.created ? Math.max(0, (Date.now() - Date.parse(issue.fields.created)) / 86400000) : 0,
      });
      findings.push(...found.map(f => withRemediation({ ...f, blast, graph })));
    }
    return { findings, scanned: issues.length, truncated };
  } catch (e) {
    return { error: safeError('Jira search', e?.status), findings: [] };
  }
});

// NOTE (prep research, 13 Dec): Confluence REST from a Jira-required app has a
// reported 401 "scope does not match" failure. Test this FIRST on deploy day
// (pulled forward to 15 Dec, see docs/DEPLOY-FIRST.md); fallback is Teamwork
// Graph page metadata + Jira-first scanning. See docs/RESEARCH.md.
resolver.define('scanConfluence', async ({ payload, context }) => {
  const check = validateQuery(payload?.cql, 'type=page ORDER BY lastmodified DESC', 'CQL');
  if (!check.ok) return { error: check.error, findings: [] };
  try {
    // Confluence pages via start/limit; `_links.next` present = more pages.
    // Same cap as Jira: 4 pages / 100 pages of content, honest `truncated`.
    const { items: pages, truncated } = await collectPages(async (start = 0) => {
      const res = await api.asUser().requestConfluence(
        route`/wiki/rest/api/content/search?cql=${check.query}&start=${start}&limit=${PAGE_SIZE}&expand=body.storage,space,history`);
      if (!res.ok) throw Object.assign(new Error('confluence search'), { status: res.status });
      const data = await res.json();
      const results = data.results ?? [];
      const nextStart = start + results.length;
      return { items: results, nextToken: data._links?.next && results.length ? nextStart : null };
    });
    const findings = [];
    for (const page of pages) {
      const found = scanText(
        `${page.title ?? ''}\n${page.body?.storage?.value ?? ''}`, { kind: 'confluence', id: page.id, title: page.title });
      if (!found.length) continue;
      let people = [];
      let graph = null;
      const ari = pageAri(context?.cloudId, page.id);
      const data = ari ? await graphQuery(PAGE_GRAPH_QUERY, { id: ari }) : null;
      if (!ari) console.log('teamwork-graph page skipped: no cloudId in context');
      if (data) {
        people = parsePageGraph(data).people;
        graph = { source: 'teamwork-graph', contributors: people.length };
        console.log(`teamwork-graph page ${page.id}: contributors=${people.length}`);
      }
      const blast = blastRadius({ people, visibility: 'space' });
      findings.push(...found.map(f => withRemediation({ ...f, blast, graph })));
    }
    return { findings, scanned: pages.length, truncated };
  } catch (e) {
    return { error: safeError('Confluence search', e?.status), findings: [] };
  }
});

export const handler = resolver.getDefinitions();

export async function scanTextAction(payload) {
  if (payload?.text !== undefined && typeof payload.text !== 'string') {
    return { error: 'Text to scan must be text.', findings: [] };
  }
  return { findings: scanText(payload?.text ?? '', { kind: 'rovo' }).map(withRemediation) };
}
export async function blastRadiusAction(payload) {
  const clamp = (v, max) => Math.min(max, Math.max(0, Number(v) || 0));
  return blastRadius({
    visibility: payload?.visibility ?? 'restricted',
    watchers: clamp(payload?.watchers, 100000),
    ageDays: clamp(payload?.ageDays, 36500),
    people: Array.from({ length: clamp(payload?.peopleCount, 100) }, (_, i) => ({ accountId: `p${i}` })),
    teams: Array.from({ length: clamp(payload?.teamCount, 20) }, (_, i) => `team-${i}`),
  });
}
export async function remediationAction(payload) {
  return { steps: remediationPlan({ type: payload?.findingType ?? 'secret' }, blastRadius({})) };
}
