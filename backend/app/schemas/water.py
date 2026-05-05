from pydantic import BaseModel, Field, field_validator
from typing import List, Dict, Optional


class WaterInput(BaseModel):
    ph: float = Field(..., ge=0.0, le=14.0,
                      description="pH level (WHO: 6.5–8.5)")
    Hardness: float = Field(..., ge=0.0, le=600.0,
                            description="Hardness in mg/L (WHO: 0–300)")
    Solids: float = Field(..., ge=0.0, le=100000.0,
                          description="Total Dissolved Solids in ppm (WHO: 0–500)")
    Chloramines: float = Field(..., ge=0.0, le=20.0,
                               description="Chloramines in mg/L (WHO: 0–4.0)")
    Sulfate: float = Field(..., ge=0.0, le=600.0,
                           description="Sulfate in mg/L (WHO: 0–250)")
    Conductivity: float = Field(..., ge=0.0, le=2000.0,
                                description="Electrical Conductivity in μS/cm (WHO: 0–800)")
    Organic_carbon: float = Field(..., ge=0.0, le=50.0,
                                  description="Total Organic Carbon in mg/L (WHO: 0–5.0)")
    Trihalomethanes: float = Field(..., ge=0.0, le=200.0,
                                   description="Trihalomethanes in μg/L (WHO: 0–100)")
    Turbidity: float = Field(..., ge=0.0, le=20.0,
                             description="Turbidity in NTU (WHO: 0–5.0)")

    model_config = {"json_schema_extra": {
        "example": {
            "ph": 7.2, "Hardness": 180.0, "Solids": 350.0, "Chloramines": 3.5,
            "Sulfate": 220.0, "Conductivity": 420.0, "Organic_carbon": 4.0,
            "Trihalomethanes": 65.0, "Turbidity": 3.5
        }
    }}


class DiseaseInfo(BaseModel):
    name: str
    pathogen: str
    severity: str
    symptoms: str
    param: str


class ParameterStatus(BaseModel):
    value: float
    status: str
    who_min: Optional[float]
    who_max: Optional[float]
    unit: str
    label: str


class PredictionResponse(BaseModel):
    potability: str
    potability_code: int
    risk_score: int
    risk_level: str
    safe_probability: float
    diseases: List[DiseaseInfo]
    recommendations: List[str]
    parameter_analysis: Dict[str, ParameterStatus]
    model_info: Dict[str, str]
