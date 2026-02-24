# Stato Progetto – Sintesi Aggiornata (31/08/2025)

Questo file fornisce una vista chiara e operativa dello stato della piattaforma (frontend + backend + data providers + backlog).

## 1. Panoramica
Stack: React 18 (Vite + TypeScript) + Flask. Frontend dark futuristico modulare (cards, modali, grafici SVG custom). Backend serve SPA + API mercato/news + stub training. Aggiunta astrazione multi‑provider dati mercato con caching persistente (sqlite) e coalescing richieste per ridurre rate limit.

## 2. Cosa è già pronto
- Routing completo: Home, Dataset (tabs), News, Glossary, Admin.
- Data Explorer (Home) che confronta provider (Yahoo / Alpha Vantage / Twelve Data) con mini OHLC chart.
- Dataset page: tabs (table | chart | stats), range rapidi, provider switch, warning vuoti.
- News page: redesign (row card con sentiment dot placeholder, meta time/source) + Banner stato chiave.
- Componenti UI riusabili: Banner, LoaderSkeleton, ErrorText, OhlcChart, MiniLineChart, FullscreenModel con focus trap, ModelCard prime.
- Design system: tokens estesi + base.css (reset, tipografia fluida, focus ring coerente, varianti pulsanti, prime card, scrollbar personalizzata).
- Provider abstraction + caching: in‑memory TTL + sqlite persistente + coalescing (Alpha/Twelve) + normalizzazione risposta API (campo `provider`).
- Endpoint `/api/predict` baseline (SMA naive) con parametri lookback/horizon.
- Test iniziale (flatten yfinance) con pytest.

## 3. Novità Recenti (ultimo ciclo)
- Campo `provider` aggiunto a `/api/dataset` & `/api/predict`.
- Provider Twelve Data integrato (chiave opzionale) + throttling soft.
- Alpha Vantage client con throttling 5 req/min.
- Sqlite cache (`market_cache.db`) + coalescing fetch multi thread.
- Home Data Explorer comparativa.
- Multi‑tab dataset + stats tiles + header sticky.
- Banner component per messaggi informativi / warning / error.

## 4. Provider Supportati
- Yahoo (yfinance diretto) – dati OHLC giornalieri; soggetto a possibili rate limit 2025 (casi 0 righe).
- Alpha Vantage – TIME_SERIES_DAILY(_ADJUSTED) (chiave `ALPHA_VANTAGE_KEY`), throttling implementato.
- Twelve Data – time_series 1day (chiave `TWELVE_DATA_KEY`), throttling soft.
Fallback: nessuno (scelta consapevole per trasparenza). Tutti normalizzati in: `date, open, high, low, close, volume`.

## 5. Flusso Dati Mercato
Request → (provider switch) → fetch (coalescing se Alpha/Twelve) → normalizzazione → cache sqlite (upsert) → response JSON → frontend charts / stats.

## 6. API Principali
- GET `/api/health` → `{ status, time }`
- GET `/api/dataset?symbol=SPX&limit=200&provider=yahoo|alpha|twelve` → `{ symbol, provider, rows, data[], warning? }`
- GET `/api/news?query=...` → `{ query, count, items[] }` (vuoto se manca NEWSAPI_KEY)
- GET `/api/predict?symbol=SPX&lookback=20&horizon=3` → `{ symbol, provider, baseline, value, predictions[] }`
- POST `/api/train/lstm` (stub) → `{ status: not-implemented }`

### Formato OHLCV normalizzato
`{ date: YYYY-MM-DD, open: number, high: number, low: number, close: number, volume: number|null }`

## 7. Caching & Coalescing
- In‑memory TTL 180s: risposte rapide ripetute param-equivalent.
- Sqlite persistente: tabella `ohlcv(provider,symbol,date,OHLCV)` per riuso sessioni future.
- Coalescing: per (provider,symbol) secondi fetch concorrenti attendono l’evento evitando burst (Alpha/Twelve).

## 8. Stato Modelli
- Nessun modello addestrato lato backend esposto; baseline `/api/predict` = SMA.
- LSTM: script stub; manca pipeline orchestrata + salvataggio modello + inferenza reale.

