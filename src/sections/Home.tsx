import React from 'react';
import ModelCard from '../components/ModelCard';
import { MODELS_INFO } from '../utils/mock';
import ModelConfigPanel from '../components/modals/ModelConfigPanel';
import FullscreenModel from '../components/modals/FullscreenModel';
import { OhlcChart } from '../components/charts/OhlcChart';

export default function Home(){
  const [openConfig, setOpenConfig] = React.useState<null | { key: 'A'|'B'|'C' }>(null);
  const [openFull, setOpenFull] = React.useState<null | { key: 'A'|'B'|'C' }>(null);
  const [selectedForCompare, setSelectedForCompare] = React.useState<string[]>([]);

  const toggleCompare = (k: string) => {
    setSelectedForCompare(s => s.includes(k) ? s.filter(x=>x!==k) : s.length<3 ? [...s,k] : s);
  };

  const [symbol,setSymbol]=React.useState('SPX');
  const providers = ['yahoo','alpha','twelve'] as const;
  type ProviderState = { loading:boolean; error?:string; rows:number; data:any[] };
  const [provData,setProvData] = React.useState<Record<string,ProviderState>>(()=>Object.fromEntries(providers.map(p=>[p,{loading:false,rows:0,data:[]}])) as any);
  const [logs,setLogs]=React.useState<any[]>([]);
  React.useEffect(()=>{
    const ev = new EventSource('/api/logs/stream');
    ev.onmessage = (m)=>{
      try { const obj = JSON.parse(m.data); setLogs(ls=>[...ls,obj].slice(-400)); } catch{}
    };
    return ()=>ev.close();
  },[]);
  const fetchProvider = async (p:string) => {
    setProvData(s=>({...s,[p]:{...s[p],loading:true,error:undefined}}));
    try {
      const r = await fetch(`/api/dataset?symbol=${symbol}&limit=120&provider=${p}`);
      const js = await r.json();
      if(!r.ok || js.error){
        setProvData(s=>({...s,[p]:{...s[p],loading:false,error:js.error||'err',rows:0,data:[]}}));
      } else {
        setProvData(s=>({...s,[p]:{loading:false,error:undefined,rows:js.rows||js.data?.length||0,data:js.data||[]}}));
      }
    } catch(e:any){
      setProvData(s=>({...s,[p]:{...s[p],loading:false,error:String(e),rows:0,data:[]}}));
    }
    refreshLogs();
  };
  const fetchAll = () => providers.forEach(fetchProvider);
  const refreshLogs = async () => {
    try {
      const r = await fetch('/api/logs?limit=200');
      const js = await r.json();
      setLogs(js.events || []);
    } catch {}
  };
  React.useEffect(()=>{ refreshLogs(); },[]);
  return (
    <div className="stack" style={{gap:24}}>
      <section className="card stack" style={{gap:12, maxWidth:1100, margin:'0 auto'}}>
        <div style={{display:'flex',flexWrap:'wrap',gap:16,alignItems:'center',justifyContent:'space-between'}}>
          <div>
            <h1 style={{margin:0}}>Data Explorer</h1>
            <p className="helper" style={{margin:0}}>Trigger manuale richieste & ispezione log runtime.</p>
          </div>
          <div className="row" style={{gap:8}}>
            <select className="select" value={symbol} onChange={e=>setSymbol(e.target.value)}>
              <option value="SPX">SPX</option>
              <option value="SPY">SPY</option>
            </select>
            <button className="btn" onClick={fetchAll}>Fetch All</button>
            <button className="btn ghost" onClick={refreshLogs}>Refresh Logs</button>
          </div>
        </div>
        <div className="grid" style={{gap:16, gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))'}}>
          {providers.map(p => {
            const d = provData[p];
            return (
              <div key={p} className="stack" style={{gap:6,background:'var(--surface-alt)',padding:12,borderRadius:14,border:'1px solid var(--outline-faint)'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <strong style={{fontSize:'.7rem',textTransform:'uppercase'}}>{p}</strong>
                  <div className="row" style={{gap:6}}>
                    {d.loading && <span style={{fontSize:'.55rem',color:'var(--text-dim)'}}>loading</span>}
                    {d.error && <span style={{fontSize:'.55rem',color:'var(--error)'}}>err</span>}
                  </div>
                </div>
                <div className="row" style={{gap:6}}>
                  <button disabled={d.loading} className="btn ghost" style={{fontSize:'.6rem',padding:'4px 8px'}} onClick={()=>fetchProvider(p)}>Fetch</button>
                  {d.rows>0 && <span className="badge" style={{fontSize:'.55rem'}}>{d.rows} rows</span>}
                </div>
                {d.rows>0 ? (
                  <OhlcChart data={d.data.slice(-40)} />
                ) : (
                  <div style={{height:80,fontSize:'.6rem',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-dim)'}}>{d.loading?'…':'no data'}</div>
                )}
                <div style={{maxHeight:90,overflow:'auto',fontFamily:'monospace',fontSize:10,borderTop:'1px solid var(--outline-faint)',marginTop:4,paddingTop:4}}>
                  {logs.filter(l=>l.provider===p || l.symbol===symbol).slice(-8).reverse().map((l,i)=>(
                    <div key={i} style={{whiteSpace:'nowrap'}}>
                      <strong>{l.kind}</strong> {l.rows!==undefined && 'r='+l.rows} {l.error&& <span style={{color:'var(--error)'}}>{l.error}</span>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <details style={{marginTop:8}} open>
          <summary style={{cursor:'pointer',fontSize:'.8rem',fontWeight:600}}>Stream Logs ({logs.length})</summary>
          <div style={{maxHeight:260,overflow:'auto',fontFamily:'monospace',fontSize:11,marginTop:8,border:'1px solid var(--outline-faint)',borderRadius:8,padding:8,background:'var(--surface-alt)'}}>
            {logs.slice(-250).reverse().map((l,i)=>{
              return <div key={i} style={{padding:'2px 0',borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
                <span style={{color:'var(--text-dim)'}}>{l.ts.split('T')[1]}</span> <strong>{l.kind}</strong> {l.symbol && <>{l.symbol}</>} {l.provider && <em style={{color:'#8ab4f8'}}>({l.provider})</em>} {l.rows!==undefined && <span>rows={l.rows}</span>} {l.warning && <span style={{color:'orange'}}> {l.warning}</span>} {l.error && <span style={{color:'var(--error)'}}> {l.error}</span>}
              </div>;
            })}
            {logs.length===0 && <div className="helper">Nessun log.</div>}
          </div>
        </details>
      </section>
      <header className="stack">
        <h1>SP500 Predictability Lab</h1>
  <p className="helper">Piattaforma educativa per esplorare dataset, notizie, e modelli di previsione dell’S&P 500.</p>
        <div className="row" style={{gap:10}}>
          <a className="btn primary" href="/dataset">📂 Apri Dataset</a>
          <a className="btn ghost" href="/glossary">📚 Apri Glossario</a>
        </div>
      </header>

      <section className="grid cols-3">
        {MODELS_INFO.map(m => (
          <div key={m.key} className="card">
            <ModelCard
              title={m.title}
              badge={m.badge}
              description={m.description}
              status={'neutral'}
              onConfigure={()=>setOpenConfig({key:m.key})}
              onRun={()=>{/* backend in seguito */}}
              onExpand={()=>setOpenFull({key:m.key})}
              runEnabled={false}
            />
            <div className="row" style={{marginTop:10,justifyContent:'flex-end'}}>
              <label className="row" style={{gap:6}}>
                <input type="checkbox" onChange={()=>toggleCompare(m.key)} checked={selectedForCompare.includes(m.key)} aria-label={`Seleziona ${m.title} per confronto`} /> Confronta
              </label>
            </div>
          </div>
        ))}
      </section>

      {/* Compare dock sticky (appears only if >=2 selections) */}
      {selectedForCompare.length>=1 && (
        <div style={{position:'sticky',bottom:16,zIndex:40}} aria-live="polite">
          <div className="card" style={{display:'flex',alignItems:'center',gap:16,background:'var(--surface-alt)',border:'1px solid var(--outline-faint)'}}>
            <div className="row" style={{flexWrap:'wrap',gap:8,flex:1}}>
              {selectedForCompare.map(k => <span key={k} className="badge metric">{k}</span>)}
              {selectedForCompare.length===0 && <span className="helper">Nessun modello</span>}
            </div>
            <button className="btn primary" disabled={selectedForCompare.length<2}>Confronta</button>
            <button className="btn ghost" onClick={()=>setSelectedForCompare([])}>Reset</button>
          </div>
        </div>
      )}

      <section className="grid" style={{gridTemplateColumns:'2fr 1fr'}}>
        <div className="card stack">
          <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
            <h3>News Explorer (riassunto)</h3>
            <div className="row helper" style={{gap:10}}>
              <span>🟢 Positivo</span>
              <span>🔴 Negativo</span>
              <span>⚪ Neutro</span>
            </div>
          </div>
          <div className="stack" style={{gap:10}}>
            <div className="skeleton" style={{height:32,borderRadius:10}} />
            <div className="skeleton" style={{height:32,borderRadius:10}} />
            <div className="skeleton" style={{height:32,borderRadius:10}} />
          </div>
          <div className="row" style={{justifyContent:'flex-end'}}>
            <a className="btn" href="/news">Apri News Explorer</a>
          </div>
        </div>
        <div className="card stack">
          <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
            <h3>Glossario</h3>
            <a className="btn ghost" href="/glossary">Apri completo</a>
          </div>
          <ul className="stack" style={{margin:0,paddingLeft:18}}>
            <li>🧩 Param 1 — Cosa significa</li>
            <li>⚙️ Param 2 — Cosa significa</li>
            <li>🧪 Param 3 — Cosa significa</li>
          </ul>
        </div>
      </section>

      {openConfig && (
        <ModelConfigPanel modelKey={openConfig.key} onClose={()=>setOpenConfig(null)} />
      )}
      {openFull && (
        <FullscreenModel modelKey={openFull.key} onClose={()=>setOpenFull(null)} />
      )}
    </div>
  );
}
