// Teamwork Graph curated-query helpers (pure, testable without @forge/*).
// Scopes used: read:graph:issue:jira + read:graph:user:atlassian
// (atlassianUserReportedJiraWorkItems), read:graph:team:atlassian
// (atlassianUserInTeams), read:graph:page:confluence +
// read:graph:user:atlassian (confluencePageContributors).
// Operation name must match [company]_[operation], company >= 3 chars,
// operation >= 4 chars, or the API returns HTTP 200 + DataFetchingException.

export const GRAPH_OPERATION = 'leaklens_blastRadius';

// reporter/assignee are the User interface (id + name only); accountId
// exists only on AtlassianUser, so it needs an inline fragment — selecting
// it directly is a FieldUndefined validation error (live log 17 Dec 10:45).
export const REPORTER_GRAPH_QUERY = `query leaklens_blastRadius($userId: ID!) {
  atlassianUserReportedJiraWorkItems(userId: $userId, first: 25) {
    edges { node { ... on JiraWorkItem { id key summary reporter { id name ... on AtlassianUser { accountId } } assignee { id name ... on AtlassianUser { accountId } } } } }
  }
  atlassianUserInTeams(userId: $userId, first: 25) {
    edges { node { ... on AtlassianTeam { id displayName } } }
  }
}`;

export const PAGE_GRAPH_QUERY = `query leaklens_blastRadius($id: ID!) {
  confluencePageContributors(id: $id, first: 25) {
    edges { node { ... on AtlassianUser { accountId name } } }
  }
}`;

export function userAri(accountId) {
  return `ari:cloud:identity::user/${accountId}`;
}

// Page ARIs need the site/cloud id segment: ari:cloud:{app}:{siteId}:
// {type}/{id}. Omitting it is "Invalid ARI string" (live log 17 Dec 10:42).
export function pageAri(cloudId, pageId) {
  return cloudId ? `ari:cloud:confluence:${cloudId}:page/${pageId}` : null;
}

// GraphQL errors arrive with HTTP 200; surface them instead of treating
// an error payload as "no rows" (missing scope also returns empty rows,
// so empty must never be reported as proof the graph works).
export function graphData(payload) {
  if (!payload || typeof payload !== 'object') return null;
  if (Array.isArray(payload.errors) && payload.errors.length) {
    console.log('teamwork-graph errors:', payload.errors.map(e => e.message).join('; '));
    return null;
  }
  return payload.data ?? null;
}

export function parseReporterGraph(data, issueKey) {
  const items = (data?.atlassianUserReportedJiraWorkItems?.edges ?? [])
    .map(e => e?.node).filter(Boolean);
  const teams = (data?.atlassianUserInTeams?.edges ?? [])
    .map(e => e?.node?.displayName).filter(Boolean);
  const match = items.find(i => i.key === issueKey) ?? null;
  const people = [match?.reporter, match?.assignee].filter(Boolean)
    .map(u => ({ accountId: u.accountId, name: u.name }));
  return { reportedCount: items.length, matched: Boolean(match), people, teams };
}

export function parsePageGraph(data) {
  const people = (data?.confluencePageContributors?.edges ?? [])
    .map(e => e?.node).filter(Boolean)
    .map(u => ({ accountId: u.accountId, name: u.name }));
  return { people };
}
