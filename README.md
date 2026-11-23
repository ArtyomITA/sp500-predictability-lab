# SP500 Predictability Lab

By **Adrian Ciprian Iancu** · [GitHub](https://github.com/ArtyomITA) · [Hugging Face](https://huggingface.co/adriandj3) · [LinkedIn](https://www.linkedin.com/in/adrian-ciprian-iancu-a2a477391) · [site](https://artyomita.github.io/)

> Progetto personale, full-stack lab per analizzare, visualizzare e predire serie storiche azionarie (focus S&P 500).

UI dark futuristica (**Vite + React + TypeScript**) servita da un backend **Flask** con provider dati multipli, caching persistente e demo LSTM.

## Stack

| Layer | Tecnologie |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, React Router v6 |
| Backend | Python 3.11, Flask, yfinance, pandas |
| Caching | SQLite (persistente) + in-memory TTL |
| ML (opzionale) | TensorFlow/Keras, LSTM demo |
| Dati mercato | Yahoo Finance, Alpha Vantage, Twelve Data |
| Notizie | NewsAPI, Alpha Vantage News, Marketaux |

## Struttura

```
backend/          # Flask app, provider, cache, LSTM model
scripts/          # Script standalone (fetch dataset, train LSTM)
src/              # React + TypeScript SPA
  components/     # Charts, modali, UI primitives
  sections/       # Pagine (Home, Dataset, News, Glossary, Admin)
  styles/         # Design system (tokens, base, global CSS)
server.py         # Entry point Flask (serve SPA + API)
requirements.txt  # Dipendenze Python core
requirements-ml.txt  # Dipendenze ML opzionali (TensorFlow)
```

## Quick Start

### 1. Frontend (dev server)

```powershell
npm install
npm run dev
```

Rotte SPA: `/` Home · `/dataset` · `/news` · `/glossary` · `/admin`

### 2. Backend

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
npm run build          # compila il frontend in dist/
python server.py       # Flask serve SPA + API su porta 5000
```

### 3. Variabili d'ambiente (opzionali)

Copia `.env.example` → `.env` e imposta le chiavi che vuoi usare:

```dotenv
NEWSAPI_KEY=...
ALPHA_VANTAGE_KEY=...
TWELVE_DATA_KEY=...
MARKETAUX_KEY=...
FMP_KEY=...
MARKET_PROVIDER=yahoo   # yahoo | alpha | twelve
```

Senza chiavi il progetto funziona con Yahoo Finance (nessuna registrazione richiesta).

### 4. ML opzionale: LSTM demo

```powershell
pip install -r requirements-ml.txt
python scripts/train_lstm.py --symbol SPY --epochs 5
```

## API Reference

| Endpoint | Metodo | Descrizione |
|----------|--------|-------------|
| `/api/health` | GET | Stato servizio + timestamp |
| `/api/dataset` | GET | OHLCV giornaliero, params: `symbol`, `limit`, `provider`, `period` |
| `/api/news` | GET | Notizie mercato, params: `query`, `limit` |
| `/api/predict` | GET | Predizione SMA baseline, params: `symbol`, `lookback`, `horizon` |
| `/api/providers/status` | GET | Quali provider API sono configurati |

**Formato OHLCV:** `{ date: YYYY-MM-DD, open, high, low, close, volume }`

## Provider Dati

| Provider | Chiave richiesta | Note |
|----------|-----------------|------|
| Yahoo Finance | No | Default; soggetto a rate limit occasionali |
| Alpha Vantage | `ALPHA_VANTAGE_KEY` | Throttling 5 req/min |
| Twelve Data | `TWELVE_DATA_KEY` | Throttling soft |

## Feature Principali

- **Data Explorer** comparativo tra provider (Home)
- **Dataset page** con tabs tabla / grafico OHLC / statistiche, range rapidi, esportazione
- **News page** con feed notizie, rilevanza, source e placeholder sentiment
- **Caching a due livelli**: in-memory TTL 180s + SQLite persistente per riuso tra sessioni
- **Coalescing richieste** per evitare burst su provider con rate limit
- **LSTM demo** addestrabile localmente (script `train_lstm.py`)

## Note Tecniche

- `auto_adjust=False` forzato su yfinance per coerenza OHLC
- La cache SQLite (`backend/market_cache.db`) si ricrea automaticamente a runtime
- Nessun fallback automatico tra provider (scelta trasparente: se il provider scelto non ha dati, ritorna `warning: empty-result`)
- `PROJECT_STATUS.md` contiene backlog e panoramica dettagliata dello stato
