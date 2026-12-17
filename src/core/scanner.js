import { createHash } from 'node:crypto';

const PATTERNS = [
  ['aws-access-key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, 'critical'],
  ['github-token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, 'critical'],
  ['slack-token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, 'high'],
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g, 'critical'],
  ['jwt', /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, 'high'],
  ['generic-secret', /\b(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*[:=]\s*["']?([A-Za-z0-9_\-./+=]{12,})/gi, 'high'],
];

const PLACEHOLDER = /^(?:example|sample|test|demo|changeme|your[-_]|xxx+|\*+|<[^>]+>|\$\{[^}]+\})/i;

export const MAX_SCAN_CHARS = 200_000;

export function fingerprint(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 12);
}

export function scanText(text, source = {}) {
  const findings = [];
  const seen = new Set();
  for (const [type, pattern, severity] of PATTERNS) {
    pattern.lastIndex = 0;
    for (const match of String(text ?? '').slice(0, MAX_SCAN_CHARS).matchAll(pattern)) {
      const raw = match[1] ?? match[0];
      if (PLACEHOLDER.test(raw)) continue;
      const fp = fingerprint(raw);
      const key = fp;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({
        type, severity, fingerprint: fp,
        masked: `${raw.slice(0, 4)}…${raw.slice(-2)} (${raw.length} chars)`,
        source,
      });
    }
  }
  return findings;
}

export function blastRadius({ people = [], teams = [], watchers = 0, visibility = 'restricted', ageDays = 0 } = {}) {
  const uniquePeople = [...new Map(people.filter(Boolean).map(p => [p.accountId ?? p.name, p])).values()];
  const uniqueTeams = [...new Set(teams.filter(Boolean))];
  const visibilityWeight = { public: 40, organization: 30, space: 18, project: 15, restricted: 5 }[visibility] ?? 10;
  const score = Math.min(100, visibilityWeight + Math.min(30, uniquePeople.length * 3) + Math.min(15, uniqueTeams.length * 5) + Math.min(10, watchers) + Math.min(5, Math.floor(ageDays / 30)));
  return {
    score,
    level: score >= 75 ? 'critical' : score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low',
    people: uniquePeople, teams: uniqueTeams, watchers, visibility,
  };
}

export function remediationPlan(finding, blast) {
  return [
    `Rotate or revoke the ${finding.type} now — deleting the text does not un-leak it.`,
    'Remove the secret from the page/issue and purge edit history where the product allows it.',
    'Check provider audit logs for use since the secret was posted.',
    `Notify the ${blast.people.length} exposed people across ${blast.teams.length} team(s); blast radius is ${blast.level} (${blast.score}/100).`,
    'Re-scan and attach the clean receipt (fingerprint only, never the raw secret) to the incident ticket.',
  ];
}

// Extract plain text from Jira Atlassian Document Format (description/comment bodies),
// instead of JSON.stringify which buries text among node metadata.
export function adfToText(node) {
  if (!node || typeof node !== 'object') return typeof node === 'string' ? node : '';
  const parts = [];
  if (typeof node.text === 'string') parts.push(node.text);
  for (const child of node.content ?? []) parts.push(adfToText(child));
  return parts.filter(Boolean).join(' ');
}
