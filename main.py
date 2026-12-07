
import joblib
import pandas as pd

from pathlib import Path
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field


# --------------------------------------------------
# Paths and ML Model
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "Mental_Health_Model.pkl"
INDEX_PATH = BASE_DIR / "index.html"

model = joblib.load(MODEL_PATH)

top_countries = [
    "Other", "India", "USA", "Canada", "Australia",
    "UK", "Germany", "Mexico", "Turkey", "France"
]


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="Student Mental Health Prediction",
    description="Predict student mental health score using Machine Learning",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Request Model
# --------------------------------------------------

class StudentData(BaseModel):
    age: int = Field(..., ge=10, le=100)

    gender: Literal["Male", "Female"]

    country: str

    academic_level: Literal[
        "Undergraduate", "Graduate", "High School"
    ]

    most_used_platform: Literal[
        "Facebook", "LinkedIn", "Instagram", "Snapchat",
        "Twitter", "YouTube", "TikTok", "LINE",
        "KakaoTalk", "VKontakte", "WhatsApp", "WeChat"
    ]

    purpose_of_use: Literal[
        "Networking", "Education", "Entertainment", "News"
    ]

    avg_daily_usage_hours: float = Field(..., ge=0, le=24)
    daily_unlocks: int = Field(..., ge=0)
    study_hours: float = Field(..., ge=0, le=24)
    physical_activity_hours: float = Field(..., ge=0, le=24)
    sleep_hours_per_night: float = Field(..., ge=0, le=24)

    stress_level: Literal[
        "Medium", "Low", "Very High", "High"
    ]


# --------------------------------------------------
# Response Model
# --------------------------------------------------

class PredictionResponse(BaseModel):
    predicted_mental_health_score: float


# --------------------------------------------------
# Home Route
# --------------------------------------------------

@app.get("/")
def home():
    if not INDEX_PATH.exists():
        return {"error": "index.html file not found"}

    return FileResponse(INDEX_PATH)


# --------------------------------------------------
# Prediction API
# --------------------------------------------------

@app.post("/predict", response_model=PredictionResponse)
def predict(data: StudentData):

    country_group = (
        data.country
        if data.country in top_countries
        else "Other"
    )

    input_row = pd.DataFrame([{
        "Age": data.age,
        "Gender": data.gender,
        "Country": data.country,
        "Academic_Level": data.academic_level,
        "Most_Used_Platform": data.most_used_platform,
        "Purpose_Of_Use": data.purpose_of_use,
        "Avg_Daily_Usage_Hours": data.avg_daily_usage_hours,
        "Daily_Unlocks": data.daily_unlocks,
        "Study_Hours": data.study_hours,
        "Physical_Activity_Hours": data.physical_activity_hours,
        "Sleep_Hours_Per_Night": data.sleep_hours_per_night,
        "Stress_Level": data.stress_level,
        "Grouped_country": country_group
    }])

    prediction = model.predict(input_row)[0]

    return PredictionResponse(
        predicted_mental_health_score=round(float(prediction), 2)
    )


# --------------------------------------------------
# Static Files (CSS and JavaScript)
# Keep this AFTER API routes
# --------------------------------------------------

app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR),
    name="static"
)
