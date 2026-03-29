from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np

app = FastAPI()

# ✅ CORS FIX
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ LOAD MODEL
model = joblib.load("model.pkl")

# ✅ INPUT STRUCTURE
class PatientData(BaseModel):
    age: float
    sex: float
    cp: float
    trestbps: float
    chol: float
    thalach: float
    exang: float


# ✅ PREDICTION API
@app.post("/predict")
def predict(data: PatientData):

    features = np.array([[ 
        data.age,
        data.sex,
        data.cp,
        data.trestbps,
        data.chol,
        data.thalach,
        data.exang
    ]])

    # 🔥 MODEL PROBABILITY
    prob = model.predict_proba(features)[0][1]

    # ==========================
    # 🧠 RULE-BASED OVERRIDE (IMPORTANT)
    # ==========================
    if data.chol < 180 and data.trestbps < 120 and data.age < 35:
        severity = "Healthy"
        level = 0

    else:
        # ==========================
        # 🎯 IMPROVED THRESHOLDS
        # ==========================
        if prob < 0.5:
            severity = "Healthy"
            level = 0
        elif prob < 0.65:
            severity = "Mild Risk"
            level = 1
        elif prob < 0.8:
            severity = "Moderate Risk"
            level = 2
        else:
            severity = "Severe Risk"
            level = 3

    # ==========================
    # 🫀 REGION MAPPING
    # ==========================
    if data.chol > 240:
        region = "Coronary Arteries"
    elif data.trestbps > 140:
        region = "Blood Vessels"
    elif data.exang == 1:
        region = "Left Ventricle"
    else:
        region = "General Heart"

    return {
        "severity": severity,
        "level": level,
        "probability": float(prob),
        "region": region
    }