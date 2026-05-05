

import logging
from pathlib import Path
import pandas as pd

import joblib
import numpy as np

logger = logging.getLogger(__name__)

FEATURE_COLS = [
    "ph",
    "Hardness",
    "Solids",
    "Chloramines",
    "Sulfate",
    "Conductivity",
    "Organic_carbon",
    "Trihalomethanes",
    "Turbidity",
]
_scaler = None
FEATURES = FEATURE_COLS
SOLIDS_MAX = None


MODEL_META = {
    "model_type": "Custom (water_model.pkl)",
    "accuracy": "94.38%",
    "auc": "73,7%",
    "feature_cols": FEATURE_COLS,
}


WHO_RANGES = {
    "ph": {
        "label": "pH",
        "min": 6.5,
        "max": 8.5,
        "unit": ""
    },
    "Hardness": {
        "label": "Hardness",
        "min": 0,
        "max": 300,
        "unit": "mg/L"
    },
    "Solids": {
        "label": "Total Dissolved Solids (TDS)",
        "min": 0,
        "max": 500,
        "unit": "ppm"
    },
    "Chloramines": {
        "label": "Chloramines",
        "min": 0,
        "max": 4.0,
        "unit": "mg/L"
    },
    "Sulfate": {
        "label": "Sulfate",
        "min": 0,
        "max": 250,
        "unit": "mg/L"
    },
    "Conductivity": {
        "label": "Electrical Conductivity",
        "min": 0,
        "max": 800,
        "unit": "μS/cm"
    },
    "Organic_carbon": {
        "label": "Total Organic Carbon (TOC)",
        "min": 0,
        "max": 5.0,
        "unit": "mg/L"
    },
    "Trihalomethanes": {
        "label": "Trihalomethanes (THMs)",
        "min": 0,
        "max": 100,
        "unit": "μg/L"
    },
    "Turbidity": {
        "label": "Turbidity",
        "min": 0,
        "max": 5.0,
        "unit": "NTU"
    }
}  # same as training


def _count_who_violations(row):
    count = 0
    for col, rng in WHO_RANGES.items():
        if col in row:
            v = row[col]
            if not np.isnan(v):
                if v < rng["min"] or v > rng["max"]:
                    count += 1
    return count


def engineer_features(df, solids_max):
    df = df.copy()

    df["ph_deviation"] = (df["ph"] - 7.0).abs()
    df["hard_cond_ratio"] = df["Hardness"] / (df["Conductivity"] + 1e-9)
    df["chlor_oc_interact"] = df["Chloramines"] * df["Organic_carbon"]
    df["halogen_burden"] = df["Chloramines"] + df["Trihalomethanes"]

    df["impurity_score"] = df["Turbidity"] * df["Solids"] / (solids_max + 1)

    df["log_Solids"] = np.log1p(df["Solids"])
    df["log_Conductivity"] = np.log1p(df["Conductivity"])
    df["who_violation_count"] = df.apply(_count_who_violations, axis=1)

    return df


_model = None

MODEL_PATH = Path(__file__).parent.parent.parent / "water_model.pkl"


def get_all_feature_cols():
    return FEATURE_COLS + [
        "ph_deviation",
        "hard_cond_ratio",
        "chlor_oc_interact",
        "halogen_burden",
        "impurity_score",
        "log_Solids",
        "log_Conductivity",
        "who_violation_count",
    ]


def load_model() -> None:
    global _model, _scaler, FEATURES, SOLIDS_MAX

    if _model is not None:
        return

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}. "
            "Place your water_model.pkl in the backend/ directory."
        )

    logger.info("Loading model from %s", MODEL_PATH)

    bundle = joblib.load(MODEL_PATH)

    if isinstance(bundle, dict):
        if "model" not in bundle:
            raise ValueError("Invalid model file: 'model' key missing")

        _model = bundle["model"]
        _scaler = bundle.get("scaler", None)

        FEATURES = bundle.get("features", get_all_feature_cols())
        SOLIDS_MAX = bundle.get("solids_max", 1000)

        logger.info("Loaded model bundle with metadata")

    else:
        _model = bundle
        _scaler = None
        FEATURES = get_all_feature_cols()
        SOLIDS_MAX = 1000

        logger.warning("Loaded model WITHOUT metadata — using defaults")

    logger.info("Model loaded successfully")


def _ensure_loaded() -> None:
    if _model is None:
        load_model()


def get_model():
    _ensure_loaded()
    return _model


def get_feature_cols() -> list:
    return FEATURE_COLS


def get_model_meta() -> dict:
    return MODEL_META


def predict_proba(input_array: np.ndarray) -> np.ndarray:
    _ensure_loaded()

    df = pd.DataFrame(input_array, columns=FEATURE_COLS)

    df = engineer_features(df, SOLIDS_MAX)

    df = df[FEATURES]

    X = df.values

    if _scaler is not None:
        X = _scaler.transform(X)

    return _model.predict_proba(X)


def predict_class(input_array: np.ndarray) -> int:
    _ensure_loaded()

    df = pd.DataFrame(input_array, columns=FEATURE_COLS)
    df = engineer_features(df, SOLIDS_MAX)
    df = df[FEATURES]

    X = df.values

    if _scaler is not None:
        X = _scaler.transform(X)

    return int(_model.predict(X)[0])
