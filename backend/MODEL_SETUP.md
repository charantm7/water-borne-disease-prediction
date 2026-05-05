# Model Setup

The backend expects **one file** in this directory:

```
backend/
└── water_model.pkl   ← place your trained model here
```

## Requirements

Your `water_model.pkl` must be a **scikit-learn-compatible** object with:

| Method | Returns |
|--------|---------|
| `.predict(X)` | `array([0])` or `array([1])` — 0 = unsafe, 1 = safe |
| `.predict_proba(X)` | `array([[p_unsafe, p_safe]])` |

`X` is a `pandas.DataFrame` with **exactly these columns in this order**:

```
ph, Hardness, Solids, Chloramines, Sulfate,
Conductivity, Organic_carbon, Trihalomethanes, Turbidity
```

## Starting the backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API loads `water_model.pkl` once on startup. If the file is missing,
the `/api/v1/health` and `/api/v1/predict` endpoints will return a 503/500
with a descriptive error message.
