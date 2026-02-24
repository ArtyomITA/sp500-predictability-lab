import React from 'react';

interface FetchState<T>{ loading:boolean; error?:string; data?:T }
function useApi<T=any>(url:string|undefined){
  const [st,setSt]=React.useState<FetchState<T>>({loading:false});
  const run=()=>{
    if(!url) return; setSt({loading:true}); fetch(url).then(r=>r.json().then(j=>({ok:r.ok,j}))).then(({ok,j})=>{
      if(!ok||j.error) setSt({loading:false,error:j.error||'err'}); else setSt({loading:false,data:j});
    }).catch(e=>setSt({loading:false,error:String(e)}));
  };
  return {...st, run};
}

export default function TestApis(){
  const [symbol,setSymbol]=React.useState('SPY');
  const alpha=useApi(`/api/test/alpha/news?symbol=${symbol}`);
  const twelve=useApi(`/api/test/twelve/price?symbol=${symbol}`);
  const marketaux=useApi(`/api/test/marketaux/news?symbol=${symbol}`);
  const fmp=useApi(`/api/test/fmp/quote?symbol=${symbol}`);
  const status=useApi(`/api/providers/status`);
  React.useEffect(()=>{ status.run(); },[]);
  return (
    <div className="stack" style={{gap:32}}>
      <header className="stack" style={{gap:8}}>
        <h1 style={{margin:0}}>API Test Center</h1>
        <p className="helper" style={{margin:0}}>Panoramica rapida dei provider e dato grezzo per inspection prima del collegamento ai modelli.</p>
        <div className="row" style={{gap:10}}>
          <select className="select" value={symbol} onChange={e=>setSymbol(e.target.value)}>
            <option value="SPY">SPY</option>
            <option value="AAPL">AAPL</option>
            <option value="MSFT">MSFT</option>
          </select>
          <button className="btn" onClick={()=>{alpha.run();twelve.run();marketaux.run();fmp.run();}}>Fetch All</button>
          <button className="btn ghost" onClick={()=>status.run()}>Refresh Status</button>
        </div>
        {status.data && (
          <div style={{fontSize:12,display:'flex',flexWrap:'wrap',gap:8}}>
            {Object.entries(status.data).map(([k,v])=> <span key={k} className="badge" style={{background: v? 'var(--ok-color,#1b5e20)':'#552'}}>{k}:{String(v)}</span>)}
          </div>
        )}
      </header>
      <section className="grid" style={{gap:20, gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))'}}>
        <ProviderCard title="Alpha Vantage News" state={alpha} onFetch={alpha.run} render={()=> (
          <ul className="stack" style={{margin:0,paddingLeft:16,fontSize:12}}>
            {alpha.data?.items?.map((n:any,i:number)=>(<li key={i}>{n.title} <span style={{opacity:.6}}>{n.relevance}</span></li>))}
          </ul>) } />
        <ProviderCard title="TwelveData Price" state={twelve} onFetch={twelve.run} render={()=> (
          <table style={{width:'100%',fontSize:12}}><tbody>{twelve.data?.data?.map((r:any,i:number)=>(<tr key={i}><td>{r.date}</td><td style={{textAlign:'right'}}>{r.close}</td></tr>))}</tbody></table>
        ) } />
        <ProviderCard title="MarketAux News" state={marketaux} onFetch={marketaux.run} render={()=> (
          <ul className="stack" style={{margin:0,paddingLeft:16,fontSize:12}}>
            {marketaux.data?.items?.map((n:any,i:number)=>(<li key={i}>{n.title} <span style={{opacity:.6}}>{n.sentiment}</span></li>))}
          </ul>) } />
        <ProviderCard title="FMP Quote" state={fmp} onFetch={fmp.run} render={()=> (
          <pre style={{fontSize:11,whiteSpace:'pre-wrap'}}>{JSON.stringify(fmp.data?.data, null, 2)}</pre>
        ) } />
      </section>
    </div>
  );
}

function ProviderCard({title,state,onFetch,render}:{title:string;state:FetchState<any>;onFetch:()=>void;render:()=>React.ReactNode}){
  return (
    <div className="card stack" style={{gap:8}}>
      <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <strong>{title}</strong>
        <button className="btn ghost" disabled={state.loading} onClick={onFetch}>{state.loading?'...':'Fetch'}</button>
      </div>
      {state.error && <div style={{color:'var(--error)',fontSize:12}}>Errore: {state.error}</div>}
      {!state.error && !state.loading && !state.data && <div className="helper" style={{fontSize:12}}>Nessun dato</div>}
      {state.data && <div style={{maxHeight:180,overflow:'auto',border:'1px solid var(--outline-faint)',borderRadius:8,padding:6}}>{render()}</div>}
    </div>
  );
}
