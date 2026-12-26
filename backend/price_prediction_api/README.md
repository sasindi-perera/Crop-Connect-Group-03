# CropConnect Sri Lanka — AI Fair-Price Prediction API (FastAPI + Scikit-learn)

A standalone Python ML regression service built with **FastAPI**, **Pandas**, **NumPy**, and **Scikit-learn** (`RandomForestRegressor`).

> **Data Notice:** The included dataset generator (`data/generate_demo_dataset.py`) produces clearly labeled **demonstration data** anchored around typical Sri Lankan Economic Centre wholesale ranges (Dambulla DEC, Pettah Manning, Keppetipola DEC, Thambuttegama DEC). Replace `data/sri_lanka_market_prices_demo.csv` with verified HARTI / Department of Agriculture / PMB datasets before production use.

## Setup & Training

```bash
cd backend/price_prediction_api
python -m venv .venv
.venv\Scripts\activate      # Windows (or source .venv/bin/activate on macOS/Linux)
pip install -r requirements.txt

# 1. Generate demonstration dataset
python data/generate_demo_dataset.py

# 2. Train Scikit-learn regression model & print MAE / RMSE / R²
python train.py

# 3. Run FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive API docs will be available at `http://localhost:8000/docs`.

## Connecting the Expo Mobile App

Add to your root `.env` file:

```env
EXPO_PUBLIC_PREDICTION_API_URL=http://localhost:8000
```

*(On a physical phone, replace `localhost` with your computer's local LAN IP, e.g. `http://192.168.1.10:8000`.)*

If the FastAPI server is offline, the CropConnect app transparently falls back to its local rule-based demo heuristic and clearly labels which engine produced the estimate.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check + model load status |
| `GET` | `/model-info` | Model metadata, MAE, RMSE, R², and demo-data flag |
| `GET` | `/markets` | Supported Sri Lankan districts & wholesale economic centres |
| `POST` | `/predict` | Fair-price prediction with uncertainty range, demand, trend & best market |
