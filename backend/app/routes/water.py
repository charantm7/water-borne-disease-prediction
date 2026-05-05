
import logging
from datetime import datetime

from fastapi import APIRouter, HTTPException

from backend.app.schemas.water import PredictionResponse, WaterInput
from backend.app.services import prediction_service
from backend.app.services.model_service import get_model_meta

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Predict water potability and disease risk",
    tags=["Prediction"],
)
async def predict(payload: WaterInput) -> PredictionResponse:

    try:
        result = prediction_service.predict(payload)
        logger.info(
            "Prediction: potability=%s risk_score=%d risk_level=%s",
            result.potability, result.risk_score, result.risk_level,
        )
        return result
    except Exception as exc:
        logger.exception("Prediction failed")
        raise HTTPException(
            status_code=500, detail=f"Prediction error: {str(exc)}") from exc


@router.get(
    "/health",
    summary="Service health check",
    tags=["System"],
)
async def health_check():
    """Return service status and model metadata."""
    try:
        meta = get_model_meta()
        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "model": meta,
        }
    except Exception as exc:
        raise HTTPException(
            status_code=503, detail=f"Model not loaded: {str(exc)}") from exc
