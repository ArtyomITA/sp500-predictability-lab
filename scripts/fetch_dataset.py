import argparse
from backend.data_fetch import fetch_ohlcv

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--symbol', default='SPX')
    ap.add_argument('--start')
    ap.add_argument('--end')
    ap.add_argument('--limit', type=int, default=10)
    args = ap.parse_args()
    data = fetch_ohlcv(symbol=args.symbol, start=args.start, end=args.end, limit=args.limit)
    print(f"Rows: {len(data)}")
    for r in data[:min(5,len(data))]:
        print(r)
