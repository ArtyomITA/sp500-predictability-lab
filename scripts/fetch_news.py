import argparse
from backend.news_fetch import fetch_news_items

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--query', default='S&P 500')
    ap.add_argument('--from')
    ap.add_argument('--to')
    ap.add_argument('--limit', type=int, default=5)
    args = ap.parse_args()
    items = fetch_news_items(query=args.query, date_from=getattr(args,'from'), date_to=getattr(args,'to'), limit=args.limit)
    print(f"Items: {len(items)}")
    for it in items[:min(5,len(items))]:
        print(f"- {it['date']} | {it['source']}: {it['title']}")
