import { useEffect, useState } from 'react';

function readKey() {
  const fromLink = new URLSearchParams(location.hash.slice(1)).get('key');
  if (fromLink) { localStorage.setItem('cs-key', fromLink); history.replaceState(null, '', location.pathname + '#results'); }
  return fromLink || localStorage.getItem('cs-key');
}
export default function Dashboard() {
  const [key, setKey] = useState(readKey);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const changed = () => setKey(readKey());
    addEventListener('hashchange', changed);
    return () => removeEventListener('hashchange', changed);
  }, []);
  useEffect(() => {
    if (!key) return;
    const load = () => fetch('/api/dashboard', { headers: { 'X-Device-Key': key } })
      .then(r => { if (!r.ok) throw Error(); return r.json(); })
      .then(d => { setData(d); setError(''); })
      .catch(() => setError('Could not load results. Trying again shortly.'));
    load(); const t = setInterval(load, 15000); return () => clearInterval(t);
  }, [key]);
  const scan = data?.scans[0];
  return <section id="results" className="results">
    <h2>Your scan results</h2>
    {error && <p role="alert">{error}</p>}
    {!scan ? <p>Nothing here yet. Install the app and click “Scan this PC”; it brings you back here.</p> : <>
      <p>{scan.device_name}, {scan.platform}, scanned {new Date(scan.scanned_at).toLocaleString()}</p>
      <dl>{[['Processes', 'processes_reviewed'], ['Connections', 'remote_connections'], ['Startup items', 'startup_items']]
        .map(([n, k]) => <div key={k}><dt>{n}</dt><dd>{scan.summary[k]}</dd></div>)}</dl>
      {scan.findings.map((f, i) => <article key={i}><span>{f.severity}</span><h3>{f.title}</h3><p>{f.description}</p><p>{f.recommendation}</p></article>)}
    </>}
  </section>;
}