## 9. Accessibilità & UX
- Focus trap implementata solo nel FullscreenModel.
- Mancano: aria-label su molte icone, skip link, gestione preferenza motion ridotta, annunci live region per caricamenti.

## 10. Logging & Monitoraggio
- Log testuale semplice lato fetch (`[data_fetch] provider=... rows_raw=...`).
- Mancano: structured logging (JSON), correlation id, livello warning/error centralizzato, metriche (latency, hit cache vs network).

## 11. Test
- Presente: 1 test unit (data_fetch flatten).
- Mancano: test provider switch (mock requests), test predict baseline, test componenti (React Testing Library), test hooking error states.

## 12. Backlog (Raggruppato)
### Data & Providers
1. Aggiungere freshness indicator (ultima data per provider) nel Data Explorer.
2. Caching news (sqlite) + TTL.
3. Gestione errori specifici (rate limit, missing key) → codici errore normalizzati.
4. Supporto periodicità intraday (scalable design) opzionale.
### Models / Predict
5. Implementare LSTM pipeline (train, store, load) + versioning.
6. Estendere `/api/predict` per multi-provider (Alpha/Twelve) e fallback sequenziale.
7. Feature engineering (returns, volatility) lato backend.
### UI / UX
8. Ordinamento + esportazione CSV dataset.
9. Comparative dock: mostra metriche chiave (MSE placeholder) e abilita confronto reale.
10. ErrorBoundary + toast/snackbar conciso.
11. Tema chiaro opzionale + preferenza utente (localStorage).
12. Migliorie a11y (tab order, ARIA, annunci live) + test keyboard only.
### Infra / Ops
13. Config produzione (gunicorn + waitress / reverse proxy) + script deploy.
14. Gestione segreti (.env template aggiornato, doc sicurezza).
15. Rate limit interno applicativo per proteggere provider.
### Qualità / Documentazione
16. Documentare schema risposte API (README sezione “API Reference”).
17. Aggiornare README con provider & env vars necessari.
18. Test e2e (Playwright / Cypress) su percorso critico (dataset fetch, news, predict baseline).
19. Coverage report pipeline opzionale.

## 13. Rischi / Criticità Attuali
- Rate limit Yahoo intermittente → dataset vuoti → esperienze “no data”.
- Nessun fallback interno structured logging → difficile tracciare cause reali di vuoto.
- Assenza test regressione multi-provider.
- Baseline predict non segnala in modo distinto cause (no-data vs calcolo riuscito).

## 14. Priorità Prossimi 7 Giorni (sequenza proposta)
1. Error handling & Banner esteso (codici specifici provider) + freshness indicator.
2. Structured logging + metriche semplici (conteggio cache hit/miss).
3. Ordinamento + CSV export dataset.
4. Predict: integra provider attuale (yahoo) con features (return %) + MSE dummy per dock.
5. Test unit provider switch (mock requests) + test predict baseline.
6. Doc API aggiornata (README) + variabili ambiente richieste.

## 15. Come Avviare (rapido)
Backend:
`python -m flask run --port 5000` (assicurare venv attivo e variabili .env caricate).
Frontend build: `npm run build` (dist servito da Flask). Per sviluppo: `npm run dev` (necessaria eventuale proxy se separato).

## 16. Esempi Risposta (estratti)
`/api/dataset` (success): `{ "symbol":"SPX","provider":"yahoo","rows":120,"data":[{...}] }`
`/api/dataset` (vuoto): `{ "symbol":"SPX","provider":"yahoo","rows":0,"data":[],"warning":"empty-result" }`
`/api/predict`: `{ "symbol":"SPX","provider":"yahoo","baseline":"sma","lookback":20,"horizon":3,"value":4521.12,"predictions":[{"t":1,"prediction":4521.12},...] }`

## 17. Note Tecniche yfinance
- `auto_adjust=False` forzato per mantenere coerenza OHLC.
- MultiIndex flatten gestito.
- Rate limit: ritorno DataFrame vuoto → mappato a `warning` e non eccezione fatale.

---
Ultimo aggiornamento: 31/08/2025

