import React from 'react';
export default function AppFooter(){
  return (
    <footer style={{borderTop:'1px dashed rgba(255,255,255,.12)'}}> 
      <div style={{maxWidth:1200,margin:'0 auto',padding:'18px 20px',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}>
        <small className="helper">Strumento per ricerca scientifica – Non è consulenza finanziaria</small>
        <div className="row" style={{gap:8}}>
          <button className="btn ghost" onClick={()=>document.documentElement.setAttribute('data-theme','light')}>Tema chiaro</button>
          <button className="btn ghost" onClick={()=>document.documentElement.setAttribute('data-theme','dark')}>Tema scuro</button>
        </div>
      </div>
    </footer>
  );
}
