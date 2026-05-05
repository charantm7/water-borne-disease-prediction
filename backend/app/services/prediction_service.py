
from __future__ import annotations

import logging
from typing import Dict, List, Tuple

import numpy as np
import pandas as pd

from backend.app.schemas.water import (
    DiseaseInfo,
    ParameterStatus,
    PredictionResponse,
    WaterInput,
)
from backend.app.services import model_service
from backend.app.utils.constants import DISEASE_RULES, RECOMMENDATIONS, WHO_RANGES

logger = logging.getLogger(__name__)


def _analyse_parameters(data: Dict[str, float]) -> Dict[str, ParameterStatus]:
    """Compare each parameter against WHO safe ranges."""
    result: Dict[str, ParameterStatus] = {}
    for param, meta in WHO_RANGES.items():
        value = data.get(param, 0.0)
        lo, hi = meta.get("min"), meta.get("max")

        if lo is None or hi is None:
            status = "NORMAL"
        elif param == "ph":
            if value < lo:
                status = "LOW"
            elif value > hi:
                status = "HIGH"
            else:
                status = "NORMAL"
        else:
            status = "HIGH" if value > hi else (
                "LOW" if value < lo else "NORMAL")

        result[param] = ParameterStatus(
            value=round(value, 3),
            status=status,
            who_min=lo,
            who_max=hi,
            unit=meta.get("unit", ""),
            label=meta.get("label", param),
        )
    return result


def _get_diseases(data: Dict[str, float]) -> List[DiseaseInfo]:
    diseases: List[DiseaseInfo] = []
    seen = set()
    for rule in DISEASE_RULES:
        try:
            triggered = rule["trigger"](data)
        except Exception:
            triggered = False

        if triggered and rule["name"] not in seen:
            seen.add(rule["name"])
            diseases.append(DiseaseInfo(
                name=rule["name"],
                pathogen=rule["pathogen"],
                severity=rule["severity"],
                symptoms=rule["symptoms"],
                param=rule["param"],
            ))

    # Sort by severity: HIGH → MEDIUM → LOW
    _order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    diseases.sort(key=lambda d: _order.get(d.severity, 9))
    return diseases


# ─── Risk scoring ───────────────────────────────────────────────────────────────

def _compute_risk_score(unsafe_prob: float, n_violations: int, n_diseases: int) -> int:
    """
    Weighted formula:
      60% from model unsafe probability
      25% from parameter violations ratio
      15% from disease count (capped at 5)
    """
    model_component = unsafe_prob * 60
    violation_ratio = min(n_violations / len(WHO_RANGES), 1.0)
    violation_comp = violation_ratio * 25
    disease_comp = min(n_diseases / 5, 1.0) * 15
    score = model_component + violation_comp + disease_comp
    return min(100, max(0, round(score)))


def _risk_level(score: int) -> str:
    if score >= 65:
        return "HIGH"
    if score >= 35:
        return "MEDIUM"
    return "LOW"


# ─── Recommendations ────────────────────────────────────────────────────────────

def _build_recommendations(
    is_unsafe: bool,
    param_analysis: Dict[str, ParameterStatus],
    diseases: List[DiseaseInfo],
) -> List[str]:
    recs: List[str] = []

    if not is_unsafe:
        recs.append(RECOMMENDATIONS["general_safe"])
        return recs

    recs.append(RECOMMENDATIONS["general_unsafe"])
    recs.append(RECOMMENDATIONS["boil"])

    violated = [p for p, s in param_analysis.items() if s.status != "NORMAL"]
    for param in violated:
        if param in RECOMMENDATIONS:
            msg = RECOMMENDATIONS[param]
            if msg not in recs:
                recs.append(msg)

    recs.append(RECOMMENDATIONS["ro_filter"])

    if any(d.severity == "HIGH" for d in diseases):
        recs.append(RECOMMENDATIONS["medical"])

    return recs


# ─── Main entry point ───────────────────────────────────────────────────────────

def predict(water_input: WaterInput) -> PredictionResponse:
    feature_cols = model_service.get_feature_cols()
    meta = model_service.get_model_meta()

    data = water_input.model_dump()
    X = pd.DataFrame([[data[col] for col in feature_cols]],
                     columns=feature_cols)

    proba = model_service.predict_proba(X)[0]
    safe_prob = float(proba[1])
    unsafe_prob = float(proba[0])

    predicted_class = int(proba[1] >= 0.5)

    param_analysis = _analyse_parameters(data)
    violations = [p for p, s in param_analysis.items() if s.status != "NORMAL"]

    diseases = _get_diseases(data) if predicted_class == 0 or len(
        violations) > 2 else []

    risk_score = _compute_risk_score(
        unsafe_prob, len(violations), len(diseases))
    risk_lvl = _risk_level(risk_score)

    potability_label = "Safe" if predicted_class == 1 else "Unsafe"

    recommendations = _build_recommendations(
        is_unsafe=(predicted_class == 0),
        param_analysis=param_analysis,
        diseases=diseases,
    )

    return PredictionResponse(
        potability=potability_label,
        potability_code=predicted_class,
        risk_score=risk_score,
        risk_level=risk_lvl,
        safe_probability=round(safe_prob, 4),
        diseases=diseases,
        recommendations=recommendations,
        parameter_analysis=param_analysis,
        model_info={
            "type": meta.get("model_type", "Ensemble"),
            "accuracy": str(meta.get("accuracy", "N/A")),
            "auc": str(meta.get("auc", "N/A")),
        },
    )
