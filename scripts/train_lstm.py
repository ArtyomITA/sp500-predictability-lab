import argparse
from backend.data_fetch import fetch_ohlcv
from backend.lstm_model import build_and_train_lstm, available

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--symbol', default='SPY')
    ap.add_argument('--lookback', type=int, default=30)
    ap.add_argument('--epochs', type=int, default=2)
    args = ap.parse_args()

    rows = fetch_ohlcv(symbol=args.symbol, limit=400)
    closes = [r['close'] for r in rows]
    if not closes:
        print('No data.'); exit(1)

    if not available():
        print('ML deps not installed. Install from requirements-ml.txt'); exit(2)

    result = build_and_train_lstm(closes, lookback=args.lookback, epochs=args.epochs)
    print(result)
