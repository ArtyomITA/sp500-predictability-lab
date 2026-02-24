import React from 'react';
import { Tabs } from '../ui/Tabs';
import PredictionChart from '../charts/PredictionChart';

export default function FullscreenModel({ modelKey, onClose }: { modelKey: 'A'|'B'|'C'; onClose: ()=>void }){
  const [tab, setTab] = React.useState('pred');
  const containerRef = React.useRef<HTMLDivElement|null>(null);
  // Focus trap basic
  React.useEffect(()=>{
    const focusables = () => containerRef.current? Array.from(containerRef.current.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")) : [];
    const onKey = (e:KeyboardEvent)=>{
      if(e.key==='Escape') onClose();
      if(e.key==='Tab'){
        const f = focusables();
        if(f.length===0) return;
        const first=f[0], last=f[f.length-1];
        if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    // autofocus first button
    setTimeout(()=>{ const f = focusables(); f[0]?.focus(); }, 10);
    return ()=>document.removeEventListener('keydown', onKey);
  },[onClose]);
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Dettagli modello ${modelKey}`} onClick={(e)=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div ref={containerRef} className="modal card stack" style={{width:'min(96vw, 1100px)',position:'relative'}}>
        <header style={{position:'sticky',top:0,backdropFilter:'blur(6px)',background:'rgba(0,0,0,.35)',padding:'8px 0',zIndex:10}} className="stack">
          <div className="row" style={{justifyContent:'space-between',alignItems:'center',padding:'0 4px'}}>
            <div className="row" style={{gap:10,alignItems:'center'}}>
              <h2 style={{margin:0}}>Modello {modelKey}</h2>
              <span className="badge">Scenario: Balanced</span>
            </div>
            <div className="row" style={{gap:8}}>
              <button className="btn">Parametri</button>
              <button className="btn ghost">Cronologia</button>
              <button className="btn" onClick={onClose} aria-label="Chiudi finestra modale">Chiudi ✖</button>
            </div>
          </div>
          <Tabs value={tab} onChange={setTab} tabs={[
            { key:'pred', label:'Predizione' },
            { key:'err', label:'Errori' },
            { key:'feat', label:'Contributo Feature' },
          ]} />
        </header>
        <div className="stack" style={{paddingTop:8}}>
          {tab==='pred' && (
            <div className="stack">
              <div className="kpi">
                <div className="tile"><div className="label">Precisione direzionale</div><div className="value">62%</div></div>
                <div className="tile"><div className="label">RMSE</div><div className="value">1.8</div></div>
                <div className="tile"><div className="label">Stabilità</div><div className="value">0.70</div></div>
              </div>
              <PredictionChart seriesA={[1,1.2,1.1,1.3,1.15,1.22,1.18]} seriesB={[1,1.1,1.05,1.2,1.1,1.18,1.17]} />
              <p className="helper">Cosa guardare: 1) La coerenza della direzione, 2) La distanza media dai valori reali</p>
            </div>
          )}
          {tab==='err' && (
            <div className="stack">
              <p className="helper">Errori residui nel tempo (simulazione)</p>
              <PredictionChart seriesA={[0.2,0.1,0.15,0.05,0.08,0.12,0.07]} />
              <p className="helper">Nota: stesse finestre temporali e parametri condivisi evidenziati</p>
            </div>
          )}
          {tab==='feat' && (
            <div className="stack">
              <p className="helper">Descrizione qualitativa: RSI e SMA guidano il segnale, sentiment aumenta reattività.</p>
              <ul className="stack" style={{margin:0,paddingLeft:18}}>
                <li>⏳ Lookback: migliora stabilità ma ritarda i cambi</li>
                <li>📰 Sentiment: alza sensibilità alle news</li>
                <li>📉 Complessità: più alta = overfitting potenziale</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
