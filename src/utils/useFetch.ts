import React from 'react';

interface FetchState<T>{ data?:T; error?:string; loading:boolean; }

export function useFetch<T=unknown>(url?:string, options?:RequestInit){
  const [state,setState]=React.useState<FetchState<T>>({loading:!!url});
  React.useEffect(()=>{
    if(!url){return;}
    let aborted=false;
    setState({loading:true});
    fetch(url, options).then(r=>r.json()).then(j=>{
      if(aborted) return; 
      if(j.error){ setState({loading:false,error:j.error}); return; }
      setState({loading:false,data:j});
    }).catch(err=>{ if(!aborted) setState({loading:false,error:err.message}); });
    return ()=>{aborted=true;};
  },[url]);
  return state;
}
