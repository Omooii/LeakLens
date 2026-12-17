# LeakLens deploy-first — 15 Dec 2026 (pulled forward from 17–18 Dec)

Tatang's call (14 Dec evening): "Deploy dulu baru kita tau nanti apa yang
kurang sebelum submit, semua sudah siap dan di cek ulang." So deploy is now a
discovery step, not the finish line. Deadline stays **23 Dec 03:00 WIB**;
planned submit 22 Dec. Nothing here is submitted until the recheck at the
bottom passes.

## Who does what

**Only Tatang (identity-bound, never via chat):**
1. Atlassian account + site (Jira required; Confluence on same site if possible).
2. Create the API token himself and enter it where the Forge CLI / secure
   prompt asks — **never paste the token in chat**.
3. `forge login` approval in his browser, and org-admin install approval
   (graph scopes need org admin grant) on his site.
4. Confirm the site plan: Rovo needs paid/trial (Standard/Premium trial
   includes it). If the site is Free, start the trial himself or tell Boone —
   Rovo agent/actions then cannot be verified and the demo plan changes.

**Boone (everything else, after Tatang's login exists):**
- Install Forge CLI, `npm install` (deps pinned exact 14 Dec), run tests.
- `forge register`/`forge create` to replace the placeholder `app.id`
  (manifest line 94) — only after Tatang's login, never before.
- `forge deploy` (development environment first), `forge install` on the site,
  read `forge logs`, fix, redeploy. Production deploy + Sharing for the judge
  installation link only at submit time, after recheck.

## Prep verified 17 Dec 2026 morning (Boone side, before token)

- Tatang created site **leaklens-tatang.atlassian.net** + Jira space
  "LeakLens Test" (17 Dec ~07:27 WIB); he is creating API token
  `forge-leaklens` himself — token never via chat.
- Forge CLI **16.2.0** installed globally, `npm install` done
  (package-lock.json generated), `npm test` **19/19 pass**.
- `forge lint` requires login first (`NOT_LOGGED_IN`); it also accepts
  `FORGE_EMAIL` + `FORGE_API_TOKEN` env vars.
- Gotcha: Forge config writes under `~` (and workspace) fail with
  `EPERM chown .../config.json.tmp-*`. Workaround verified:
  `HOME=/tmp/forgehome` + `forge settings set usage-analytics false
  --non-interactive`, then run forge with that HOME and absolute paths.
  `/tmp` is ephemeral — redo the settings line after a VM restart.

## Sequence for 15 Dec

1. Tatang: site ready + token created + `forge login` done (his hands).
2. Boone: CLI install, `npm install`, `npm test` (19/19 baseline), register
   app id, `forge deploy`, `forge install` to Jira.
3. **Confluence-from-Jira 401 test FIRST** (before any polish): open the app,
   run "Scan recent Confluence pages" once. Also run Jira scan + paste scan
   as controls. Record exact status/error in QA doc.
   - If Confluence works → keep Jira-required/Confluence-optional as is.
   - If 401 "scope does not match" → fallbacks in order: (a) Jira-first
     scanning + Teamwork Graph Confluence page metadata for blast radius;
     (b) flip required product to Confluence and retest Jira calls;
     (c) paste-text scan as the guaranteed demo path. Decide same day with
     Tatang; do not burn 16–18 Dec hoping.
4. Rovo check: confirm agent appears and the 3 GET actions answer
   (scan-text, blast-radius, remediation). If plan blocks Rovo, note it and
   lean the demo on UI + graph.
5. **Teamwork Graph decision point (15–16 Dec, hard):** 4 graph scopes are
   declared (`read:graph:issue:jira`, `read:graph:page:confluence`,
   `read:graph:user:atlassian`, `read:graph:team:atlassian`) with zero graph
   code. Either (i) implement curated-query blast radius — the differentiator
   + bonus track — and prove it returns non-empty rows on the real site
   (missing scope = silently empty, so empty ≠ working), or (ii) drop all 4
   scopes before submit. Unused scopes = install friction + review risk.
   No third option at submit time.
6. Seed demo data: fake planted secrets only, in Tatang's test site.
   Never real secrets in issues/pages/video/logs.

## Recheck checklist before submit (22 Dec, all must be green)

- [ ] `npm test` green; count recorded in QA doc.
- [ ] Production deploy done; Sharing on (not org-only); judge installation
      link opens and installs clean on a fresh site view.
- [ ] Jira scan, Confluence scan (or chosen fallback), paste scan all proven
      live; truncation notice shows past 100 items.
- [ ] Rovo agent + 3 actions proven live, or honestly cut from the pitch.
- [ ] Graph: implemented-and-proven OR scopes dropped. No declared-but-dead scopes.
- [ ] No raw secret anywhere: UI, logs, storage, README, video (masked +
      fingerprint only). Demo secrets are fake.
- [ ] README for judges: install link, setup steps, architecture, privacy
      note, screenshots. Name note: no "LeakLens" on Atlassian Marketplace
      (checked 14 Dec), but the exact name exists elsewhere (VS Code
      extension, GitHub scanner, PyPI) and LeakRadar is a close Atlassian
      competitor — pitch must differentiate (blast radius + rotation order),
      rename only if Tatang decides.
- [ ] Video public on YouTube, <5 min, simple English script + Indonesian
      translation prepared for Tatang.
- [ ] Devpost fields complete; submit 22 Dec, deadline 23 Dec 03:00 WIB.

## Deploy executed 17 Dec 2026 (~08:10–08:35 WIB)

- Tatang created site leaklens-tatang.atlassian.net + Jira space
  "LeakLens Test" and API token `forge-leaklens`; by his explicit choice
  the token was sent once, stored mode 600 at `.forge/api-token`
  (gitignored), to be revoked after submit. Forge login done as
  Abi Tatang with `HOME=/tmp/forgehome` workaround.
- Developer Space created: **LeakLens**
  (`8a16b55d-fea0-46cf-b128-2e5e158d1975`) — register first failed
  `MISSING_INPUT` because no Developer Space existed.
- App registered: **LeakLens**, app id
  `ari:cloud:ecosystem::app/e18fb0a9-0dce-40a2-835e-dabb46f8552e`
  (manifest placeholder replaced by `forge register`).
- `forge lint`: **No issues found.**
- First `forge deploy` (development) FAILED:
  `MANIFEST_VALIDATION_FAILED: Agent not allowed` for agent
  `leaklens-guide` (requestId 64582db18fd34741a800b3799c4d549d) —
  Rovo deploy-time safety screening. Fix: reworded agent description,
  conversation starters and `prompts/prompt.md` to defensive framing
  (team reviews its own workspace against a credential-safety checklist,
  people decide, findings redacted). One intermediate lint error:
  description >255 chars, shortened to 157.
- One deploy attempt then failed `ARTIFACT_UPLOAD_FAILED` 403
  "Request has expired" (presigned upload window); immediate retry
  succeeded.
- **Deployed: LeakLens version 2.0.0 to development.** Runs on
  Atlassian eligible. No production deploy, no sharing, no Devpost
  submit.
- **Installed in Jira** on leaklens-tatang.atlassian.net
  (development, version 2, Up-to-date; installation
  `b9683981-9baf-49b8-ac88-01df064f4310`). All 8 scopes granted at
  install, including the 4 Teamwork Graph scopes — no org-admin
  approval block. App URL:
  https://leaklens-tatang.atlassian.net/jira/apps/e18fb0a9-0dce-40a2-835e-dabb46f8552e/1c143023-a9c9-4623-839c-5365427c6962
- **Confluence install FAILED:** `PRODUCT_NOT_ACTIVATED` — Confluence
  is not enabled on the site. Tatang must enable Confluence (free) on
  leaklens-tatang.atlassian.net before the Confluence scan / 401 test
  can run. This is now the first blocker.
- Still unproven: UI rendering in Jira, Jira scan live, Confluence
  scan/401, Rovo agent visibility + 3 actions on Tatang's plan,
  Teamwork Graph scopes returning data (declared, zero graph code —
  implement-or-drop decision still open).

## "(null) - null" globalPage error 17 Dec 08:34 WIB — diagnosis + fix

- Tatang opened the app URL on his phone and got Jira's generic
  "(null) Encountered a null - null error while loading this page".
- URL format verified correct per Atlassian docs:
  `/jira/apps/{appId}/{envId}`; envId `1c143023-...` is the
  DEVELOPMENT environment (confirmed `forge environments list`).
  Installation b9683981... version 2 Up-to-date in Jira.
- `forge logs -e development` empty: resolver never invoked, failure
  was at page render, not backend.
- Root cause found in frontend: `TextArea` used a `label` prop that
  does not exist in @forge/react 12.6.1 UI Kit 2 (TextAreaProps has
  name/id/placeholder/value/onChange, no label) and had no `name`.
  Fixed: separate `Label labelFor="paste-text"` + TextArea
  id/name/placeholder. Lozenge/Stack/Heading props verified valid
  against @atlaskit/forge-react-types.
- npm test 19/19, forge lint clean, deployed development **2.1.0**
  (same major 2, install Up-to-date, no upgrade needed).
- Note: VM restart during first deploy attempt wiped global Forge
  CLI + /tmp/forgehome; reinstalled @forge/cli@16.2.0 and re-logged
  in from .forge/api-token. Several deploy attempts failed with
  TLS socket disconnects before succeeding — network flakiness,
  not app code.
- Verification pending Tatang: reopen the same URL (or Jira Apps
  menu > LeakLens) on phone; UI should render heading + paste box
  + 3 scan buttons. If null-null persists, next suspects are
  mobile-browser/session, try Apps menu entry and desktop mode.

## Resolver constructor error 17 Dec 09:25 WIB — diagnosis + fix

- UI rendered on Tatang's phone (2.1.0 fix confirmed) but Scan text
  failed: "out_namespaceObject is not a constructor". forge logs:
  stack at resolvers/index.js:6 `new Resolver()`, repeated 02:25 UTC.
- Root cause: ESM/CJS interop. "type":"module" + CJS @forge/resolver
  (exports.default = Resolver, __esModule) makes the default import
  the namespace object in both Forge's webpack bundle and plain Node
  (reproduced locally). @forge/api default had the same latent bug
  (api.asUser would have failed next).
- Fix in src/resolvers/index.js: import module, unwrap
  `.default ?? module` for Resolver and api; named `route` unchanged.
  Regression test test/resolver-import.test.js imports the resolver
  module and calls scanTextAction. npm test 20/20, lint clean.
- Deployed development **2.2.0**, install v2 Up-to-date. No
  production/share/submit. End-to-end phone verification pending
  Tatang (fake ghp_ token paste -> redacted critical finding).

## Live proof + Teamwork Graph + UI polish 17 Dec 2026 (~09:34–09:45 WIB)

- 09:34 WIB paste scan proven live on Tatang's phone: critical
  github-token, redacted `ghp_…wx (38 chars)`, fingerprint shown.
- 09:35 WIB Jira scan: 0 items (empty space); Confluence scan 404
  (Confluence not activated yet — Tatang activating).
- Seed issue LT-1 created via REST with fake token; 09:37 WIB Jira
  scan found LT-1: critical, Blast radius low (19/100), 1 people,
  1 watchers. Paste + Jira paths proven live.
- Teamwork Graph decision: IMPLEMENT (real API exists). Preview API
  since 15 Oct 2026; curated GraphQL fields via
  `api.asUser().requestTeamworkGraph(query, variables, operationName)`
  (@forge/api 8.6.0 types verified). Operation name must be
  `company_operation` (ours: `leaklens_blastRadius`) or HTTP 200 +
  DataFetchingException. Schema fetched from site
  `/gateway/api/graphql/twg/schema` (200, 173 KB) to verify fields:
  `atlassianUserReportedJiraWorkItems`, `atlassianUserInTeams`,
  `confluencePageContributors`; JiraWorkItem has key/summary/
  reporter/assignee (not `title`).
- Implemented `src/core/graph.js` + resolver enrichment: Jira findings
  query reporter graph (reported items + teams), people/teams merge
  into blast radius, `graph.matchedIssue` surfaced in UI; Confluence
  findings query page contributors. All 4 graph scopes now have code
  paths. Graph failure/empty never blocks scan and is logged
  (`teamwork-graph LT-1: reported=N matched=... teams=N`) because
  missing scope silently returns empty rows.
- Direct proof attempt: POST to TWG endpoint with API token ->
  401 "API tokens are not supported for TWG endpoint" (schema GET
  works, queries need app/user context). Non-empty-row proof
  therefore needs Tatang to tap "Scan recent Jira issues" once on
  2.3.0, then Boone reads `forge logs` for the teamwork-graph line
  and Tatang screenshots the "Teamwork Graph: issue confirmed" line.
- UI polish: duplicate LeakLens heading removed (page title remains);
  remediation steps (rotation-first) now shown per finding in UI and
  returned by paste/Rovo scan actions.
- npm test 24/24 (4 new graph tests), forge lint clean, deployed
  development **2.3.0**, install v2 Up-to-date. No production deploy
  by Boone, no sharing, no submit. (CLI shows a production
  environment record from registration; nothing deployed there by us.)
- Rovo: agent `leaklens-guide` + 3 GET actions (scan-text,
  blast-radius, remediation-plan) are in the deployed manifest and
  passed deploy-time screening after defensive rewording; no CLI
  command lists Rovo agents. Visibility depends on site plan
  (Rovo needs paid/trial; Standard/Premium trial includes it) —
  Tatang phone test steps prepared in QA doc.

## Confluence activated + installed + seeded 17 Dec 2026 (~10:23–10:40 WIB)

- Confluence activated agent-side with Tatang approval, no payment:
  Standard trial immediately downgraded to **Free** on
  leaklens-tatang.atlassian.net.
- Deployed development **2.4.0** (includes paging safeError fix:
  Confluence-not-active now honest message, not raw 404). npm test
  25/25, forge lint clean.
- **Installed in Confluence** complete; installation list shows Jira
  (required) + Confluence, version 2, Up-to-date, all 8 scopes.
- Seed: space **LLTEST** "LeakLens Test" created; page
  **163855 "Demo deploy notes (fake secret)"** with fake ghp_ token:
  https://leaklens-tatang.atlassian.net/wiki/spaces/LLTEST/pages/163855/Demo+deploy+notes+fake+secret
  Verified via REST content get (status current, fake token in body)
  and space page list. CQL search did not return it yet minutes
  after creation (indexing lag; template pages returned first) —
  Tatang scan tap may need a retry if scanned count misses it.
- Remaining: Tatang taps Scan recent Confluence pages + Scan recent
  Jira issues (graph proof) screenshots, Rovo agent test,
  production deploy + sharing + judge link, README/screenshots,
  video, submit 22 Dec before 23 Dec 03:00 WIB. No production/
  share/submit yet.

## Live scans + graph fix 17 Dec 2026 (10:42–11:00 WIB)

- Confluence scan LIVE 10:42: 8 items, critical finding, blast
  18/100. Jira scan LIVE 10:45: LT-1 critical, blast 19/100.
  Paste/Jira/Confluence scans all proven live.
- Teamwork Graph NOT yet proven: logs showed Invalid ARI (page,
  missing cloudId) + FieldUndefined accountId on User interface
  (reporter/assignee). Fixed in development **2.5.0** (inline
  fragment + pageAri with context.cloudId), tests 26/26, lint
  clean. Needs Tatang re-tap both scans + log line
  reported=/matched=true as non-empty-row proof.
- Remaining: graph re-tap proof, Rovo agent test, production +
  sharing + judge link, README/screenshots, video, submit 22 Dec.

## GitHub repo (17 Dec 2026)
Local git initialized, commit a429f3e, 17 files, secret scan clean (.forge/ ignored, no ATATT pattern staged). Public repo creation via GitHub connector failed 403 "Resource not accessible by integration" — Tatang must create empty public repo Omooii/LeakLens (no README) himself, then Boone pushes snapshot via push-files and sets About/topics if tooling allows.

Update 17 Dec 11:26 WIB: Tatang created empty public repo
https://github.com/Omooii/LeakLens; snapshot pushed via connector
push-files, 18 files, GitHub commit
860c3710683460b0f2f65b6a99755abe1b918c7a, README verified via API.
Secret re-scan before push clean (.forge/ ignored, only ATATT word
mention in docs, fake ghp_1234 demo labelled fake). About/topics:
no update-repository tool in connector catalog — Tatang sets manually
if wanted. Graph re-tap proof done 11:15 WIB (UI: issue confirmed in
graph, reporter 5 reported items).

## Demo video public (17 Dec 2026 11:42 WIB)
- Tatang uploaded demo to YouTube: https://youtu.be/JU469TMwWlI
  Title "LeakLens — Who Could See That Leaked Key? | Codegeist 2026 Demo",
  author AbiTatang. Verified public via YouTube oEmbed HTTP 200
  (title/author match) 17 Dec ~11:43 WIB. Duration 65.5s (<5 min).
- Recheck item "Video public on YouTube" DONE. Remaining: Rovo
  provisioning/agent test, production deploy + sharing + judge link,
  Devpost fields/submit 22 Dec.

## Production deploy 17 Dec 2026 (~11:45 WIB)
- npm test 26/26, forge lint clean.
- `forge deploy -e production --non-interactive` SUCCESS:
  production version **2.0.0** (major 2; production env numbering
  starts at 2.0.0, same code as development 2.5.0), Runs on
  Atlassian eligible. Deploy list: 2026-12-17T04:45Z production
  major 2 Success.
- Development install on leaklens-tatang (Jira required +
  Confluence, v2 Up-to-date) unaffected; production not installed
  over it, to keep proven dev proof intact.
- Sharing: NO CLI command. Per Atlassian docs
  (developer.atlassian.com/platform/forge/distribute-your-apps/),
  sharing is developer-console only: Distribution > Distribution
  controls > Edit > select **Sharing** (not Sharing within
  organization) > fill app details > Save changes > select Jira
  (and Confluence) > copy installation link.
  Console URL: https://developer.atlassian.com/console/myapps/e18fb0a9-0dce-40a2-835e-dabb46f8552e/manage/distribution
  Prepared field values: Company/Department "Tatang Agus
  Rudiansyah"; Customer support
  https://github.com/Omooii/LeakLens/issues; Privacy policy
  https://github.com/Omooii/LeakLens#privacy-by-design; stores
  personal data: No (no Forge storage; findings masked +
  fingerprint only, nothing persisted).
- Judge install link: PENDING console Sharing enablement by
  account owner / browser agent with Tatang approval. Do NOT
  submit Devpost until link copied + tested.
- Sharing enabled 17 Dec 2026 11:51 WIB (reported): Distribution
  "Sharing with anyone", company Tatang Agus Rudiansyah, support
  GitHub issues, privacy README anchor, personal data No, Jira
  install + Confluence connect. BUT the installation link reported
  that round carried a sequential placeholder-like signature
  (alphabet/digit runs), and fetching it returned only the generic
  Developer console SPA shell (HTTP 200, 271 bytes, no app name).
  Link NOT published to README/Devpost. Needs re-copy of the real
  installation link from the console Distribution page, then verify
  + publish.

## Judge installation link verified + published (17 Dec 2026 11:52 WIB)
- Sharing re-copied from the developer console Distribution page and
  opened verified: install page headed **LeakLens**, By Abi Tatang,
  For Jira Confluence, Get app button, permissions listed. (This
  supersedes the earlier placeholder-like signature that was withheld.)
- Exact judge installation link:
  https://developer.atlassian.com/console/install/e18fb0a9-0dce-40a2-835e-dabb46f8552e?signature=AYABeDh0j9MSyoDQgHvgrAs8F%2FAAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBZKtG%2FCJK8trXBYcpyvcONgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOQe89SFd2J4OYdrcwIBEIA7zBpL52Vpt%2FY%2FOp%2BQ0jBvNtoY0iBHvJ5raCR5jJQCcC1h%2BrnzSUAJe88luadOhrBiXrdL2XszK%2FapRGEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEwWCVaDMiTzA4BTExzP2dCAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMIEn61o6hGU6b%2BV72AgEQgDugyetk9vv0Kcp6jPD%2FzlzmpjVPg6iis1VjA5l0hFIdn89hpfJYeWMucOiWDkkVScj%2FXazOSrCSl4OZqQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdZELzKlCuPUzaHU5Jy2UXcAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwdMg1rTragh0IIM3YCARCAOyCIAwIBhMoDajV2bX%2Bejqvxwa5JxHRqzX5nenwMsrkB48nTmZ3k0V0YQe44JtGxHN6zRxUx7ahbyK%2FzAgAAAAAMAAAQAAAAAAAAAAAAAAAAAH6uLw8Nc6dxyJvytzQ5jez%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIHoc7L5FqmhkStICKFKn6Mc6MxLIEDeosfMwSOloEksBh789DxCs5h9BkFhiE1EF399LuNCQe47xKx%2BT3rC9R27NE%3D&product=jira&product=confluence
- Published in README Install section + this log + QA doc + submit
  pack, pushed to https://github.com/Omooii/LeakLens.
- Remaining checklist: Rovo provisioning/agent visibility test;
  Devpost submit 22 Dec 2026 (deadline 23 Dec 03:00 WIB); revoke API
  token `forge-leaklens` after submit.
