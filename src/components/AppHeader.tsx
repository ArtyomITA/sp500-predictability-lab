import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function AppHeader() {
  const loc = useLocation();
  const [theme, setTheme] = React.useState<'light'|'dark'>(() => (document.documentElement.getAttribute('data-theme') as any) || 'light');
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    setTheme(next);
  };

  return (
    <header style={{position:'sticky',top:0,zIndex:20,backdropFilter:'blur(8px)',borderBottom:'1px solid rgba(255,255,255,.08)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,padding:'14px 20px',maxWidth:1200,margin:'0 auto'}}>
        <div className="row" style={{gap:10}}>
          <span style={{fontWeight:900,letterSpacing:.4}}>
            <Link to="/" style={{textDecoration:'none',color:'inherit'}}>SP500 Predictability Lab</Link>
          </span>
          <span className="badge" title="Ricerca scientifica">🧪 Lab</span>
        </div>
  <nav className="row" style={{gap:12,alignItems:'center'}} aria-label="Navigazione">
          <Link className="btn ghost" to="/news" aria-current={loc.pathname==='/news'}>📰 News</Link>
          <Link className="btn ghost" to="/glossary" aria-current={loc.pathname==='/glossary'}>📚 Glossario</Link>
          <Link className="btn ghost" to="/admin" aria-current={loc.pathname==='/admin'}>🛠️ Admin</Link>
          <Link className="btn ghost" to="/testapi" aria-current={loc.pathname==='/testapi'}>🔌 TestAPI</Link>
          <button className="btn" onClick={toggleTheme} aria-label="Cambia tema">{theme==='light'?'🌙 Scuro':'🔆 Chiaro'}</button>
        </nav>
      </div>
    </header>
  );
}
