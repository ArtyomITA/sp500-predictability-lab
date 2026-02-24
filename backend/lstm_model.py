from __future__ import annotations
from typing import List, Dict, Tuple

# Optional heavy deps; only import when used
try:
    import numpy as np
    import pandas as pd
    from tensorflow import keras
except Exception as e:  # pragma: no cover
    np = None
    pd = None
    keras = None


def available() -> bool:
    return np is not None and pd is not None and keras is not None


def build_and_train_lstm(prices: List[float], lookback: int = 30, epochs: int = 3) -> Dict:
    if not available():
        raise RuntimeError("ML deps not installed (numpy/pandas/tensorflow)")
    import numpy as _np
    import pandas as _pd
    from tensorflow.keras import layers

    series = _np.array(prices, dtype=_np.float32)
    X, y = [], []
    for i in range(len(series) - lookback - 1):
        X.append(series[i:i+lookback])
        y.append(series[i+lookback])
    X = _np.array(X)[..., None]  # (n, lookback, 1)
    y = _np.array(y)

    model = keras.Sequential([
        layers.Input(shape=(lookback, 1)),
        layers.LSTM(32),
        layers.Dense(1)
    ])
    model.compile(optimizer='adam', loss='mse')
    hist = model.fit(X, y, epochs=epochs, batch_size=32, verbose=0, validation_split=0.1)
    pred = model.predict(X[-1:])
    return {
        'epochs': epochs,
        'final_loss': float(hist.history['loss'][-1]),
        'prediction_last': float(pred[0,0])
    }
