import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()

@dataclass
class Settings:
    newsapi_key: str | None = os.getenv('NEWSAPI_KEY')
    alpha_key: str | None = os.getenv('ALPHA_VANTAGE_KEY')
    twelve_key: str | None = os.getenv('TWELVE_DATA_KEY')
    marketaux_key: str | None = os.getenv('MARKETAUX_KEY')
    fmp_key: str | None = os.getenv('FMP_KEY') or os.getenv('FINANCIAL_MODELING_PREP_KEY')
    market_provider: str = os.getenv('MARKET_PROVIDER','yahoo')  # yahoo | alpha | twelve

SETTINGS = Settings()
