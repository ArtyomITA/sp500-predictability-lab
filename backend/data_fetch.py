from __future__ import annotations
import time
from typing import Optional, List, Dict, Tuple

import pandas as pd
import yfinance as yf
import threading
from .config import SETTINGS
from .providers.alpha_vantage import AlphaVantageClient
from .providers.twelvedata import TwelveDataClient
from .cache import cache_store, cache_fetch
from .logs import log_event
from .providers.yahoo_direct import direct_yahoo_fetch

_ALPHA_CLIENT = None
_TWELVE_CLIENT = None
_QUEUE_LOCK = threading.Lock()
_INFLIGHT = {}  # key -> Event

_YMAP = {
    'SPX': '^GSPC',
    'SPY': 'SPY',
}

# Simple in-memory cache: key -> (ts, rows)
_CACHE: Dict[Tuple,str] = {}
_CACHE_TTL = 180  # seconds

def _map_symbol(symbol: str) -> str:
    s = symbol.upper()
    return _YMAP.get(s, s)

def _df_to_rows(df: pd.DataFrame, limit: int) -> List[Dict]:
    if df is None or df.empty:
        return []
    df = df.tail(limit).reset_index()
    rows: List[Dict] = []
    for _, r in df.iterrows():
        date_val = r.get('Date', r.get('Datetime'))
        d = date_val.date().isoformat() if hasattr(date_val, 'date') else str(date_val)
        rows.append({
            'date': d,
            'open': float(r['Open']),
            'high': float(r['High']),
            'low': float(r['Low']),
            'close': float(r['Close']),
            'volume': int(r['Volume']) if pd.notna(r['Volume']) else None,
        })
    return rows

def fetch_ohlcv(symbol: str, start: Optional[str]=None, end: Optional[str]=None, limit: int=500, period: Optional[str]=None, use_cache: bool = True) -> List[Dict]:
    """Fetch daily OHLCV (Yahoo Finance only, no fallback).

    period: es. '1y','2y','5y','max' (usato solo se non forniti start/end)
    """
    # Provider switch
    provider = SETTINGS.market_provider
    sym_up = symbol.upper()
    # Try cache first (for non param filtered cases: daily range w/out start/end)
    if not start and not end:
        cached = cache_fetch(provider, sym_up, limit)
        if cached and len(cached) >= min(10, limit//2):
            log_event('cache_hit', provider=provider, symbol=symbol, rows=len(cached))
            return cached[-limit:]
    key = (provider, sym_up)
    if provider in ('alpha','twelve'):
        with _QUEUE_LOCK:
            if key in _INFLIGHT:
                ev = _INFLIGHT[key]
            else:
                ev = threading.Event()
                _INFLIGHT[key] = ev
        if not ev.is_set():
            try:
                if provider == 'alpha':
                    global _ALPHA_CLIENT
                    _ALPHA_CLIENT = _ALPHA_CLIENT or AlphaVantageClient(SETTINGS.alpha_key)
                    rows = _ALPHA_CLIENT.daily(_map_symbol(symbol), adjusted=False, compact=True)
                else:
                    global _TWELVE_CLIENT
                    _TWELVE_CLIENT = _TWELVE_CLIENT or TwelveDataClient(SETTINGS.twelve_key)
                    rows = _TWELVE_CLIENT.daily(_map_symbol(symbol))
                cache_store(provider, sym_up, rows)
                log_event('fetch_provider', provider=provider, symbol=symbol, rows=len(rows))
            finally:
                ev.set()
                with _QUEUE_LOCK:
                    _INFLIGHT.pop(key, None)
        else:
            # wait for other fetch
            ev.wait(timeout=35)
        # After fetch or wait, read from cache
        rows = cache_fetch(provider, sym_up, limit if not start and not end else 5000)
        if start:
            rows = [r for r in rows if r['date'] >= start]
        if end:
            rows = [r for r in rows if r['date'] <= end]
        log_event('provider_result', provider=provider, symbol=symbol, rows=len(rows))
        return rows[-limit:]
    ysym = _map_symbol(symbol)
    cache_key = (symbol.upper(), start or '', end or '', period or '', str(limit))
    if use_cache:
        cval = _CACHE.get(cache_key)
        if cval and (time.time() - cval[0]) < _CACHE_TTL:
            return cval[1]
    # Force auto_adjust False to retain original OHLC values (yfinance changed default)
    kwargs = {"interval": "1d", "progress": False, "threads": False, "auto_adjust": False}
    if start:
        kwargs['start'] = start
    if end:
        kwargs['end'] = end
    if not start and not end:
        kwargs.setdefault('period', period or '5y')
    last_err = None
    df = pd.DataFrame()
    for i in range(3):
        try:
            df = yf.download(ysym, **kwargs)
            if df is not None and not df.empty and isinstance(df.columns, pd.MultiIndex):
                df.columns = [c[0] for c in df.columns]
            if df is not None and not df.empty:
                break
        except Exception as e:  # rate limit or network
            last_err = e
            if 'rate' in str(e).lower() or 'Too Many Requests' in str(e):
                log_event('yahoo_rate_limit', symbol=symbol, attempt=i+1)
            time.sleep(1.5 * (i + 1))
    size = 0 if df is None else len(df)
    log_event('yahoo_download', symbol=symbol, mapped=ysym, rows_raw=size, period=kwargs.get('period'), err=bool(last_err))
    rows = []
    if df is not None and not df.empty:
        rows = _df_to_rows(df, limit)
    # Fallback: direct chart endpoint if empty OR if we received too few rows (< limit/3) (likely truncated by rate issues)
    if not rows or (rows and len(rows) < max(5, limit//3)):
        try:
            drows = direct_yahoo_fetch(ysym, start=start, end=end, period=kwargs.get('period'), limit=limit)
            if drows:
                # Merge unique by date (prefer yfinance values if already present)
                by_date = {r['date']: r for r in drows}
                for r in rows:
                    by_date[r['date']] = r  # override fallback with original
                merged = list(by_date.values())
                merged.sort(key=lambda r: r['date'])
                rows = merged[-limit:]
                log_event('yahoo_direct', symbol=symbol, rows=len(rows))
        except Exception as fe:
            log_event('yahoo_direct_fail', symbol=symbol, error=str(fe)[:80])
            if (df is None or df.empty) and last_err:
                # propagate original if absolutely nothing worked
                raise last_err
    print(f"[data_fetch] rows_returned={len(rows)} (after tail limit={limit})")
    if use_cache and rows:
        _CACHE[cache_key] = (time.time(), rows)
    cache_store('yahoo', symbol.upper(), rows)
    log_event('cache_store', provider='yahoo', symbol=symbol, rows=len(rows))
    return rows
