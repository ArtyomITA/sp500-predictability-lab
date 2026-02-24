import { MetricDef, ModelKey, ParamDef } from '../types';

// Solo definizioni UI. Niente dati mock runtime.
export const MODELS_INFO = [
  { key: 'A', title: 'Accademico', badge: 'Dataset+News', description: 'Visualizza dataset e news per data.' },
  { key: 'B', title: 'Prediction', badge: 'Modello', description: 'Previsione; algoritmo selezionabile in Configura.' },
  { key: 'C', title: 'Prediction Full', badge: 'Con Sentiment', description: 'Previsione completa (sentiment in seguito).' },
] as const;

export const PARAMS: Record<ModelKey, ParamDef[]> = {
  A: [
    { key:'p1', emoji:'🧩', name:'Param 1', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Dati & Orizzonte' },
    { key:'p2', emoji:'⚙️', name:'Param 2', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Segnali Tecnici' },
    { key:'p3', emoji:'🧪', name:'Param 3', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Addestramento' },
  ],
  B: [
    { key:'algo', emoji:'🧠', name:'Algoritmo', description:'Scegli il modello', type:'select', options:[{label:'XGBoost', value:'xgboost'},{label:'Altro', value:'custom'}], default:'xgboost', group:'Addestramento' },
    { key:'p1', emoji:'🧩', name:'Param 1', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Dati & Orizzonte' },
    { key:'p2', emoji:'⚙️', name:'Param 2', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Segnali Tecnici' },
    { key:'p3', emoji:'🧪', name:'Param 3', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Addestramento' },
  ],
  C: [
    { key:'p1', emoji:'🧩', name:'Param 1', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Dati & Orizzonte' },
    { key:'p2', emoji:'⚙️', name:'Param 2', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'Segnali Tecnici' },
    { key:'p3', emoji:'🧪', name:'Param 3', description:'Descrizione sintetica', type:'number', min:0, max:100, step:1, default:50, group:'News & Sentiment' },
  ],
};

export const METRICS: MetricDef[] = [
  { key:'dir_precision', name:'Precisione direzionale', description:'Quota previsioni corrette', unit:'%', higherIsBetter:true },
  { key:'rmse', name:'RMSE', description:'Errore quadratico medio', unit:'', higherIsBetter:false },
  { key:'stability', name:'Stabilità', description:'Coerenza nel tempo', unit:'', higherIsBetter:true },
];

// Nessun dato runtime (news/sessions/dataset) finché non colleghiamo il backend.
