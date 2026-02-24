from __future__ import annotations
import os, time
from typing import List, Dict
import requests

ALPHA_URL = "https://www.alphavantage.co/query"

# Basic throttle: Alpha Vantage free tier 5 calls/min + 500/day
_LAST_CALL = 0.0
_MIN_INTERVAL = 12.5  # seconds (approx 5/min)

class AlphaVantageClient:
    def __init__(self, api_key: str|None):
        self.api_key = api_key
    def _throttle(self):
        global _LAST_CALL
        now = time.time()
        delta = now - _LAST_CALL
        if delta < _MIN_INTERVAL:
            time.sleep(_MIN_INTERVAL - delta)
        _LAST_CALL = time.time()
    def daily(self, symbol: str, adjusted: bool = False, compact: bool = True) -> List[Dict]:
        if not self.api_key:
            return []
        self._throttle()
        fn = 'TIME_SERIES_DAILY_ADJUSTED' if adjusted else 'TIME_SERIES_DAILY'
        params = {
            'function': fn,
            'symbol': symbol,
            'apikey': self.api_key,
            'outputsize': 'compact' if compact else 'full'
        }
        r = requests.get(ALPHA_URL, params=params, timeout=30)
        status = r.status_code
        try:
            data = r.json()
        except Exception:
            data = {}
        if status != 200:
            from backend.logs import log_event
            log_event('alpha_http_error', status=status, symbol=symbol)
            r.raise_for_status()
        series_key = 'Time Series (Daily)' if not adjusted else 'Time Series (Daily)'
        ts = data.get(series_key) or {}
        rows: List[Dict] = []
        for date, o in ts.items():
            try:
                rows.append({
                    'date': date,
                    'open': float(o.get('1. open')),
                    'high': float(o.get('2. high')),
                    'low': float(o.get('3. low')),
                    'close': float(o.get('4. close')),
                    'volume': int(float(o.get('5. volume'))) if o.get('5. volume') else None,
                })
            except Exception:
                continue
        rows.sort(key=lambda r: r['date'])
        if not rows:
            # possible reasons: invalid symbol, rate limit, key invalid
            note = 'empty'
            if 'Note' in data:
                note = 'note:' + data['Note'][:60]
            elif 'Error Message' in data:
                note = 'err:' + data['Error Message'][:60]
            from backend.logs import log_event
            log_event('alpha_empty', symbol=symbol, note=note)
        return rows
