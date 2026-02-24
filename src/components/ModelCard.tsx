import React from 'react';
import StatusChip from './ui/StatusChip';
import { MiniLineChart } from './charts/MiniLineChart';

export default function ModelCard({
  title, badge, description, status='neutral', onConfigure, onRun, onExpand, runEnabled
}: {
  title: string;
  badge: string;
  description: string;
  status?: 'neutral'|'running'|'completed'|'error';
  onConfigure?: ()=>void;
  onRun?: ()=>void;
  onExpand?: ()=>void;
  runEnabled?: boolean;
}){
  return (
  <div className="card card--prime stack" aria-live="polite">
      <div className="row" style={{justifyContent:'space-between'}}>
        <div className="row" style={{gap:10,alignItems:'baseline'}}>
          <h3>{title}</h3>
          <span className="badge">{badge}</span>
        </div>
        <StatusChip state={status}/>
      </div>
  <p className="helper" style={{marginTop:-6}}>{description}</p>

  <div className="row actions" style={{gap:10}}>
        <button className="btn" onClick={onConfigure}>⚙️ Configura</button>
        <button className="btn primary" onClick={onRun} disabled={!runEnabled}>▶️ Esegui</button>
        <button className="btn ghost" onClick={onExpand}>⤢ Espandi</button>
      </div>

      <hr className="sep" />
      <div className="stack" style={{gap:8}}>
        <MiniLineChart values={[1,1.05,1.02,1.08,1.04,1.1]} />
        <div className="helper">In attesa di risultati dal backend…</div>
      </div>
    </div>
  );
}
