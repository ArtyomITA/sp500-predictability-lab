from __future__ import annotations
from typing import List, Dict, Any
import threading, time

_SEQ = 0

_LOCK = threading.Lock()
_BUFFER: List[Dict[str, Any]] = []
_MAX = 300

def log_event(kind: str, **fields):
    global _SEQ
    with _LOCK:
        _SEQ += 1
        rec = {"ts": time.strftime('%Y-%m-%dT%H:%M:%S'), "kind": kind, "seq": _SEQ}
        rec.update(fields)
        _BUFFER.append(rec)
        if len(_BUFFER) > _MAX:
            del _BUFFER[:len(_BUFFER)-_MAX]

def get_events(kind: str|None=None, limit: int=50) -> List[Dict[str,Any]]:
    with _LOCK:
        data = [r for r in _BUFFER if (kind is None or r['kind']==kind)]
    return data[-limit:]

def get_events_after(seq: int, kind: str|None=None) -> List[Dict[str,Any]]:
    with _LOCK:
        return [r for r in _BUFFER if r['seq']>seq and (kind is None or r['kind']==kind)]
