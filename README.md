# Student Mental Health Score Prediction

A Machine Learning-based web application that predicts student mental health scores based on social media usage, sleep patterns, study habits, physical activity, and stress levels.

## Overview

This project aims to analyze various lifestyle and social media usage factors affecting students' mental well-being and predict a mental health score using Machine Learning algorithms.

## Features

- Student lifestyle and social media usage analysis
- Exploratory Data Analysis (EDA)
- Data preprocessing and feature engineering
- Mental health score prediction
- Interactive web interface
- FastAPI-based prediction API
- Real-time prediction results

## Tech Stack

- **Programming:** Python
- **Data Analysis:** Pandas, NumPy
- **Visualization:** Matplotlib, Seaborn
- **Machine Learning:** Scikit-learn
- **Algorithms:** Linear Regression, Random Forest Regressor
- **Backend:** FastAPI
- **Frontend:** HTML, CSS, JavaScript
- **Model Serialization:** Joblib

## Machine Learning Models

1. Linear Regression
2. Random Forest Regressor

The models were evaluated using:
- R² Score
- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)

### Model Performance

| Model | Test R² Score |
|---|---:|
| Linear Regression | 73.98% |
| Random Forest Regressor | 87.76% |
| Tuned Random Forest | 86.50% |

**Best Test R² Score: 87.76%**

## Project Structure

```text
student-mental-health-prediction/
│
├── ML_Project.ipynb
├── Mental_Health_Model.pkl
├── Student Social Media And Mental Health Impact.csv
├── main.py
├── index.html
├── style.css
├── script.js
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/student-mental-health-prediction.git
```

### 2. Navigate to the project directory

```bash
cd student-mental-health-prediction
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the environment

Windows:

```bash
venv\Scripts\activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the FastAPI application

```bash
uvicorn main:app --reload
```

Open the API documentation:

```text
http://127.0.0.1:8000/docs
```

## Model Evaluation

Random Forest Regressor achieved an R² score of 0.8776 on the test dataset. This indicates that the model explains approximately 87.76% of the variance in the test target values.



