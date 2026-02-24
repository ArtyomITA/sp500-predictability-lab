import React from 'react';

export default function StatusChip({ state }: { state: 'neutral'|'running'|'completed'|'error' }){
  const map = {
    neutral: { cls:'status-neutral', label:'Neutro', emoji:'ℹ️' },
    running: { cls:'status-running', label:'In esecuzione', emoji:'⏱️' },
    completed: { cls:'status-ok', label:'Completato', emoji:'✅' },
    error: { cls:'status-error', label:'Errore', emoji:'❌' },
  } as const;
  const { cls, label, emoji } = map[state];
  return <span className={`status-chip ${cls}`} aria-live="polite">{emoji} {label}</span>;
}
