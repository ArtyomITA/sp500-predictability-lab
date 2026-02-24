import React from 'react';

interface BannerProps { tone?: 'info' | 'warn' | 'error' | 'success'; title?: string; message?: string; children?: React.ReactNode; }

const toneMap: Record<string,{bg:string; border:string; icon:string}> = {
  info: { bg:'rgba(var(--primary-rgb),0.10)', border:'var(--primary)', icon:'ℹ' },
  warn: { bg:'rgba(255,200,0,0.10)', border:'var(--yellow)', icon:'⚠' },
  error:{ bg:'rgba(255,0,72,0.12)', border:'var(--error)', icon:'⛔' },
  success:{ bg:'rgba(0,200,120,0.12)', border:'var(--green)', icon:'✔' }
};

export const Banner: React.FC<BannerProps> = ({ tone='info', title, message, children }) => {
  const t = toneMap[tone] || toneMap.info;
  return (
    <div style={{background:t.bg,border:`1px solid ${t.border}`,padding:12,borderRadius:14,display:'flex',gap:12,alignItems:'flex-start'}}>
      <span style={{fontSize:'1rem',lineHeight:1}}>{t.icon}</span>
      <div style={{display:'flex',flexDirection:'column',gap:4}}>
        {title && <div style={{fontWeight:600,fontSize:'.8rem'}}>{title}</div>}
        {message && <div style={{fontSize:'.7rem',lineHeight:1.3}}>{message}</div>}
        {children}
      </div>
    </div>
  );
};
