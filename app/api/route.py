from fastapi import APIRouter, Request
import numpy as np
import pandas as pd
from app.api.schema import WaterInput


router = APIRouter(
    prefix="/v1/api"
)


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
}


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


@router.post("/predict")
async def predict(data: WaterInput, request: Request):
    model = request.app.state.model
    solids_max = request.app.state.solids_max

    df = pd.DataFrame([data.model_dump()])

    df_eng = engineer_features(df, solids_max)

    pred = model.predict(df_eng)[0]
    proba = model.predict_proba(df_eng)[0][1]

    if proba > 0.7:
        risk = "HIGH"
    elif proba > 0.4:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    return {
        "potable": bool(pred),
        "risk_probability": float(proba),
        "risk_level": risk
    }
