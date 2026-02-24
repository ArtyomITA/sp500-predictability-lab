import React from 'react';
import { OhlcvRow } from '../../types';

interface Props { data: OhlcvRow[]; height?: number; showVolume?: boolean; }

// Minimal SVG combined line (close) + high-low wicks + colored body for direction + optional volume bars
export function OhlcChart({ data, height=220, showVolume=true }: Props){
  if(!data.length) return null;
  const w = 600; // internal logical width
  const padX = 10; const padY = 10;
  const prices = data.flatMap(d=>[d.high,d.low,d.open,d.close]);
  const minP = Math.min(...prices); const maxP = Math.max(...prices); const spanP = maxP-minP || 1;
  const vols = data.map(d=>d.volume||0);
  const maxV = Math.max(...vols) || 1;
  const bodyW = Math.max(2, Math.floor((w - padX*2)/data.length * 0.6));
  const volH = showVolume ? 50 : 0;
  const priceAreaH = height - (volH? (volH+8) : 0);
  const scaleY = (p:number)=> padY + (priceAreaH - ( (p - minP)/spanP ) * (priceAreaH - padY*2));
  const scaleX = (i:number)=> padX + i * ( (w - padX*2)/data.length );
  const closeLine = data.map((d,i)=>`${scaleX(i)},${scaleY(d.close)}`).join(' ');
  return (
    <div style={{overflowX:'auto'}}>
      <svg width={w} height={height} role="img" aria-label="OHLC chart">
        <defs>
          <linearGradient id="gradLine" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)"/>
            <stop offset="100%" stopColor="var(--accent)"/>
          </linearGradient>
        </defs>
        {/* Grid horizontal */}
        {Array.from({length:5}).map((_,i)=>{
          const y = padY + i*( (priceAreaH-padY*2)/4 );
          return <line key={i} x1={0} x2={w} y1={y} y2={y} stroke="rgba(255,255,255,.07)" strokeWidth={1}/>;
        })}
        {/* Wicks + bodies */}
        {data.map((d,i)=>{
          const x = scaleX(i);
          const oY = scaleY(d.open); const cY = scaleY(d.close);
          const hY = scaleY(d.high); const lY = scaleY(d.low);
          const up = d.close >= d.open;
          const bodyY = up ? cY : oY;
          const bodyH = Math.max(1, Math.abs(oY-cY));
          return <g key={d.date}>
            <line x1={x} x2={x} y1={hY} y2={lY} stroke="rgba(255,255,255,.4)" strokeWidth={1}/>
            <rect x={x - bodyW/2} y={bodyY} width={bodyW} height={bodyH} fill={up? 'var(--success)':'var(--error)'} rx={1}/>
          </g>;
        })}
        {/* Close line */}
        <polyline points={closeLine} fill="none" stroke="url(#gradLine)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round"/>
        {/* Volume */}
        {showVolume && data.map((d,i)=>{
          const vh = (d.volume||0)/maxV * volH;
          const vx = scaleX(i) - bodyW/2;
          const vy = height - vh;
            return <rect key={'v'+d.date} x={vx} y={vy} width={bodyW} height={vh} fill="rgba(255,255,255,.18)" />;
        })}
      </svg>
    </div>
  );
}
