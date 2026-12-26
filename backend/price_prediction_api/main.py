"""
CropConnect Sri Lanka — FastAPI AI Crop Fair-Price Prediction Service.

Uses a Scikit-learn RandomForestRegressor pipeline trained on structured
Sri Lankan demonstration market data (swap in verified HARTI / DOA datasets
via `train.py` without changing this API contract).

Run:
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
"""

from datetime import datetime, date
from pathlib import Path
from typing import List, Literal, Optional
import json
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "models" / "price_model.joblib"
META_PATH = BASE_DIR / "models" / "model_metadata.json"
DATA_PATH = BASE_DIR / "data" / "sri_lanka_market_prices_demo.csv"

MARKET_CENTRES = {
    "Colombo": "Pettah Manning Wholesale Market",
    "Gampaha": "Peliyagoda Manning Terminal",
    "Kalutara": "Panadura Wholesale Hub",
    "Kandy": "Kandy Central Wholesale Market",
    "Matale": "Dambulla Dedicated Economic Centre (DEC)",
    "Nuwara Eliya": "Nuwara Eliya Economic Centre",
    "Badulla": "Keppetipola Dedicated Economic Centre",
    "Anuradhapura": "Thambuthegama Dedicated Economic Centre",
    "Polonnaruwa": "Polonnaruwa Agri Trading Terminal",
    "Kurunegala": "Kurunegala Wholesale Distribution Yard",
    "Puttalam": "Puttalam Agri Hub",
    "Hambantota": "Sooriyawewa / Meegahajandura Exchange",
    "Galle": "Galle Central Bazaar",
    "Matara": "Matara Municipal Wholesale Market",
    "Ratnapura": "Ratnapura Central Town Fair",
    "Jaffna": "Thirunelvely Wholesale Market",
}

app = FastAPI(
    title="CropConnect Fair-Price Prediction API",
    version="1.0.0",
    description="Scikit-learn regression service for Sri Lankan crop fair-price estimation.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model_pipeline = None
model_metadata = {}
historical_df = None

def load_artifacts() -> None:
    global model_pipeline, model_metadata, historical_df
    if MODEL_PATH.exists():
        model_pipeline = joblib.load(MODEL_PATH)
    if META_PATH.exists():
        model_metadata = json.loads(META_PATH.read_text(encoding="utf-8"))
    if DATA_PATH.exists():
        historical_df = pd.read_csv(DATA_PATH)

load_artifacts()

def parse_month_and_season(harvest_date_str: Optional[str]) -> tuple[int, str]:
    month = date.today().month
    if harvest_date_str:
        try:
            month = datetime.strptime(harvest_date_str[:10], "%Y-%m-%d").month
        except ValueError:
            pass
    if month in (10, 11, 12, 1):
        return month, "Maha"
    if month in (5, 6, 7):
        return month, "Yala"
    return month, "Inter-Monsoon"

class PredictionInput(BaseModel):
    crop_name: str = Field(..., examples=["Big Onion"])
    category: str = Field(default="Vegetables")
    variety: str = Field(default="Standard")
    quantity_kg: float = Field(..., gt=0)
    quality: Literal["Standard", "Good", "Premium"] = "Good"
    district: str = Field(..., examples=["Matale"])
    nearest_town: Optional[str] = None
    harvest_date: Optional[str] = None
    current_market_price_lkr: Optional[float] = Field(default=None, gt=0)
    crop_condition: str = Field(default="Fresh Harvest")
    market_demand: Optional[Literal["Low", "Moderate", "High"]] = None

class ImpactFactor(BaseModel):
    name: str
    impact: Literal["positive", "negative", "neutral"]
    description: str
    multiplier_text: str

class PredictionResponse(BaseModel):
    estimated_price_per_kg: int
    min_expected_price: int
    max_expected_price: int
    suggested_selling_price: int
    estimated_total_value: int
    expected_market_demand: Literal["Low", "Moderate", "High"]
    price_trend: Literal["increasing", "decreasing", "stable"]
    trend_percentage: float
    recommended_selling_period: str
    best_selling_location: str
    best_selling_district: str
    confidence_label: str
    uncertainty_percent: float
    explanation: str
    factors: List[ImpactFactor]
    engine: str
    is_demo_data: bool
    source_baseline: str

@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": model_pipeline is not None,
        "is_demo_data": model_metadata.get("is_demo_data", True),
    }

@app.get("/model-info")
def model_info():
    if not model_metadata:
        raise HTTPException(
            status_code=503,
            detail="Model not trained yet. Run generate_demo_dataset.py and train.py.",
        )
    return model_metadata

@app.get("/markets")
def markets():
    return [
        {"district": dist, "market_centre": centre}
        for dist, centre in MARKET_CENTRES.items()
    ]

