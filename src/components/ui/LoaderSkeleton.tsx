import React from 'react';
export function LoaderSkeleton({height=80, lines=1}:{height?:number; lines?:number}){
  return (
    <div className="stack">
      {Array.from({length:lines}).map((_,i)=>(
        <div key={i} className="skeleton" style={{height, borderRadius:12}}/>
      ))}
    </div>
  );
}
