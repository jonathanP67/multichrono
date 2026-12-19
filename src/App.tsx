import { useEffect, useRef, useState } from 'react';

type Lap = { number: number; duration: number; elapsed: number };
type Racer = { id: string; name: string; laps: Lap[]; stoppedAt: number | null };
type SavedRace = { id: string; date: string; racers: Racer[]; duration: number };
const KEY = 'multichrono-v1';
const HISTORY = 'multichrono-history-v1';
const initial = (): Racer[] => Array.from({ length: 3 }, (_, i) => ({ id: crypto.randomUUID(), name: `Participant ${i + 1}`, laps: [], stoppedAt: null }));
const fmt = (ms: number) => { const cs = Math.floor(Math.max(0, ms) / 10); const h = Math.floor(cs / 360000); const m = Math.floor(cs / 6000) % 60; const s = Math.floor(cs / 100) % 60; return `${h ? `${String(h).padStart(2,'0')}:` : ''}${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs % 100).padStart(2,'0')}`; };
function read<T>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) || '') as T; } catch { return fallback; } }
function csvDownload(name: string, rows: string[][]) { const escape = (s: string) => `"${s.replaceAll('"','""')}"`; const content = '\ufeff' + rows.map(r => r.map(escape).join(';')).join('\r\n'); const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
export default function App() {
  const [racers, setRacers] = useState<Racer[]>(() => read<Racer[]>(KEY + '-racers', initial()));
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [name, setName] = useState('');
  const [history, setHistory] = useState<SavedRace[]>(() => read<SavedRace[]>(HISTORY, []));
  const [showHistory, setShowHistory] = useState(false);
  const [notice, setNotice] = useState('');
  const startRef = useRef(0);
  const racersRef = useRef(racers);
  racersRef.current = racers;
  useEffect(() => { localStorage.setItem(KEY + '-racers', JSON.stringify(racers)); }, [racers]);
  useEffect(() => { localStorage.setItem(HISTORY, JSON.stringify(history)); }, [history]);
  useEffect(() => { if (!running) return; const t = window.setInterval(() => setElapsed(performance.now() - startRef.current), 40); return () => clearInterval(t); }, [running]);
  useEffect(() => { const warn = (e: BeforeUnloadEvent) => { if (running) { e.preventDefault(); e.returnValue = ''; } }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [running]);
  const start = () => { if (racers.length === 0) return; startRef.current = performance.now(); setRacers(prev => prev.map(r => ({ ...r, laps: [], stoppedAt: null }))); setElapsed(0); setRunning(true); setNotice('Course démarrée.'); };
  const mark = (id: string, stop: boolean) => { if (!running) return; const now = performance.now() - startRef.current; setElapsed(now); setRacers(prev => prev.map(r => { if (r.id !== id || r.stoppedAt !== null) return r; const previous = r.laps.length ? r.laps[r.laps.length - 1].elapsed : 0; return { ...r, laps: [...r.laps, { number: r.laps.length + 1, duration: now - previous, elapsed: now }], stoppedAt: stop ? now : null }; })); };
  const add = () => { if (running) return; const n = name.trim() || `Participant ${racers.length + 1}`; setRacers(prev => [...prev, { id: crypto.randomUUID(), name: n, laps: [], stoppedAt: null }]); setName(''); };
  const save = () => { if (!running) return; const now = performance.now() - startRef.current; const final = racersRef.current.map(r => { if (r.stoppedAt !== null) return r; const previous = r.laps.at(-1)?.elapsed || 0; return { ...r, laps: [...r.laps, { number: r.laps.length + 1, duration: now - previous, elapsed: now }], stoppedAt: now }; }); setHistory(prev => [{ id: crypto.randomUUID(), date: new Date().toLocaleString('fr-CA'), racers: final, duration: now }, ...prev]); setRacers(final); setElapsed(now); setRunning(false); setNotice('Course enregistrée dans l’historique local.'); };
  const reset = () => { if (!confirm('Réinitialiser la course actuelle ? Les tours non enregistrés seront perdus.')) return; setRunning(false); setElapsed(0); setRacers(prev => prev.map(r => ({ ...r, laps: [], stoppedAt: null }))); setNotice('Prêt pour une nouvelle course.'); };
  const exportRace = (rs: Racer[], title: string) => {
    const maxLaps = Math.max(0, ...rs.map(r => r.laps.length));
    const lapHeaders = Array.from({ length: maxLaps }, (_, i) => `Tour ${i + 1}`);
    const rows = [['Participant', ...lapHeaders, 'Nombre de tours', 'Temps total', 'Statut']];
    rs.forEach(r => {
      const lapTimes = Array.from({ length: maxLaps }, (_, i) => r.laps[i] ? fmt(r.laps[i].duration) : '');
      const total = r.stoppedAt ?? (r.laps.at(-1)?.elapsed || 0);
      rows.push([r.name, ...lapTimes, String(r.laps.length), fmt(total), r.stoppedAt === null ? 'En cours' : 'Terminé']);
    });
    csvDownload(title, rows);
  };
  const allStopped = running && racers.every(r => r.stoppedAt !== null);
  return <main className="shell">
    <header><div className="eyebrow">CHRONOMÉTRAGE SPORTIF</div><h1>Multi<span>Chrono</span></h1><p>Une seule course. Un chrono par participant.</p></header>
    <section className="clock"><div className="clock-label">TEMPS DE COURSE</div><div className="clock-value">{fmt(elapsed)}</div><div className="clock-status"><span className={running ? 'dot live' : 'dot'} />{running ? (allStopped ? 'Tous les participants ont terminé' : 'Course en cours') : 'Prêt / course terminée'}</div></section>
    <div className="actions"><button className="primary" disabled={running || !racers.length} onClick={start}>▶ Démarrer</button><button className="secondary" disabled={!running} onClick={save}>■ Terminer et sauvegarder</button><button className="quiet" onClick={reset}>↺ Réinitialiser</button></div>
    <div className="section-head"><h2>Participants <small>{racers.length}</small></h2><span>{running ? 'TOUR = passage · STOP = arrivée' : 'Ajoute les participants avant le départ'}</span></div>
    {!running && <form className="add" onSubmit={e => { e.preventDefault(); add(); }}><input aria-label="Nom du participant" placeholder="Nom du participant" value={name} maxLength={50} onChange={e => setName(e.target.value)} /><button type="submit">+ Ajouter</button></form>}
    <div className="racers">{racers.map((r, index) => { const last = r.laps.at(-1); const completed = last?.elapsed || 0; const active = running && r.stoppedAt === null; const total = r.stoppedAt ?? (running ? elapsed : completed); const current = active ? Math.max(0, elapsed - completed) : 0; return <article className={'racer ' + (r.stoppedAt !== null ? 'finished' : '')} key={r.id}>
      <div className="racer-top"><div className="badge">{index + 1}</div><strong>{r.name}</strong>{r.stoppedAt !== null && <span className="pill">TERMINÉ</span>}{!running && <button className="remove" aria-label={`Supprimer ${r.name}`} onClick={() => setRacers(prev => prev.filter(p => p.id !== r.id))}>×</button>}</div>
      <div className="times"><div><label>TOUR EN COURS</label><b>{fmt(current)}</b></div><div><label>TEMPS CUMULÉ</label><b>{fmt(total)}</b></div></div>
      <div className="meta"><span>{r.laps.length} tour{r.laps.length > 1 ? 's' : ''} enregistré{r.laps.length > 1 ? 's' : ''}</span><span>Dernier : {last ? fmt(last.duration) : '—'}</span></div>
      <div className="racer-actions"><button className="lap" disabled={!active} onClick={() => mark(r.id, false)}>TOUR</button><button className="stop" disabled={!active} onClick={() => mark(r.id, true)}>STOP</button></div>
      {r.laps.length > 0 && <details><summary>Voir les tours ({r.laps.length})</summary><div className="laps">{r.laps.map(l => <div key={l.number}><span>Tour {l.number}</span><strong>{fmt(l.duration)}</strong><span>Cumul {fmt(l.elapsed)}</span></div>)}</div></details>}
    </article>; })}</div>
    <section className="bottom"><button onClick={() => exportRace(racers, 'multichrono-course.csv')} disabled={!racers.some(r => r.laps.length)}>↓ Exporter la course CSV</button><button onClick={() => setShowHistory(v => !v)}>{showHistory ? 'Masquer' : 'Afficher'} l’historique ({history.length})</button></section>
    {showHistory && <section className="history"><h2>Courses sauvegardées</h2>{history.length === 0 && <p>Aucune course sauvegardée.</p>}{history.map(h => <div className="history-row" key={h.id}><div><strong>{h.date}</strong><p>{h.racers.length} participants · {fmt(h.duration)}</p></div><button onClick={() => exportRace(h.racers, `multichrono-${h.id}.csv`)}>CSV</button><button className="remove" aria-label="Supprimer la course" onClick={() => { if (confirm('Supprimer cette course sauvegardée ?')) setHistory(prev => prev.filter(x => x.id !== h.id)); }}>×</button></div>)}</section>}
    {notice && <p className="notice" role="status">{notice}</p>}
    <footer>Les données restent sur cet appareil. Garder l’application ouverte et l’écran allumé pendant la course.</footer>
  </main>;
}
