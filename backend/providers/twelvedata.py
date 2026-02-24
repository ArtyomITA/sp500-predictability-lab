from __future__ import annotations
import time, requests
from typing import List, Dict

TD_URL = "https://api.twelvedata.com/time_series"
# Free tier 8/min -> interval ~7.5s spacing if we wanted strict; we soft throttle.
_LAST = 0.0
_MIN_INTERVAL = 7.5

def _throttle():
    global _LAST
    now = time.time()
    dt = now - _LAST
    if dt < _MIN_INTERVAL:
        time.sleep(_MIN_INTERVAL - dt)
    _LAST = time.time()

class TwelveDataClient:
    def __init__(self, api_key: str|None):
        self.api_key = api_key
    def daily(self, symbol: str, outputsize: int = 200) -> List[Dict]:
        if not self.api_key:
            return []
        _throttle()
        params = {
            'symbol': symbol,
            'interval': '1day',
            'outputsize': min(outputsize, 5000),
            'apikey': self.api_key
        }
        r = requests.get(TD_URL, params=params, timeout=30)
        status = r.status_code
        try:
            data = r.json()
        except Exception:
            data = {}
        if status != 200:
            from backend.logs import log_event
            log_event('twelve_http_error', status=status, symbol=symbol)
            r.raise_for_status()
        values = data.get('values') or []
        rows: List[Dict] = []
        for v in values:
            try:
                rows.append({
                    'date': v['datetime'],
                    'open': float(v['open']),
                    'high': float(v['high']),
                    'low': float(v['low']),
                    'close': float(v['close']),
                    'volume': int(float(v['volume'])) if v.get('volume') not in (None,'') else None,
                })
            except Exception:
                continue
        rows.sort(key=lambda r: r['date'])
        if not rows:
            meta = data.get('meta') or {}
            msg = data.get('message') or meta.get('symbol') or 'empty'
            from backend.logs import log_event
            log_event('twelve_empty', symbol=symbol, msg=str(msg)[:60])
        return rows
