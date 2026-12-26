"""
Train a Scikit-learn Regression Pipeline for Sri Lankan crop fair-price prediction.

Usage:
    python data/generate_demo_dataset.py
    python train.py
"""

from datetime import datetime, timezone
from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

BASE_DIR = Path(__file__).parent
DATA_PATH = BASE_DIR / "data" / "sri_lanka_market_prices_demo.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "price_model.joblib"
META_PATH = MODEL_DIR / "model_metadata.json"

CATEGORICAL_FEATURES = [
    "crop_name",
    "category",
    "variety",
    "district",
    "season",
    "quality",
    "crop_condition",
    "market_demand",
]
NUMERIC_FEATURES = ["month", "quantity_kg"]
TARGET = "price_lkr_per_kg"

def train() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Run `python data/generate_demo_dataset.py` first."
        )

    df = pd.read_csv(DATA_PATH)
    X = df[CATEGORICAL_FEATURES + NUMERIC_FEATURES]
    y = df[TARGET].astype(float)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
            ("num", StandardScaler(), NUMERIC_FEATURES),
        ]
    )

    model = RandomForestRegressor(
        n_estimators=180,
        max_depth=22,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("regressor", model),
        ]
    )

    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)

    mae = float(mean_absolute_error(y_test, preds))
    rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
    r2 = float(r2_score(y_test, preds))

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)

    metadata = {
        "model_type": "RandomForestRegressor (Scikit-learn Pipeline)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset_file": DATA_PATH.name,
        "dataset_rows": int(len(df)),
        "is_demo_data": True,
        "data_notice": (
            "Trained on structured demonstration data anchored around Sri Lankan "
            "Economic Centre wholesale bands. Replace with verified HARTI/DOA datasets for production."
        ),
        "features": CATEGORICAL_FEATURES + NUMERIC_FEATURES,
        "metrics": {
            "mae_lkr_per_kg": round(mae, 2),
            "rmse_lkr_per_kg": round(rmse, 2),
            "r2_score": round(r2, 4),
        },
        "districts": sorted(df["district"].unique().tolist()),
        "crops": sorted(df["crop_name"].unique().tolist()),
    }

    META_PATH.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(f"Saved model -> {MODEL_PATH}")
    print(f"MAE: LKR {mae:.2f}/kg | RMSE: LKR {rmse:.2f}/kg | R^2: {r2:.4f}")

if __name__ == "__main__":
    train()
