import os
import json
from datetime import datetime
from flask import Flask, send_from_directory, request, jsonify
from backend.logs import log_event, get_events, get_events_after
from flask import Response
import itertools
_REQ_IDS = itertools.count(1)

from backend.data_fetch import fetch_ohlcv
from backend.news_fetch import fetch_news_items

app = Flask(__name__, static_folder='dist', static_url_path='')

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def static_proxy(path):
    full_path = os.path.join(app.static_folder, path)
    if os.path.isfile(full_path):
        return send_from_directory(app.static_folder, path)
    # Fallback per SPA routing
    return send_from_directory(app.static_folder, 'index.html')

# --- API ---

@app.get('/api/health')
def api_health():
    return {"status": "ok", "time": datetime.utcnow().isoformat() + 'Z'}

# --- Provider Test Endpoints ---
import requests
from backend.config import SETTINGS

@app.get('/api/providers/status')
def providers_status():
    return {
        'yahoo': True,
        'alpha': bool(SETTINGS.alpha_key),
        'twelve': bool(SETTINGS.twelve_key),
        'marketaux': bool(SETTINGS.marketaux_key),
        'newsapi': bool(SETTINGS.newsapi_key),
        'fmp': bool(SETTINGS.fmp_key),
    }

@app.get('/api/test/alpha/news')
def test_alpha_news():
    if not SETTINGS.alpha_key:
        return jsonify({'error':'missing-key'}), 400
    params = {
        'function':'NEWS_SENTIMENT',
        'tickers': request.args.get('symbol','SPY'),
        'apikey': SETTINGS.alpha_key,
        'sort':'RELEVANCE',
        'limit': 50,
    }
    r = requests.get('https://www.alphavantage.co/query', params=params, timeout=30)
    data = r.json()
    feed = data.get('feed', [])
    slim = [ {'title': f.get('title'), 'time': f.get('time_published'), 'relevance': f.get('relevance_score')} for f in feed[:20] ]
    return {'count': len(feed), 'items': slim[:20], 'raw_note': data.get('Note'), 'raw_error': data.get('Error Message')}

@app.get('/api/test/twelve/price')
def test_twelve_price():
    if not SETTINGS.twelve_key:
        return jsonify({'error':'missing-key'}), 400
    symbol = request.args.get('symbol','SPY')
    params = {'symbol':symbol,'interval':'1day','outputsize':30,'apikey':SETTINGS.twelve_key}
    r = requests.get('https://api.twelvedata.com/time_series', params=params, timeout=30)
    js = r.json()
    vals = js.get('values') or []
    slim = [ {'date': v.get('datetime'), 'close': v.get('close')} for v in vals[:30] ]
    return {'symbol': symbol, 'rows': len(vals), 'data': slim, 'status': js.get('status'), 'message': js.get('message')}

@app.get('/api/test/marketaux/news')
def test_marketaux_news():
    if not SETTINGS.marketaux_key:
        return jsonify({'error':'missing-key'}), 400
    params = {
        'api_token': SETTINGS.marketaux_key,
        'symbols': request.args.get('symbol','SPY'),
        'language':'en',
        'limit':50
    }
    r = requests.get('https://api.marketaux.com/v1/news/all', params=params, timeout=30)
    js = r.json()
    data = js.get('data') or []
    slim = [ {'title': d.get('title'), 'published_at': d.get('published_at'), 'sentiment': d.get('sentiment',{}).get('compound')} for d in data[:25] ]
    return {'count': len(data), 'items': slim, 'meta': js.get('meta')}

@app.get('/api/test/fmp/quote')
def test_fmp_quote():
    if not SETTINGS.fmp_key:
        return jsonify({'error':'missing-key'}), 400
    symbol = request.args.get('symbol','SPY')
    r = requests.get(f'https://financialmodelingprep.com/api/v3/quote/{symbol}', params={'apikey': SETTINGS.fmp_key}, timeout=30)
    data = r.json()
    out = []
    for itm in data[:1]:
        out.append({k: itm.get(k) for k in ('symbol','price','changesPercentage','dayHigh','dayLow','volume','timestamp')})
    return {'symbol': symbol, 'data': out}