@app.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionInput):
    if model_pipeline is None:
        raise HTTPException(
            status_code=503,
            detail="Model artifact missing. Run `python data/generate_demo_dataset.py && python train.py`.",
        )

    month, season = parse_month_and_season(payload.harvest_date)
    demand = payload.market_demand or ("High" if month in (11, 12, 4) else "Moderate")

    row = pd.DataFrame(
        [
            {
                "crop_name": payload.crop_name,
                "category": payload.category,
                "variety": payload.variety,
                "district": payload.district,
                "season": season,
                "quality": payload.quality,
                "crop_condition": payload.crop_condition,
                "market_demand": demand,
                "month": month,
                "quantity_kg": float(payload.quantity_kg),
            }
        ]
    )

    # Predict using pipeline + tree ensemble spread for uncertainty interval
    preprocessor = model_pipeline.named_steps["preprocessor"]
    regressor = model_pipeline.named_steps["regressor"]
    X_tx = preprocessor.transform(row)
    tree_preds = np.array([est.predict(X_tx)[0] for est in regressor.estimators_])

    raw_pred = float(np.mean(tree_preds))
    tree_std = float(np.std(tree_preds))

    # Optional anchoring when farmer supplies a verified current local market price
    blended_pred = raw_pred
    if payload.current_market_price_lkr:
        blended_pred = 0.65 * raw_pred + 0.35 * float(payload.current_market_price_lkr)

    est_price = int(round(max(30.0, blended_pred)))
    uncertainty_pct = round(min(22.0, max(6.0, (tree_std / max(raw_pred, 1.0)) * 100)), 1)
    min_price = int(round(est_price * (1 - uncertainty_pct / 100)))
    max_price = int(round(est_price * (1 + uncertainty_pct / 100)))

    # Compare against district averages to suggest best selling location
    best_dist = payload.district
    best_centre = MARKET_CENTRES.get(payload.district, "Regional Wholesale Market")
    if historical_df is not None:
        crop_slice = historical_df[
            historical_df["crop_name"].str.lower() == payload.crop_name.lower()
        ]
        if not crop_slice.empty:
            best_row = crop_slice.groupby("district")["price_lkr_per_kg"].mean().sort_values(ascending=False)
            best_dist = str(best_row.index[0])
            best_centre = MARKET_CENTRES.get(best_dist, best_dist)

    # Price trend from season + condition
    trend: Literal["increasing", "decreasing", "stable"] = "stable"
    trend_pct = 1.5
    if payload.crop_condition in ("Surplus / Rescue", "Near-Ripe / Urgent"):
        trend = "decreasing"
        trend_pct = 8.5
    elif demand == "High" or season == "Maha":
        trend = "increasing"
        trend_pct = 5.4

    rec_period = (
        "Sell immediately (within 24–48 hrs) to prevent post-harvest spoilage."
        if payload.crop_condition in ("Surplus / Rescue", "Near-Ripe / Urgent")
        else "Optimal selling window: 3–7 days while wholesale demand remains firm."
        if demand == "High"
        else "Sell within 7–14 days or compare regional DEC bids before dispatch."
    )

    factors = [
        ImpactFactor(
            name="Crop, Variety & Category",
            impact="neutral",
            description=f"{payload.crop_name} ({payload.variety}) in {payload.category} benchmark.",
            multiplier_text="ML feature",
        ),
        ImpactFactor(
            name="District & Nearest Town",
            impact="positive" if payload.district in ("Colombo", "Gampaha", "Kandy") else "neutral",
            description=f"{payload.district}{f' ({payload.nearest_town})' if payload.nearest_town else ''} — {MARKET_CENTRES.get(payload.district, 'Local Market')}.",
            multiplier_text="Regional index",
        ),
        ImpactFactor(
            name="Quality Grade & Condition",
            impact="positive" if payload.quality in ("Good", "Premium") else "negative" if "Urgent" in payload.crop_condition or "Rescue" in payload.crop_condition else "neutral",
            description=f"{payload.quality} grade with '{payload.crop_condition}' condition.",
            multiplier_text="Ensemble weight",
        ),
        ImpactFactor(
            name="Season & Demand",
            impact="positive" if demand == "High" else "negative" if demand == "Low" else "neutral",
            description=f"{season} season (month {month}) with {demand.lower()} expected demand.",
            multiplier_text=f"{demand} demand",
        ),
    ]

    if payload.current_market_price_lkr:
        factors.append(
            ImpactFactor(
                name="Current Local Market Price",
                impact="positive" if payload.current_market_price_lkr >= raw_pred else "negative",
                description=f"Blended 35% with farmer-reported local rate (LKR {payload.current_market_price_lkr:.0f}/kg).",
                multiplier_text="35% anchor",
            )
        )

    r2 = model_metadata.get("metrics", {}).get("r2_score", 0.0)
    confidence_label = (
        f"Scikit-learn RandomForestRegressor (R²={r2}, ±{uncertainty_pct}% tree range)"
    )

    return PredictionResponse(
        estimated_price_per_kg=est_price,
        min_expected_price=min_price,
        max_expected_price=max_price,
        suggested_selling_price=int(round(est_price * (1.04 if payload.quality == "Premium" else 1.0))),
        estimated_total_value=int(round(est_price * payload.quantity_kg)),
        expected_market_demand=demand,
        price_trend=trend,
        trend_percentage=trend_pct,
        recommended_selling_period=rec_period,
        best_selling_location=f"{best_centre} ({best_dist})",
        best_selling_district=best_dist,
        confidence_label=confidence_label,
        uncertainty_percent=uncertainty_pct,
        explanation=(
            f"Estimated using a Scikit-learn RandomForestRegressor trained on "
            f"{model_metadata.get('dataset_rows', 0)} structured demonstration records "
            f"for Sri Lankan agricultural markets. Not a guaranteed sale price."
        ),
        factors=factors,
        engine="FastAPI Scikit-learn RandomForestRegressor",
        is_demo_data=True,
        source_baseline="Demo Historical Dataset (replace with verified HARTI/DOA data)",
    )
