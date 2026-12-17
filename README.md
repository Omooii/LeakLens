# LeakLens — who could see that leaked key?

A Forge app for Jira and Confluence that scans issues and pages for leaked
credentials, scores the **blast radius** — who could actually see the leak,
via people, watchers, visibility and Teamwork Graph — and guides
**rotation first** through a Rovo agent.

Other scanners tell you a secret exists. LeakLens answers the incident
question that decides urgency: *who saw it, and what do I rotate first?*

## What it does

- **Paste scan** — check any issue/page text against a credential-safety
  checklist.
- **Jira scan** — scan recent issues you can see (paginated, 100-item cap
  with an honest truncation notice).
- **Confluence scan** — scan recent pages the same way; on a Jira-only site
  it explains Confluence is not active instead of failing raw.
- **Blast radius** — exposure score from people, watchers, teams and
  visibility, enriched by Teamwork Graph curated queries
  (`atlassianUserReportedJiraWorkItems`, `confluencePageContributors`).
- **Rotation-first remediation** — five ordered steps per finding: rotate
  or revoke now, purge the text and edit history, check provider audit
  logs, notify exposed people, re-scan and attach a clean receipt.
- **Rovo agent** — LeakLens Guide with three GET actions (scan-text,
  blast-radius, remediation-plan) for conversational triage.

## Privacy by design

Raw secrets are **never displayed or stored**. Findings carry only a mask
(`ghp_…wx (38 chars)`), a SHA-256 fingerprint, severity and source. The
demo secret used in screenshots and tests
(`ghp_1234567890abcdefghijklmnopqrstuvwx`) is fake.

## Proven live (17 Dec 2026, test site)

Development v2.5.0 installed in Jira + Confluence, 26/26 local tests,
clean `forge lint`. Verified on the real site:

- Paste scan → critical `github-token`, redacted, fingerprint shown.
- Jira scan → found the seeded issue LT-1, blast radius low (19/100),
  1 person, 1 watcher, plus "Teamwork Graph: issue confirmed in graph,
  reporter has 5 reported item(s)".
- Confluence scan → 11 pages scanned, critical finding on the seeded
  "Demo deploy notes (fake secret)" page, blast radius low (21/100).

Rovo agent is registered in the deployed manifest; visibility in the
test site's Rovo UI is still provisioning (Standard Beta activated
17 Dec 2026), so conversational proof is pending — stated honestly
rather than claimed.

## Install (judges)

Production deployed 17 Dec 2026 (v2.0.0, major 2), Forge sharing
enabled ("Sharing with anyone"). Judge installation link (verified
17 Dec 2026 11:52 WIB — install page headed LeakLens, by Abi Tatang,
for Jira + Confluence, with a Get app button and permissions listed):

[Install LeakLens on your Jira + Confluence site](https://developer.atlassian.com/console/install/e18fb0a9-0dce-40a2-835e-dabb46f8552e?signature=AYABeDh0j9MSyoDQgHvgrAs8F%2FAAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBZKtG%2FCJK8trXBYcpyvcONgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOQe89SFd2J4OYdrcwIBEIA7zBpL52Vpt%2FY%2FOp%2BQ0jBvNtoY0iBHvJ5raCR5jJQCcC1h%2BrnzSUAJe88luadOhrBiXrdL2XszK%2FapRGEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEwWCVaDMiTzA4BTExzP2dCAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMIEn61o6hGU6b%2BV72AgEQgDugyetk9vv0Kcp6jPD%2FzlzmpjVPg6iis1VjA5l0hFIdn89hpfJYeWMucOiWDkkVScj%2FXazOSrCSl4OZqQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdZELzKlCuPUzaHU5Jy2UXcAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwdMg1rTragh0IIM3YCARCAOyCIAwIBhMoDajV2bX%2Bejqvxwa5JxHRqzX5nenwMsrkB48nTmZ3k0V0YQe44JtGxHN6zRxUx7ahbyK%2FzAgAAAAAMAAAQAAAAAAAAAAAAAAAAAH6uLw8Nc6dxyJvytzQ5jez%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIHoc7L5FqmhkStICKFKn6Mc6MxLIEDeosfMwSOloEksBh789DxCs5h9BkFhiE1EF399LuNCQe47xKx%2BT3rC9R27NE%3D&product=jira&product=confluence)
App ID:
`ari:cloud:ecosystem::app/e18fb0a9-0dce-40a2-835e-dabb46f8552e`

Local development:

```bash
npm install
npm test          # Node >= 22, 26 tests
forge lint
forge deploy      # development environment
forge install --site <your-site>.atlassian.net --product jira
forge install --site <your-site>.atlassian.net --product confluence
```

## Architecture

- `src/core/scanner.js` — secret patterns, masking, fingerprinting.
- `src/core/graph.js` — Teamwork Graph curated queries + blast-radius
  scoring; graph failure never blocks a scan.
- `src/core/paging.js` — Jira/Confluence pagination with cap notices and
  honest error messages.
- `src/resolvers/index.js` — Forge resolvers + Rovo action handlers.
- `src/frontend/index.jsx` — UI Kit 2 global page.
- `prompts/prompt.md` — Rovo agent prompt (defensive framing: teams check
  their own workspace, humans decide, findings redacted).

Scopes are minimal and all exercised: `read:jira-work`, `read:jira-user`,
`read:confluence-content.all`, `search:confluence`, and the four
Teamwork Graph read scopes.

## Status

Codegeist 2026 entry. Demo video (65s, public):
https://youtu.be/JU469TMwWlI — "LeakLens — Who Could See That Leaked
Key? | Codegeist 2026 Demo". Production deploy done 17 Dec 2026
(v2.0.0), sharing enabled and judge installation link verified the
same day (see Install above). Devpost submission planned 22 Dec 2026
(deadline 23 Dec 2026 03:00 WIB).
See `docs/DEPLOY-FIRST.md` for the deploy log and recheck checklist.
