from app.api.route import router as model_router
from fastapi import FastAPI
import joblib
from contextlib import asynccontextmanager


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("model Loading....")
    data = joblib.load("app/model/water_model.pkl")

    app.state.model = data["model"]
    app.state.solids_max = data["solids_max"]
    print("model loaded successfully")

    yield

    print("Shutting down....")


app = FastAPI(lifespan=lifespan)

app.include_router(model_router)


@app.get("/health")
def health():
    return {"message": "Server running..."}
