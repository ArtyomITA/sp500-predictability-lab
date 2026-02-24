import React from 'react';
import { PARAMS } from '../utils/mock';

export default function Admin(){
  const [log, setLog] = React.useState<string[]>(["[INFO] Admin & Debug pronto"]);
  React.useEffect(()=>{
    const id = setInterval(()=>{
      setLog(l=>[...l.slice(-100), `[INFO] beat ${new Date().toLocaleTimeString()}`]);
    }, 3000);
    return ()=>clearInterval(id);
  },[]);

  return (
    <div className="stack">
      <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <h1>Admin & Debug</h1>
        <span className="status-chip status-neutral">⏱️ coda</span>
      </div>

      <section className="grid" style={{gridTemplateColumns:'2fr 1fr'}}>
        <div className="card card--prime stack">
          <h3>Editor Parametri</h3>
          <p className="helper">Profilo tecnico, ma sempre chiaro</p>
          <div className="stack">
            {Object.entries(PARAMS).map(([model, defs]) => {
              return (
                <details key={model} open>
                  <summary style={{cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                    <span><strong>Modello {model}</strong></span>
                    <span className="badge metric" style={{fontSize:'0.65rem'}}>param {defs.length}</span>
                  </summary>
                  <div className="stack" style={{marginTop:12}}>
                    {defs.map(d => (
                      <div key={d.key} className="row" style={{alignItems:'center',gap:16}}>
                        <div style={{minWidth:180}} className="text-sm">
                          <span className="label" style={{display:'block'}}>{d.emoji} {d.name}</span>
                          <span className="helper" style={{display:'block'}}>{d.description}</span>
                        </div>
                        <div style={{flex:1}}>
                          {d.type==='number' && (
                            <input className="input" type="range" min={d.min} max={d.max} step={d.step} defaultValue={Number(d.default)} aria-label={d.name} />
                          )}
                          {d.type==='select' && (
                            <select className="select" defaultValue={String(d.default)}>
                              {d.options?.map(o => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
                            </select>
                          )}
                        </div>
                        <div style={{width:60}} className="helper text-xs">default</div>
                      </div>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        </div>
        <aside className="stack">
          <div className="card stack">
            <h3>Preview Configurazione</h3>
            <pre style={{background:'var(--surface)',padding:12,borderRadius:12,overflow:'auto'}}>{`{ }`}</pre>
            <div className="row" style={{gap:8}}>
              <button className="btn primary">Avvia</button>
              <button className="btn ghost">Stop</button>
              <button className="btn">Duplica</button>
            </div>
          </div>
          <div className="card stack">
            <h3>Info Dataset</h3>
            <div className="helper">Dati non caricati (arrivano dal backend)</div>
            <div className="kpi">
              <div className="tile skeleton" style={{height:64}}></div>
              <div className="tile skeleton" style={{height:64}}></div>
              <div className="tile skeleton" style={{height:64}}></div>
            </div>
          </div>
          <div className="card stack">
            <h3>Stato Sorgenti News</h3>
            <div className="helper">Solo informativo – backend</div>
            <div className="skeleton" style={{height:24,borderRadius:8}} />
            <div className="skeleton" style={{height:24,borderRadius:8}} />
            <div className="skeleton" style={{height:24,borderRadius:8}} />
          </div>
        </aside>
      </section>

      <section className="card stack">
        <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
          <h3>Console Log live</h3>
          <div className="row" style={{gap:8}}>
            <button className="btn">Salva log</button>
            <button className="btn ghost">Elimina log</button>
          </div>
        </div>
        <div style={{height:200,overflow:'auto',fontFamily:'var(--mono)',background:'var(--surface)',padding:12,borderRadius:12}}>
          {log.map((l,i)=>(<div key={i} className="helper">{l}</div>))}
        </div>
      </section>

      <section className="card stack">
        <h3>Sessioni</h3>
        <div className="helper">Nessuna esecuzione. I dati arriveranno dal backend.</div>
        <div className="skeleton" style={{height:28,borderRadius:8}} />
        <div className="skeleton" style={{height:28,borderRadius:8}} />
        <div className="skeleton" style={{height:28,borderRadius:8}} />
      </section>
    </div>
  );
}
