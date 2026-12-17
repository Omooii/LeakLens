// Pure pagination + input-validation helpers for the resolvers.
// Kept dependency-free so `node --test` can cover them without @forge/*
// installed. Added 14 Dec 2026 (deploy-first prep): scans used to read only
// the first 25 results, silently.

export const PAGE_SIZE = 25;
export const MAX_PAGES = 4;
export const MAX_ITEMS = PAGE_SIZE * MAX_PAGES; // 100
export const MAX_QUERY_CHARS = 1000;

// Validate a user-supplied JQL/CQL string. Empty/missing -> fallback.
// Returns { ok: true, query } or { ok: false, error } with a user-safe error.
export function validateQuery(input, fallback, label = 'Query') {
  if (input === undefined || input === null || input === '') {
    return { ok: true, query: fallback };
  }
  if (typeof input !== 'string') {
    return { ok: false, error: `${label} must be text.` };
  }
  const query = input.trim();
  if (!query) return { ok: true, query: fallback };
  if (query.length > MAX_QUERY_CHARS) {
    return { ok: false, error: `${label} is too long (max ${MAX_QUERY_CHARS} characters).` };
  }
  return { ok: true, query };
}

// Drive a paged API to exhaustion or to a hard cap, whichever comes first.
// fetchPage(token) must resolve to { items: [...], nextToken } where a falsy
// nextToken means "no more pages". Token semantics are the caller's business
// (Jira nextPageToken string, Confluence start offset, ...).
// Returns { items, truncated, pages }: truncated is true only when the cap
// stopped us while more data existed — never silently.
export async function collectPages(fetchPage, { maxPages = MAX_PAGES, maxItems = MAX_ITEMS } = {}) {
  const items = [];
  let token;
  let pages = 0;
  let truncated = false;
  while (pages < maxPages) {
    const page = await fetchPage(token);
    pages += 1;
    const batch = Array.isArray(page?.items) ? page.items : [];
    const room = maxItems - items.length;
    if (batch.length > room) {
      items.push(...batch.slice(0, room));
      truncated = true;
      break;
    }
    items.push(...batch);
    token = page?.nextToken;
    if (!token) break;
    if (pages >= maxPages || items.length >= maxItems) {
      truncated = true;
      break;
    }
  }
  return { items, truncated, pages };
}

// User-safe error text: status code only, never the raw error/stack/body
// (Atlassian error bodies can echo query text and internals).
export function safeError(label, status) {
  // Confluence not added to the site answers 404 (seen live 17 Dec 2026 on
  // a Jira-only free site). That is a setup state, not a scan failure: say
  // so plainly and reassure that the other scans still work, instead of a
  // raw "(404)" that reads as broken to judges on Jira-only sites.
  if (label.startsWith('Confluence') && status === 404) {
    return 'Confluence is not active on this site yet, so there are no pages to scan. ' +
      'Add Confluence in Atlassian Administration to enable this scan. ' +
      'Paste and Jira scans work without it.';
  }
  return Number.isInteger(status)
    ? `${label} failed (${status}). Try again, or narrow the search.`
    : `${label} failed. Try again, or narrow the search.`;
}
