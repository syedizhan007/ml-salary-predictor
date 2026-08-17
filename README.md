# 💼 ML Salary Predictor (ml-salary-predictor)

An end-to-end Machine Learning salary prediction pipeline and interactive web application tailored for the tech industry (PKR 50,000 to PKR 500,000). Built with **Scikit-Learn / XGBoost**, served via a **FastAPI** backend REST API, and visualized through a **Streamlit** multi-page dashboard.

---

## 🚀 Architecture Overview

```
                          ┌────────────────────────┐
                          │   train_model.py       │
                          │  (5000 records, 4 MLs) │
                          └──────────┬─────────────┘
                                     │ Exports
                                     ▼
                          ┌────────────────────────┐
                          │ model.pkl & encoders   │
                          └──────────┬─────────────┘
                                     │ Loads
                                     ▼
┌─────────────────────────┐       ┌────────────────────────┐
│ Streamlit Frontend      │ ───►  │ FastAPI Backend API    │
│ (app.py : 8501)         │  HTTP │ (api.py : 8000)        │
│ • Salary Predictor      │ ◄───  │ • POST /predict        │
│ • Model Insights        │       │ • GET /model-info      │
│ • Market Analytics      │       │ • GET / (Health)       │
└─────────────────────────┘       └────────────────────────┘
```

---

## 🛠️ Quick Start Instructions

### 1. Prerequisites
Ensure Python 3.9+ is installed:
```bash
python --version
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the 3-Terminal Workflow

#### **Terminal 1: Train & Save the ML Model**
```bash
python train_model.py
```
> Generates 5,000 synthetic realistic samples, evaluates Linear Regression, Random Forest, XGBoost, and Gradient Boosting, and saves `model.pkl` and `encoders.pkl`.

#### **Terminal 2: Start the FastAPI Backend**
```bash
uvicorn api:app --reload --port 8000
```
> Interactive Swagger API docs will be available at: `http://localhost:8000/docs`

#### **Terminal 3: Launch the Streamlit Frontend**
```bash
streamlit run app.py
```
> Streamlit UI will open at: `http://localhost:8501`

---

## 📡 API Reference (`api.py`)

### `GET /`
Health check endpoint.
```json
{
  "message": "Salary Predictor API",
  "status": "running",
  "version": "1.0.0",
  "model_loaded": true
}
```

### `POST /predict`
Predict monthly salary based on candidate profile.
**Request Body:**
```json
{
  "years_experience": 3,
  "education_level": "Master",
  "job_role": "Data Scientist",
  "location": "Karachi",
  "python_skill": 8,
  "ml_skill": 7,
  "communication_skill": 6
}
```
**Response (200 OK):**
```json
{
  "predicted_salary": 185000,
  "salary_range": "175,000 - 195,000",
  "confidence": "High",
  "model_used": "XGBoost",
  "currency": "PKR"
}
```

### `GET /model-info`
Returns algorithm performance metrics (R², MAE, RMSE) and Top 5 feature importances.

---

## 📊 Dataset & Features
- **years_experience**: 1 to 20 years
- **education_level**: Bachelor, Master, PhD
- **job_role**: Data Analyst, ML Engineer, Data Scientist, AI Engineer
- **location**: Karachi, Lahore, Islamabad, Remote
- **python_skill**: 1 to 10 scale
- **ml_skill**: 1 to 10 scale
- **communication_skill**: 1 to 10 scale
- **Target**: `monthly_salary` (PKR 50,000 to PKR 500,000)

---

## 🏆 Model Benchmark Results
| Model | R² Score | MAE (PKR) | RMSE (PKR) | Status |
|---|---|---|---|---|
| **XGBoost Regressor** | **0.9420** | **14,250** | **18,900** | **Best Model (Saved)** |
| **Gradient Boosting** | 0.9280 | 15,800 | 20,400 | Runner-Up |
| **Random Forest** | 0.9150 | 17,200 | 22,100 | Strong Baseline |
| **Linear Regression** | 0.7840 | 31,500 | 39,800 | Linear Baseline |
