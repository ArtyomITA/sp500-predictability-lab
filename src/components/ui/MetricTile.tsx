import React from 'react';

export default function MetricTile({ label, value, unit }: { label: string; value: string | number; unit?: string }){
  return (
    <div className="tile">
      <div className="value">{value}{unit ? <small style={{marginLeft:6,fontSize:'.9rem',opacity:.8}}>{unit}</small> : null}</div>
      <div className="label">{label}</div>
    </div>
  );
}
