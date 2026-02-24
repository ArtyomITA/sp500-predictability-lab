import React from 'react';
import { useFetch } from '../utils/useFetch';
import { LoaderSkeleton } from '../components/ui/LoaderSkeleton';
import { ErrorText } from '../components/ui/ErrorText';
import { Banner } from '../components/ui/Banner';

interface NewsItem { title:string; date:string; source:string; url:string; sentiment:string; symbol:string }

export default function News(){
  const [query, setQuery] = React.useState('S&P 500');
  const [sent, setSent] = React.useState<'all'|'pos'|'neg'|'neu'>('all');
  const [submitted, setSubmitted] = React.useState(true);
  const url = submitted ? `/api/news?query=${encodeURIComponent(query)}` : undefined;
  const { data, error, loading } = useFetch<{ items:NewsItem[]; count:number; error?:string }>(url);
  const items = (data?.items||[]).filter(i=> sent==='all' || i.sentiment===sent);
  const missingKey = submitted && !loading && !error && (data?.items||[]).length===0;
  const fmtTime = (iso:string) => { try { return new Date(iso).toLocaleString(); } catch { return iso; } };
  const sentimentColor = (s:string) => s==='pos'?'var(--green)':s==='neg'?'var(--red)':'var(--yellow)';
  return (
    <div className="stack" style={{gap:24}}>
      <section className="card stack" style={{gap:16}}>
        <h1 style={{margin:0}}>News Explorer</h1>
        <div className="row" style={{gap:8,flexWrap:'wrap'}}>
            <input className="input" placeholder="Cerca titolo..." value={query} onChange={e=>setQuery(e.target.value)} />
            <select className="select" value={sent} onChange={e=>setSent(e.target.value as any)}>
              <option value="all">Sentiment: Tutti</option>
              <option value="pos">Positivo</option>
              <option value="neg">Negativo</option>
              <option value="neu">Neutro</option>
            </select>
            <button className="btn" onClick={()=>setSubmitted(s=>!s)}>Ricarica</button>
        </div>
        {loading && <LoaderSkeleton height={40} lines={4} />}
        {error && <ErrorText>non funziona: {error}</ErrorText>}
        {missingKey && <Banner tone="warn" title="Nessuna news" message="Probabile assenza NEWSAPI_KEY o nessun risultato per la query." />}
        <div className="news-list" style={{display:'flex',flexDirection:'column',gap:8}}>
          {items.slice(0,30).map(n => (
            <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer" className="news-row" style={{textDecoration:'none',padding:12,borderRadius:14,display:'grid',gridTemplateColumns:'auto 1fr auto',gap:12,alignItems:'flex-start',background:'var(--surface-alt)',border:'1px solid var(--outline-faint)'}}>
              <span className="dot" style={{width:10,height:10,borderRadius:'50%',background:sentimentColor(n.sentiment),marginTop:4}} aria-label={n.sentiment} />
              <div className="stack" style={{gap:4}}>
                <div style={{fontSize:'.85rem',lineHeight:1.3}}>{n.title}</div>
                <div style={{display:'flex',gap:12,fontSize:'.65rem',color:'var(--text-dim)'}}>
                  <span>{n.source||'?'}</span>
                  <span>{fmtTime(n.date)}</span>
                  <span>{n.sentiment}</span>
                </div>
              </div>
              <span style={{fontSize:'.65rem',color:'var(--text-dim)'}}>↗</span>
            </a>
          ))}
        </div>
      </section>
      <section className="card stack" style={{gap:12}}>
        <h3 style={{margin:0}}>Cos’è il sentiment?</h3>
        <p className="helper" style={{margin:0}}>Misura il tono delle notizie per modulare il rischio nei modelli futuri.</p>
        <ul className="stack" style={{margin:0,paddingLeft:18,fontSize:'.75rem'}}>
          <li><span style={{color:'var(--green)'}}>Positivo</span>: aspettative rialziste</li>
          <li><span style={{color:'var(--red)'}}>Negativo</span>: rischi al ribasso</li>
          <li><span style={{color:'var(--yellow)'}}>Neutro</span>: segnale debole</li>
        </ul>
      </section>
    </div>
  );
}
