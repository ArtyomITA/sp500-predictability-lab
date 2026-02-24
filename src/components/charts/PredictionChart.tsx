import React from 'react';

export default function PredictionChart({ seriesA, seriesB }: { seriesA: number[]; seriesB?: number[] }){
  const w = 680, h = 260, pad = 32;
  const all = seriesB ? [...seriesA, ...seriesB] : seriesA;
  const min = Math.min(...all), max = Math.max(...all);
  const scaleX = (i:number, len:number) => pad + i * ((w - 2*pad) / (len - 1));
  const scaleY = (v:number) => max===min ? h/2 : pad + (1 - (v - min)/(max-min)) * (h - 2*pad);
  const path = (s:number[]) => s.map((v,i)=>`${i===0?'M':'L'} ${scaleX(i,s.length)} ${scaleY(v)}`).join(' ');
  return (
    <svg width={w} height={h} role="img" aria-label="Grafico predizione vs reale" style={{width:'100%',height:'auto'}}>
      <rect x={0} y={0} width={w} height={h} fill="rgba(255,255,255,.02)" />
      <path d={path(seriesA)} stroke="var(--primary)" strokeWidth={2} fill="none" />
      {seriesB && <path d={path(seriesB)} stroke="var(--accent)" strokeWidth={2} fill="none" opacity={.9} />}
    </svg>
  );
}
