from __future__ import annotations
import time, requests
from datetime import datetime, timezone
from typing import List, Dict, Optional, Tuple

BASE_URL = "https://query1.finance.yahoo.com/v8/finance/chart/{symbol}"

def _build_url(symbol: str, start: Optional[str]=None, end: Optional[str]=None, period: Optional[str]=None, interval: str='1d'):
    params = { 'interval': interval }
    if start and end:
        # Convert date YYYY-MM-DD to epoch
        def _to_epoch(d: str):
            dt = datetime.strptime(d, '%Y-%m-%d').replace(tzinfo=timezone.utc)
            return int(dt.timestamp())
        params['period1'] = _to_epoch(start)
        params['period2'] = _to_epoch(end)
    else:
        # Use range param (yahoo expects '5y','1y','max' etc.)
        params['range'] = period or '5y'
    return BASE_URL.format(symbol=symbol), params

_DIRECT_CACHE: Dict[Tuple, Tuple[float, List[Dict]]] = {}
_TTL = 300  # seconds

def direct_yahoo_fetch(symbol: str, start: Optional[str]=None, end: Optional[str]=None, period: Optional[str]=None, limit: int=500) -> List[Dict]:
    """Direct Yahoo Finance chart endpoint fetch.

    Uses a tiny in-memory cache distinct from sqlite layer so repeated fallback
    invocations inside the TTL don't hammer Yahoo again.
    """
    key = (symbol.upper(), start or '', end or '', period or '', limit)
    now = time.time()
    cached = _DIRECT_CACHE.get(key)
    if cached and (now - cached[0]) < _TTL:
        from backend.logs import log_event
        log_event('yahoo_direct_cache_hit', symbol=symbol, rows=len(cached[1]))
        return cached[1]
    url, params = _build_url(symbol, start, end, period)
    headers = { 'User-Agent': 'Mozilla/5.0 (yfinance-fallback)' }
    r = requests.get(url, params=params, headers=headers, timeout=20)
    r.raise_for_status()
    js = r.json()
    result = (js.get('chart') or {}).get('result') or []
    if not result:
        return []
    r0 = result[0]
    ts = r0.get('timestamp') or []
    indicators = (r0.get('indicators') or {}).get('quote') or []
    if not indicators:
        return []
    q = indicators[0]
    opens = q.get('open') or []
    highs = q.get('high') or []
    lows = q.get('low') or []
    closes = q.get('close') or []
    vols = q.get('volume') or []
    rows: List[Dict] = []
    # Iterate keeping chronological order; ts already ascending
    for i, t in enumerate(ts[-limit:]):
        try:
            dt = datetime.fromtimestamp(t, tz=timezone.utc).date().isoformat()
            rows.append({
                'date': dt,
                'open': float(opens[i]) if opens[i] is not None else None,
                'high': float(highs[i]) if highs[i] is not None else None,
                'low': float(lows[i]) if lows[i] is not None else None,
                'close': float(closes[i]) if closes[i] is not None else None,
                # normalize volume to int or None (avoid floats)
                'volume': int(vols[i]) if i < len(vols) and vols[i] not in (None, 'null') else None,
            })
        except Exception:
            continue
    # Ensure sorted ascending by date then tail limit
    rows.sort(key=lambda r: r['date'])
    rows = rows[-limit:]
    _DIRECT_CACHE[key] = (now, rows)
    return rows
