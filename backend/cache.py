from __future__ import annotations
import sqlite3, threading, os, time
from typing import List, Dict

_DB_PATH = os.getenv('MARKET_CACHE_DB', os.path.join(os.path.dirname(__file__), 'market_cache.db'))
_LOCK = threading.Lock()
_INIT = False

def _get_conn():
    global _INIT
    conn = sqlite3.connect(_DB_PATH, check_same_thread=False)
    if not _INIT:
        with _LOCK:
            if not _INIT:
                c = conn.cursor()
                c.execute("""CREATE TABLE IF NOT EXISTS ohlcv (
                    provider TEXT NOT NULL,
                    symbol TEXT NOT NULL,
                    date TEXT NOT NULL,
                    open REAL, high REAL, low REAL, close REAL, volume REAL,
                    PRIMARY KEY(provider, symbol, date)
                )""")
                c.execute("CREATE INDEX IF NOT EXISTS idx_ohlcv_sym_date ON ohlcv(symbol,date)")
                conn.commit()
                _INIT = True
    return conn

def cache_store(provider: str, symbol: str, rows: List[Dict]):
    if not rows:
        return
    conn = _get_conn()
    with _LOCK:
        cur = conn.cursor()
        cur.executemany(
            "INSERT OR REPLACE INTO ohlcv(provider,symbol,date,open,high,low,close,volume) VALUES (?,?,?,?,?,?,?,?)",
            [(
                provider, symbol.upper(), r['date'], r['open'], r['high'], r['low'], r['close'], r.get('volume')
            ) for r in rows]
        )
        conn.commit()

def cache_fetch(provider: str, symbol: str, limit: int) -> List[Dict]:
    conn = _get_conn()
    cur = conn.cursor()
    cur.execute("SELECT date,open,high,low,close,volume FROM ohlcv WHERE provider=? AND symbol=? ORDER BY date DESC LIMIT ?", (provider, symbol.upper(), limit))
    rows = []
    for d,o,h,l,c,v in cur.fetchall():
        rows.append({"date": d, "open": o, "high": h, "low": l, "close": c, "volume": int(v) if v is not None else None})
    rows.reverse()  # chronological
    return rows

def cache_has_recent(provider: str, symbol: str, recent_date: str) -> bool:
    conn = _get_conn()
    cur = conn.cursor()
    cur.execute("SELECT 1 FROM ohlcv WHERE provider=? AND symbol=? AND date=? LIMIT 1", (provider, symbol.upper(), recent_date))
    return cur.fetchone() is not None
