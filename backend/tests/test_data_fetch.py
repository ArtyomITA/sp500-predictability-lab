import types
import pandas as pd
import backend.data_fetch as dfmod

def fake_download(symbol, **kwargs):
    # Simulate multi-index columns as yfinance may return when multiple symbols
    idx = pd.date_range('2024-01-01', periods=3, freq='D')
    cols = pd.MultiIndex.from_product([
        ['Open','High','Low','Close','Adj Close','Volume'],
        [symbol]
    ])
    data = [
        [10,11,9,10.5,10.4,1000],
        [10.5,11.2,10.2,11,10.9,1200],
        [11,11.5,10.8,11.3,11.1,1500],
    ]
    pdf = pd.DataFrame(data, index=idx, columns=cols)
    return pdf

def test_fetch_ohlcv_flattens(monkeypatch):
    monkeypatch.setattr(dfmod.yf, 'download', fake_download)
    rows = dfmod.fetch_ohlcv('SPY', limit=5, period='1mo')
    assert len(rows) == 3
    sample = rows[0]
    assert set(sample.keys()) == {'date','open','high','low','close','volume'}
    assert isinstance(sample['open'], float)
    assert sample['volume'] == 1000
