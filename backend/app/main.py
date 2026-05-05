
import logging
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.routes.water import router
from backend.app.services.model_service import load_model

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    stream=sys.stdout,
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("AquaGuard -> Loading ML model")
    load_model()
    logger.info("Model ready. API is live.")
    yield
    logger.info("AquaGuard API shutting down.")


app = FastAPI(
    title="AquaGuard — Water Quality Prediction API",
    description=(
        "ML-powered API to predict water potability, estimate disease risk, "
        "and provide actionable remediation recommendations based on WHO standards."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api/v1")


@app.get("/", tags=["Root"])
async def root():
    return JSONResponse({
        "service": "AquaGuard API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/v1/health",
        "predict": "/api/v1/predict",
    })
