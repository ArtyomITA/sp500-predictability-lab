import os, json, pprint
from backend.config import SETTINGS
from backend.providers.alpha_vantage import AlphaVantageClient
from backend.providers.twelvedata import TwelveDataClient
from backend.data_fetch import fetch_ohlcv

symbol = 'SPY'
print('--- ENV KEYS PRESENT ---')
print('ALPHA_VANTAGE_KEY set:', bool(SETTINGS.alpha_key))
print('TWELVE_DATA_KEY set:', bool(SETTINGS.twelve_key))

print('\n--- YAHOO (yfinance) ---')
try:
    from backend.config import SETTINGS as S
    S.market_provider = 'yahoo'
    rows = fetch_ohlcv(symbol, limit=5)
    print('rows:', len(rows))
    print(rows[-2:])
except Exception as e:
    print('ERROR:', e)

print('\n--- ALPHA VANTAGE ---')
if SETTINGS.alpha_key:
    c = AlphaVantageClient(SETTINGS.alpha_key)
    rows = c.daily(symbol, adjusted=False, compact=True)
    print('rows:', len(rows))
    print(rows[-2:])
else:
    print('SKIPPED (missing key)')

print('\n--- TWELVE DATA ---')
if SETTINGS.twelve_key:
    c = TwelveDataClient(SETTINGS.twelve_key)
    rows = c.daily(symbol)
    print('rows:', len(rows))
    print(rows[-2:])
else:
    print('SKIPPED (missing key)')

print('\nDone.')
