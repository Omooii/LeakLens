import React, { useState } from 'react';
import ForgeReconciler, { Button, Label, Stack, Text, TextArea, Lozenge } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (key, payload) => {
    setBusy(true); setResult(null);
    try { setResult(await invoke(key, payload)); }
    catch (e) { setResult({ error: `Scan failed: ${e?.message ?? 'unknown error'}`, findings: [] }); }
    finally { setBusy(false); }
  };
  return (
    <Stack space="space.200">
      <Text>Find leaked secrets, see who could see them, rotate first. Raw secrets are never shown back.</Text>
      <Label labelFor="paste-text">Paste issue or page text</Label>
      <TextArea id="paste-text" name="paste-text" placeholder="Paste issue or page text" value={text} onChange={e => setText(e.target.value)} />
      <Button appearance="primary" isDisabled={busy || !text.trim()} onClick={() => run('scanText', { text })}>Scan text</Button>
      <Button isDisabled={busy} onClick={() => run('scanJira', {})}>Scan recent Jira issues</Button>
      <Button isDisabled={busy} onClick={() => run('scanConfluence', {})}>Scan recent Confluence pages</Button>
      {busy && <Text>Scanning…</Text>}
      {result?.error && <Text>{result.error}</Text>}
      {result && !result.error && typeof result.scanned === 'number' && (
        <Text>Scanned {result.scanned} item{result.scanned === 1 ? '' : 's'}{result.truncated ? ' — stopped at the 100-item cap, more exist. Narrow the search to cover the rest.' : '.'}</Text>
      )}
      {(result?.findings ?? []).map((f, i) => (
        <Stack key={i} space="space.050">
          <Lozenge appearance={f.severity === 'critical' ? 'removed' : 'moved'}>{f.severity}</Lozenge>
          <Text>{f.type} · {f.masked} · fingerprint {f.fingerprint} · {f.source.kind} {f.source.key ?? f.source.title ?? ''}</Text>
          {f.blast && <Text>Blast radius: {f.blast.level} ({f.blast.score}/100), {f.blast.people.length} people, {f.blast.watchers} watchers{f.blast.teams?.length ? `, teams: ${f.blast.teams.join(', ')}` : ''}</Text>}
          {f.graph?.matchedIssue && <Text>Teamwork Graph: issue confirmed in graph, reporter has {f.graph.reportedItems} reported item(s).</Text>}
          {(f.remediation ?? []).map((step, j) => <Text key={j}>{j + 1}. {step}</Text>)}
        </Stack>
      ))}
      {result && !result.error && (result.findings ?? []).length === 0 && <Text>No leaked secrets found in what you can see.</Text>}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
