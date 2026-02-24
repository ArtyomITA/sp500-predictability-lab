import React from 'react';
import { PARAMS } from '../../utils/mock';
import type { ModelKey, PresetKey } from '../../types';

export default function ModelConfigPanel({ modelKey, onClose }: { modelKey: ModelKey; onClose: ()=>void }){
  const defs = PARAMS[modelKey];
  const [preset, setPreset] = React.useState<PresetKey>('Balanced');
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label={`Configurazione modello ${modelKey}`}>
      <div className="drawer-header row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <div className="stack">
          <strong>Modello {modelKey}</strong>
          <span className="helper">Configura parametri con spiegazioni semplici</span>
        </div>
        <button className="btn ghost" onClick={onClose} aria-label="Chiudi">Chiudi ✖</button>
      </div>
      <div className="drawer-body stack">
        <div className="row" style={{gap:8,flexWrap:'wrap'}}>
          {(['Conservative','Balanced','Aggressive'] as PresetKey[]).map(p => (
            <button key={p} className={`btn ${preset===p? 'primary':''}`} onClick={()=>setPreset(p)}>{p}</button>
          ))}
        </div>
        <p className="helper">Anteprima Impatto: preset {preset} = compromesso tra reattività e stabilità</p>
        <hr className="sep" />
        <div className="stack">
      {defs.map(d => (
            <div key={d.key} className="stack">
        <label className="label">{d.emoji} {d.name} <span className="helper">{d.description}</span></label>
              {d.type==='number' && (
                <input className="slider" type="range" min={d.min} max={d.max} step={d.step} defaultValue={Number(d.default)} />
              )}
              {d.type==='select' && (
                <select className="select" defaultValue={String(d.default)}>
                  {d.options?.map(o => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
                </select>
              )}
              <div className="row helper" style={{gap:8}}>
                <span className="badge">default</span>
                <span className="badge">modificato</span>
              </div>
              <hr className="sep" />
            </div>
          ))}
        </div>
      </div>
      <div className="drawer-footer row" style={{gap:8,justifyContent:'space-between'}}>
        <button className="btn ghost">Ripristina default</button>
        <div className="row" style={{gap:8}}>
          <button className="btn">Salva configurazione</button>
          <button className="btn primary">Esegui ora</button>
        </div>
      </div>
    </div>
  );
}
