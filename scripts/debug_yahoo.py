import yfinance as yf, pandas as pd, time
SYMBOL='SPY'
for i in range(3):
    print(f'Attempt {i+1}')
    try:
        df = yf.download(SYMBOL, period='1mo', interval='1d', progress=False, auto_adjust=False, threads=False)
        print('rows:', 0 if df is None else len(df))
        print(df.tail())
        break
    except Exception as e:
        print('ERROR:', e)
        time.sleep(2*(i+1))
print('Done')
