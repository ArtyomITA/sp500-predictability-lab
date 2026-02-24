export type ModelKey = 'A' | 'B' | 'C';

export type PresetKey = 'Conservative' | 'Balanced' | 'Aggressive';

export interface ParamDef {
  key: string;
  emoji: string;
  name: string;
  description: string;
  unit?: string;
  type: 'number' | 'select' | 'boolean';
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string | number }[];
  default: number | string | boolean;
  group: 'Dati & Orizzonte' | 'Segnali Tecnici' | 'News & Sentiment' | 'Addestramento';
}

export interface MetricDef {
  key: string;
  name: string;
  symbol?: string;
  description: string;
  unit?: string;
  higherIsBetter?: boolean;
}

export interface ModelInfo {
  key: ModelKey;
  title: string;
  badge: string;
  description: string;
}

export interface ModelRunPreview {
  model: ModelKey;
  status: 'neutral' | 'running' | 'completed' | 'error';
  metrics?: Record<string, number>;
  sparkline?: number[];
}

export interface NewsItem {
  id: string;
  title: string;
  date: string; // ISO
  source: string;
  sentiment: 'pos' | 'neg' | 'neu';
  symbol: 'SPX' | 'SPY';
}

export interface AdminSession {
  id: string;
  timestamp: string;
  model: ModelKey;
  durationSec: number;
  status: 'ok' | 'running' | 'queued' | 'error';
}

// Dataset row (daily OHLCV)
export interface OhlcvRow {
  date: string; // ISO date (YYYY-MM-DD)
  open: number; high: number; low: number; close: number; volume: number | null;
}
