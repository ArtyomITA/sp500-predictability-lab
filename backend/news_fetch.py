from __future__ import annotations
from typing import Optional, List, Dict
import os
import requests
from .config import SETTINGS

NEWSAPI_URL = 'https://newsapi.org/v2/everything'

DEFAULT_SOURCES = ['bloomberg','reuters','wsj.com','ft.com']

def fetch_news_items(query: str, date_from: Optional[str]=None, date_to: Optional[str]=None, limit: int=20) -> List[Dict]:
    """Fetch news using NewsAPI if NEWSAPI_KEY available; otherwise return empty list.
    Keep pure-UI behavior minimal until backend integration with a free source is finalized.
    """
    key = SETTINGS.newsapi_key
    if not key:
        return []
    params = {
        'q': query,
        'language': 'en',
        'pageSize': min(limit, 100),
        'sortBy': 'publishedAt',
        'apiKey': key,
        'sources': ','.join([]),
        'searchIn': 'title,description',
    }
    if date_from: params['from'] = date_from
    if date_to: params['to'] = date_to
    # optional domains as a fallback filter
    if not params['sources']:
        params['domains'] = ','.join(DEFAULT_SOURCES)
    resp = requests.get(NEWSAPI_URL, params=params, timeout=15)
    resp.raise_for_status()
    data = resp.json()
    arts = data.get('articles', [])
    items = []
    for a in arts:
        items.append({
            'title': a.get('title'),
            'date': a.get('publishedAt'),
            'source': (a.get('source') or {}).get('name'),
            'url': a.get('url'),
            'sentiment': 'neu',  # placeholder; real sentiment later
            'symbol': 'SPX',
        })
    return items
