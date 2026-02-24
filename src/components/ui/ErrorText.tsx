import React from 'react';
export function ErrorText({children}:{children:React.ReactNode}){
  return <div style={{color:'var(--error)',fontWeight:600}}>{children}</div>;
}
