import React from 'react';
import { useFetch } from '../utils/useFetch';
import { OhlcChart } from '../components/charts/OhlcChart';

interface DatasetRow { date:string; open:number; high:number; low:number; close:number; volume:number|null }

export default function Dataset(){
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [symbol, setSymbol] = React.useState('SPX');
  const [submittedParams, setSubmittedParams] = React.useState<{symbol:string;from?:string;to?:string;period?:string;provider?:string}|null>(null);
  const [provider,setProvider]=React.useState<'yahoo'|'alpha'>('yahoo');
  const [tab,setTab]=React.useState<'table'|'chart'|'stats'>('table');
  const queryUrl = React.useMemo(()=>{
    if(!submittedParams) return undefined;
  const q = new URLSearchParams({ symbol: submittedParams.symbol, limit:'100' });
  if(submittedParams.provider) q.append('provider', submittedParams.provider);
    if(submittedParams.from) q.append('start', submittedParams.from);
    if(submittedParams.to) q.append('end', submittedParams.to);
    return `/api/dataset?${q.toString()}`;
  },[submittedParams]);
  const { data, error, loading } = useFetch<{ symbol:string; rows:number; data:DatasetRow[]; warning?:string; error?:string }>(queryUrl);
  const handleSubmit = () => setSubmittedParams({symbol, from:dateFrom||undefined, to:dateTo||undefined, provider});
  const quickRange = (period:string) => { setDateFrom(''); setDateTo(''); setSubmittedParams({symbol, period, provider}); };
  const handleReset = () => { setDateFrom(''); setDateTo(''); setSymbol('SPX'); setSubmittedParams(null); };
  const [status,setStatus]=React.useState<any>(null);
  React.useEffect(()=>{ fetch('/api/providers/status').then(r=>r.json()).then(setStatus).catch(()=>{}); },[]);
  return (
    <div className="card stack">
      <h1>Dataset</h1>
      <p className="helper">Scarica prezzi daily via backend (Yahoo Finance). Se vuoto mostra avviso.</p>
      {status && (
        <div className="row" style={{flexWrap:'wrap',gap:6,fontSize:11}}>
          {['yahoo','alpha','twelve'].map(k => <span key={k} className="badge" style={{background: status[k]? 'rgba(30,150,80,.25)':'rgba(150,60,40,.25)',border:'1px solid rgba(255,255,255,.08)'}}>{k}:{status[k]?'ON':'NO KEY'}</span>)}
        </div>
      )}
  <div className="grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))'}}>
        <label className="stack">
          <span className="label">📅 Da data</span>
          <input className="input" type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} />
        </label>
        <label className="stack">
          <span className="label">📅 A data</span>
          <input className="input" type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} />
        </label>
        <label className="stack">
          <span className="label">📈 Simbolo</span>
          <select className="select" value={symbol} onChange={e=>setSymbol(e.target.value)}>
            <option value="SPX">SPX</option>
            <option value="SPY">SPY</option>
          </select>
        </label>
        <label className="stack">
          <span className="label">🔌 Provider</span>
          <select className="select" value={provider} onChange={e=>setProvider(e.target.value as any)}>
            <option value="yahoo">Yahoo</option>
            <option value="alpha">Alpha Vantage</option>
            <option value="twelve">Twelve Data</option>
          </select>
        </label>
      </div>
      <div className="row" style={{justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
        <div className="row" style={{gap:6}}>
          {['1mo','3mo','6mo','1y','5y','max'].map(p => (
            <button key={p} className="btn ghost" onClick={()=>quickRange(p)}>{p}</button>
          ))}
        </div>
        <div className="row" style={{gap:8}}>
          <button className="btn" onClick={handleReset}>Reset</button>
          <button className="btn primary" onClick={handleSubmit}>Mostra</button>
        </div>
      </div>
      <hr className="sep" />
      <div className="row" style={{gap:8}}>
        {(['table','chart','stats'] as const).map(t => <button key={t} className={`btn ${tab===t?'primary':''}`} onClick={()=>setTab(t)}>{t}</button>)}
      </div>
      {!submittedParams && <div className="helper">Compila parametri o usa un range rapido.</div>}
      {loading && <div className="skeleton" style={{height:80,borderRadius:12}} />}
      {error && <div style={{color:'var(--error)',fontWeight:600}}>non funziona: {error}</div>}
      {data && !error && data.rows===0 && <div style={{color:'var(--warning)'}}>Nessun dato (vuoto / rate limit / parametri). </div>}
      {data && data.rows>0 && tab==='table' && (
        <div style={{overflowX:'auto',maxHeight:400,overflowY:'auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:'.8rem'}}>
            <thead style={{position:'sticky',top:0,background:'var(--surface-alt)'}}>
              <tr style={{textAlign:'left'}}>
                <th>Data</th><th style={{textAlign:'right'}}>Open</th><th style={{textAlign:'right'}}>High</th><th style={{textAlign:'right'}}>Low</th><th style={{textAlign:'right'}}>Close</th><th style={{textAlign:'right'}}>Vol</th>
              </tr>
            </thead>
            <tbody>
              {data.data.slice(-120).map(r=>(
                <tr key={r.date}>
                  <td>{r.date}</td>
                  <td style={{textAlign:'right'}}>{r.open.toFixed(2)}</td>
                  <td style={{textAlign:'right'}}>{r.high.toFixed(2)}</td>
                  <td style={{textAlign:'right'}}>{r.low.toFixed(2)}</td>
                  <td style={{textAlign:'right'}}>{r.close.toFixed(2)}</td>
                  <td style={{textAlign:'right'}}>{r.volume ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.rows>0 && tab==='chart' && (
        <div className="stack" style={{marginTop:8}}>
          <OhlcChart data={data.data.slice(-200)} />
        </div>
      )}
      {data && data.rows>0 && tab==='stats' && (
        <div className="grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:16}}>
          <div className="tile" style={{background:'var(--surface-alt)',padding:16,borderRadius:16}}>
            <div className="label">Records</div>
            <div className="value">{data.rows}</div>
          </div>
          <div className="tile" style={{background:'var(--surface-alt)',padding:16,borderRadius:16}}>
            <div className="label">High max</div>
            <div className="value">{Math.max(...data.data.map(d=>d.high)).toFixed(2)}</div>
          </div>
          <div className="tile" style={{background:'var(--surface-alt)',padding:16,borderRadius:16}}>
            <div className="label">Low min</div>
            <div className="value">{Math.min(...data.data.map(d=>d.low)).toFixed(2)}</div>
          </div>
          <div className="tile" style={{background:'var(--surface-alt)',padding:16,borderRadius:16}}>
            <div className="label">Avg Vol</div>
            <div className="value">{(()=>{const v=data.data.map(d=>d.volume||0);return (v.reduce((a,b)=>a+b,0)/v.length).toFixed(0);})()}</div>
          </div>
        </div>
      )}
    </div>
  );
}
