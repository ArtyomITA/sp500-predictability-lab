+import React from 'react';

const GROUPS = [
  { name:'Parametri base', items:[
    {e:'🧩', t:'Param 1', d:'Significato breve del parametro 1.'},
    {e:'⚙️', t:'Param 2', d:'Significato breve del parametro 2.'},
    {e:'🧪', t:'Param 3', d:'Significato breve del parametro 3.'},
  ]},
  { name:'Altri concetti', items:[
    {e:'📰', t:'Sentiment', d:'Tono delle notizie (positivo/negativo/neutro).'},
  ]},
];

export default function Glossary(){
  return (
    <div className="stack">
      <h1>Glossario</h1>
      <p className="helper">Definizioni brevi e "perché è utile qui"</p>
      <div className="stack">
        {GROUPS.map(g => (
          <section key={g.name} className="card stack">
            <h3>{g.name}</h3>
            <div className="stack">
              {g.items.map((i,ix)=> (
                <div key={ix} className="row" style={{justifyContent:'space-between'}}>
                  <div className="row" style={{gap:10,alignItems:'center'}}>
                    <span className="badge">{i.e}</span>
                    <strong>{i.t}</strong>
                  </div>
                  <span className="helper">{i.d} • Perché: migliora la lettura dei segnali</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