@app.get('/api/dataset')
def api_dataset():
    symbol = request.args.get('symbol', 'SPX')
    start = request.args.get('start')
    end = request.args.get('end')
    period = request.args.get('period')  # usato solo se non start/end
    limit = int(request.args.get('limit', '500'))
    provider = request.args.get('provider')
    rid = next(_REQ_IDS)
    log_event('api_request', rid=rid, path='/api/dataset', symbol=symbol, provider=provider, limit=limit)
    try:
        # Temporary override of provider via env switch (monkey patch SETTINGS.market_provider if provided)
        from backend.config import SETTINGS
        original = SETTINGS.market_provider
        if provider in ('yahoo','alpha','twelve'):
            SETTINGS.market_provider = provider
        data = fetch_ohlcv(symbol=symbol, start=start, end=end, period=period, limit=limit)
        SETTINGS.market_provider = original
        if not data:
            log_event('api_response', rid=rid, path='/api/dataset', symbol=symbol, provider=provider or original, rows=0, warning='empty')
            return jsonify({"symbol": symbol, "provider": provider or original, "rows": 0, "data": [], "warning": "empty-result", "rid": rid})
        log_event('api_response', rid=rid, path='/api/dataset', symbol=symbol, provider=provider or original, rows=len(data))
        return jsonify({"symbol": symbol, "provider": provider or original, "rows": len(data), "data": data, "rid": rid})
    except Exception as e:
        log_event('api_error', rid=rid, path='/api/dataset', symbol=symbol, provider=provider, error=str(e))
        return jsonify({"error": str(e), "symbol": symbol, "rid": rid}), 400

@app.get('/api/news')
def api_news():
    query = request.args.get('query', 'S&P 500')
    date_from = request.args.get('from')
    date_to = request.args.get('to')
    limit = int(request.args.get('limit', '20'))
    try:
        items = fetch_news_items(query=query, date_from=date_from, date_to=date_to, limit=limit)
        return jsonify({"query": query, "count": len(items), "items": items})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
@app.post('/api/train/lstm')
def api_train_lstm():
    # Placeholder: implement real training pipeline later
    payload = request.get_json(force=True, silent=True) or {}
    return jsonify({
        "status": "not-implemented",
        "message": "LSTM training endpoint stub. Install ML deps and implement pipeline.",
        "received": payload
    }), 202

@app.get('/api/predict')
def api_predict():
    """Baseline prediction endpoint using simple moving average.
    Params: symbol (default SPX), lookback (5-200, default 20), horizon (1-10, default 1)
    """
    symbol = request.args.get('symbol', 'SPX')
    lookback = int(request.args.get('lookback', '20'))
    horizon = int(request.args.get('horizon', '1'))
    provider = request.args.get('provider') or 'yahoo'
    lookback = max(5, min(lookback, 200))
    horizon = max(1, min(horizon, 10))
    log_event('api_request', path='/api/predict', symbol=symbol, provider=provider, horizon=horizon)
    try:
        rows = []
        for p in ['1mo', '3mo', '6mo']:
            rows = fetch_ohlcv(symbol=symbol, period=p, limit=lookback*3)
            if rows:
                break
        if not rows:
            return jsonify({"symbol": symbol, "provider": provider, "error": "no-data"}), 400
        closes = [r['close'] for r in rows][-lookback:]
        sma = sum(closes) / len(closes)
        preds = [{"t": i + 1, "prediction": sma} for i in range(horizon)]
        log_event('api_response', path='/api/predict', symbol=symbol, provider=provider, rows=len(rows), preds=horizon)
        return jsonify({
            "symbol": symbol,
            "provider": provider,
            "lookback": lookback,
            "horizon": horizon,
            "baseline": "sma",
            "value": sma,
            "predictions": preds,
            "rows_used": len(closes)
        })
    except Exception as e:
        log_event('error', scope='predict', message=str(e), symbol=symbol, provider=provider)
        return jsonify({"error": str(e), "symbol": symbol}), 400

@app.route('/api/logs')
def logs():
    kind = request.args.get('kind')
    limit = int(request.args.get('limit', '150'))
    after = int(request.args.get('after', '0'))
    if after>0:
        events = get_events_after(after, kind=kind)
    else:
        events = get_events(limit=limit, kind=kind)
    return jsonify({'events': events, 'count': len(events)})

@app.route('/api/logs/stream')
def logs_stream():
    def event_stream():
        last = 0
        while True:
            evs = get_events_after(last)
            if evs:
                last = max(e['seq'] for e in evs)
                yield '\n'.join([f"data: {json.dumps(e)}" for e in evs]) + '\n\n'
            time.sleep(1)
    import time
    headers = {'Cache-Control':'no-cache','Content-Type':'text/event-stream','Connection':'keep-alive'}
    return Response(event_stream(), headers=headers)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
