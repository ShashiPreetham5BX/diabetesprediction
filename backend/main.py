from unittest import result

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pathlib import Path
import pandas as pd
import joblib
from database import supabase
from uuid import UUID
import os
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        os.getenv("FRONTEND_URL", "http://localhost:5173")
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)
BASE_DIR = Path(__file__).resolve().parent

model = joblib.load(BASE_DIR / "model.pkl")
scaler = joblib.load(BASE_DIR / "scaler.pkl")

class Patient(BaseModel):
    session_id: UUID
    age: float = Field(ge=0, le=120)
    bmi: float = Field(gt=0)
    hypertension: int = Field(ge=0, le=1)
    hba1c: float = Field(gt=0)
    glucose: float = Field(gt=0)

@app.get("/")
def home():
    return {"message": "Diabetes Prediction API"}


@app.post("/predict")
def predict(patient: Patient):

    data = pd.DataFrame([[
        patient.age,
        patient.bmi,
        patient.hypertension,
        patient.hba1c,
        patient.glucose
    ]], columns=[
        "age",
        "bmi",
        "hypertension",
        "HbA1c_level",
        "blood_glucose_level"
    ])

    scaled_data = scaler.transform(data)
    prediction = model.predict(scaled_data)[0]

    if patient.hba1c >= 6.5:
        result = "Diabetic range"

    elif patient.hba1c >= 5.7:
        result = "Pre-diabetic range"

    else:
        result = "Non-diabetic range"

    record = {
    "session_id": str(patient.session_id),
    "age": patient.age,
    "bmi": patient.bmi,
    "hypertension": patient.hypertension,
    "hba1c": patient.hba1c,
    "glucose": patient.glucose,
    "prediction": result
}

    supabase.table("predictions").insert(record).execute()

    return {"prediction": result}
@app.get("/history")
def history(session_id: UUID):

    response = (
        supabase.table("predictions")
        .select("*")
        .eq("session_id", str(session_id))
        .order("created_at", desc=True)
        .execute()
    )

    return response.data