# LeakLens prep research — 13 Dec 2026 (build starts 16 Dec, Tatang approved)

Fresh rebuild only. No old LeakLens code was read or reused. No Atlassian login,
token, deploy, install, or submit was done in prep.

## Verified from current docs
- Codegeist 2026: Forge app, deadline 22 Dec 12:00 PT = 23 Dec 03:00 WIB.
  Submit needs judge installation link + instructions, public YouTube video <5 min.
  Judging 20% each: implementation, design, impact, innovation, presentation.
  Production deploy + Sharing (not org-only) for the installation link;
  licensed/Marketplace-submitted apps cannot use link sharing.
- UI: `jira:globalPage` + UI Kit (`render: native`, resource, resolver function).
  `jira:fullPage`/`confluence:fullPage` deprecated 30 Sep 2026 — do not use.
  Cross-product: `app.compatibility` one required product; Jira required,
  Confluence optional in this scaffold.
- Jira scan: `api.asUser().requestJira` POST `/rest/api/3/search/jql`,
  scope `read:jira-work` (+ `read:jira-user` for people).
- Confluence scan: `requestConfluence` CQL search, scopes
  `read:confluence-content.all` + `search:confluence`.
- Rovo: `rovo:agent` (key/name/prompt/conversationStarters/actions) +
  `action` modules (key/name/function/actionVerb/description/inputs).
  Actions here are GET (read-only) so automation-triggered agents can call them.
  Rovo needs a paid plan site (Standard/Premium trial includes it).
- Teamwork Graph: Preview since 15 Oct 2026. Per-object scopes
  `read:graph:<object>:<product>`; broad `read:graph:jira|confluence` retiring.
  Needed here: issue:jira, page:confluence, user:atlassian, team:atlassian.
  Org admin must grant scopes at install. Missing scope = silently empty
  results, not an error. Calls run asUser only. Curated/registered queries;
  raw Cypher at request time is refused. Max 25 rows/page, keep paging.

## Blockers / risks to test first (17 Dec, in this order)
1. **Confluence-from-Jira 401**: a Dec 2026 community report shows a
   Jira-required/Confluence-optional app getting 401 "scope does not match"
   on every Confluence REST call asApp, and an asUser consent loop.
   Test `scanConfluence` on day one of deploy. Fallbacks: (a) Jira-first
   scanning + Teamwork Graph Confluence page metadata for blast radius;
   (b) flip required product to Confluence and test Jira calls;
   (c) paste-text scan as the guaranteed demo path.
2. **Site/plan**: need Tatang's Atlassian site with Jira + Rovo (paid/trial)
   and org-admin install for graph scopes. Token API from Tatang on 16 Dec.
3. **App id placeholder**: manifest `app.id` must be replaced by
   `forge create`/`forge register` before any deploy. Forge CLI not
   installed in prep (no login allowed); Node here is v24 (CLI needs >=22.23.4).
4. **Name collision**: "LeakLens" title not yet re-checked against
   Marketplace/competitors — check before Devpost submission, show options
   to Tatang if colliding.
5. **Secret handling**: scanner never returns/stores raw secrets
   (fingerprint + mask only). Keep it that way in storage/logs/video;
   demo must use fake planted secrets in a test site.

## Schedule (from rencana-codegeist.md)
14–15 Dec prep (this scaffold) · 16 Dec core build + Tatang token ·
17–18 Dec deploy + install test (Confluence 401 test first) ·
19–20 Dec Rovo polish · 21 Dec video · 22 Dec submit.
