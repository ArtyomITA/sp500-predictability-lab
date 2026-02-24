import React from 'react';

export function MiniLineChart({values,width=240,height=60,color='var(--accent)'}:{values:number[];width?:number;height?:number;color?:string}){
  if(!values.length) return null;
  const min=Math.min(...values); const max=Math.max(...values); const span=max-min || 1;
  const pts=values.map((v,i)=>{
    const x=(i/(values.length-1))*width;
    const y=height-4 - ((v-min)/span)*(height-8);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
  return (
    <svg width={width} height={height} role="img" aria-label="trend">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
