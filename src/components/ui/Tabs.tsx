import React from 'react';

export function Tabs({ tabs, value, onChange }: { tabs: { key: string; label: string }[]; value: string; onChange: (k: string)=>void }){
  return (
    <div className="row" role="tablist" aria-label="Tabs" style={{gap:8}}>
      {tabs.map(t => (
        <button
          key={t.key}
          role="tab"
          aria-selected={value===t.key}
          className={`btn ${value===t.key ? 'primary' : 'ghost'}`}
          onClick={()=>onChange(t.key)}
        >{t.label}</button>
      ))}
    </div>
  );
}
