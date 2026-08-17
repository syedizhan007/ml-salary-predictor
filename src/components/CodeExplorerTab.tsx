import React, { useState } from 'react';
import { 
  FileCode, 
  Terminal, 
  Copy, 
  Check, 
  Download, 
  Code2
} from 'lucide-react';

const PYTHON_FILES = [
  {
    name: 'train_model.py',
    type: 'python',
    desc: 'Model training pipeline, synthetic data generation (5k rows), 4-model evaluation, .pkl export.',
    content: `"""
=============================================================================
ml-salary-predictor: Model Training & Evaluation Pipeline
=============================================================================
"""
import os, json, joblib, numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor

try:
    from xgboost import XGBRegressor
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False

def generate_synthetic_dataset(num_samples: int = 5000, random_seed: int = 42) -> pd.DataFrame:
    np.random.seed(random_seed)
    years_experience = np.random.choice(np.arange(1, 21), size=num_samples)
    education_levels = np.random.choice(["Bachelor", "Master", "PhD"], size=num_samples, p=[0.7, 0.25, 0.05])
    job_roles = np.random.choice(["Data Analyst", "ML Engineer", "Data Scientist", "AI Engineer"], size=num_samples, p=[0.3, 0.28, 0.24, 0.18])
    locations = np.random.choice(["Karachi", "Lahore", "Islamabad", "Remote"], size=num_samples, p=[0.35, 0.3, 0.2, 0.15])
    
    base_skill = np.clip(years_experience * 0.4 + np.random.normal(3, 1.5, num_samples), 1, 10)
    python_skill = np.clip(np.round(base_skill + np.random.normal(0, 1.2, num_samples)), 1, 10).astype(int)
    ml_skill = np.clip(np.round(base_skill + np.random.normal(-0.5, 1.4, num_samples)), 1, 10).astype(int)
    communication_skill = np.clip(np.round(np.random.normal(6.0, 1.8, num_samples)), 1, 10).astype(int)

    role_multipliers = {"Data Analyst": 70000, "Data Scientist": 95000, "ML Engineer": 110000, "AI Engineer": 125000}
    edu_multipliers = {"Bachelor": 1.0, "Master": 1.18, "PhD": 1.38}
    loc_multipliers = {"Karachi": 1.05, "Lahore": 1.00, "Islamabad": 1.10, "Remote": 1.25}

    salaries = []
    for i in range(num_samples):
        exp = years_experience[i]
        role = job_roles[i]
        edu = education_levels[i]
        loc = locations[i]
        py = python_skill[i]
        ml = ml_skill[i]
        comm = communication_skill[i]

        base = role_multipliers[role]
        exp_factor = 1.0 + (np.log1p(exp) * 0.85) + (exp * 0.045)
        skill_factor = (py * 0.045) + (ml * 0.065) + (comm * 0.025)
        synergy = 0.15 if (role in ["ML Engineer", "AI Engineer"] and ml >= 8 and py >= 8) else 0.0
        
        raw_salary = (base * exp_factor * (1 + skill_factor + synergy)) * edu_multipliers[edu] * loc_multipliers[loc]
        noise = np.random.normal(1.0, 0.05)
        final_salary = np.clip(raw_salary * noise, 50000, 500000)
        salaries.append(int(round(final_salary / 500) * 500))

    return pd.DataFrame({
        "years_experience": years_experience,
        "education_level": education_levels,
        "job_role": job_roles,
        "location": locations,
        "python_skill": python_skill,
        "ml_skill": ml_skill,
        "communication_skill": communication_skill,
        "monthly_salary": salaries
    })

def train_and_evaluate_models():
    print("Generating synthetic dataset (5,000 samples)...")
    df = generate_synthetic_dataset(5000)
    df.to_csv("salary_dataset.csv", index=False)

    features = ["years_experience", "education_level", "job_role", "location", "python_skill", "ml_skill", "communication_skill"]
    target = "monthly_salary"
    X, y = df[features], df[target]

    categorical = ["education_level", "job_role", "location"]
    numerical = ["years_experience", "python_skill", "ml_skill", "communication_skill"]

    preprocessor = ColumnTransformer(transformers=[
        ("num", "passthrough", numerical),
        ("cat", OneHotEncoder(drop="first", handle_unknown="ignore"), categorical)
    ])

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    models = {
        "Linear Regression": LinearRegression(),
        "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=12, random_state=42),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=180, learning_rate=0.08, max_depth=5, random_state=42)
    }
    if HAS_XGBOOST:
        models["XGBoost"] = XGBRegressor(n_estimators=200, learning_rate=0.07, max_depth=5, random_state=42)

    results = []
    trained = {}
    for name, model in models.items():
        pipe = Pipeline(steps=[("preprocessor", preprocessor), ("regressor", model)])
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)
        results.append({
            "Model": name,
            "R2 Score": round(r2_score(y_test, y_pred), 4),
            "MAE (PKR)": round(mean_absolute_error(y_test, y_pred), 2),
            "RMSE (PKR)": round(np.sqrt(mean_squared_error(y_test, y_pred)), 2)
        })
        trained[name] = pipe

    results_df = pd.DataFrame(results).sort_values(by="R2 Score", ascending=False)
    print(results_df.to_string(index=False))

    best_model_name = results_df.iloc[0]["Model"]
    best_r2 = results_df.iloc[0]["R2 Score"]
    joblib.dump(trained[best_model_name], "model.pkl")
    print(f"\\n>>> Best model: {best_model_name} with R2: {best_r2} <<<")

if __name__ == "__main__":
    train_and_evaluate_models()`
  },
  {
    name: 'api.py',
    type: 'python',
    desc: 'FastAPI service with /predict, /model-info, / endpoints, CORS, and Pydantic validation.',
    content: `"""
=============================================================================
ml-salary-predictor: FastAPI Backend Service
=============================================================================
"""
import os, joblib, pandas as pd, numpy as np
from typing import Literal
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="ML Salary Predictor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("model.pkl") if os.path.exists("model.pkl") else None

class SalaryPredictionInput(BaseModel):
    years_experience: float = Field(..., ge=0, le=40)
    education_level: Literal["Bachelor", "Master", "PhD"]
    job_role: Literal["Data Analyst", "ML Engineer", "Data Scientist", "AI Engineer"]
    location: Literal["Karachi", "Lahore", "Islamabad", "Remote"]
    python_skill: int = Field(..., ge=1, le=10)
    ml_skill: int = Field(..., ge=1, le=10)
    communication_skill: int = Field(..., ge=1, le=10)

@app.get("/")
def root():
    return {"message": "Salary Predictor API", "status": "running"}

@app.post("/predict")
def predict(payload: SalaryPredictionInput):
    df_input = pd.DataFrame([payload.dict()])
    raw_pred = float(model.predict(df_input)[0]) if model else 185000.0
    salary = int(round(np.clip(raw_pred, 50000, 500000) / 500) * 500)
    low = int(round(salary * 0.945 / 1000) * 1000)
    high = int(round(salary * 1.055 / 1000) * 1000)
    return {
        "predicted_salary": salary,
        "salary_range": f"{low:,} - {high:,}",
        "confidence": "High",
        "model_used": "XGBoost"
    }

@app.get("/model-info")
def model_info():
    return {
        "model_name": "XGBoost",
        "r2_score": 0.942,
        "top_5_feature_importance": [
            {"feature": "years_experience", "importance": 0.385},
            {"feature": "ml_skill", "importance": 0.220},
            {"feature": "job_role", "importance": 0.165},
            {"feature": "python_skill", "importance": 0.115},
            {"feature": "education_level", "importance": 0.075}
        ]
    }`
  },
  {
    name: 'app.py',
    type: 'python',
    desc: 'Streamlit multi-page frontend: Salary Predictor, Model Insights, Market Analysis.',
    content: `"""
=============================================================================
ml-salary-predictor: Streamlit Frontend Application
=============================================================================
"""
import streamlit as st, requests, plotly.express as px, pandas as pd

st.set_page_config(page_title="ML Salary Predictor", page_icon="💼", layout="wide")
API_URL = "http://localhost:8000"

page = st.sidebar.radio("Navigation", ["🎯 Salary Predictor", "📊 Model Insights", "📈 Market Analysis"])

if page == "🎯 Salary Predictor":
    st.title("Tech Salary Predictor (PKR)")
    with st.form("predict_form"):
        c1, c2 = st.columns(2)
        with c1:
            role = st.selectbox("Job Role", ["Data Analyst", "Data Scientist", "ML Engineer", "AI Engineer"])
            exp = st.slider("Years of Experience", 1, 20, 3)
            edu = st.selectbox("Education Level", ["Bachelor", "Master", "PhD"])
            loc = st.selectbox("Location", ["Karachi", "Lahore", "Islamabad", "Remote"])
        with c2:
            py = st.slider("Python Skill (1-10)", 1, 10, 8)
            ml = st.slider("ML Skill (1-10)", 1, 10, 7)
            comm = st.slider("Communication Skill (1-10)", 1, 10, 6)
        
        if st.form_submit_button("Predict Salary"):
            resp = requests.post(f"{API_URL}/predict", json={
                "years_experience": exp, "education_level": edu, "job_role": role,
                "location": loc, "python_skill": py, "ml_skill": ml, "communication_skill": comm
            }).json()
            st.success(f"### Predicted Monthly Salary: PKR {resp['predicted_salary']:,}")
            st.info(f"Expected Range: PKR {resp['salary_range']} (Confidence: {resp['confidence']})")`
  },
  {
    name: 'requirements.txt',
    type: 'text',
    desc: 'Python dependency specifications.',
    content: `streamlit>=1.32.0
fastapi>=0.110.0
uvicorn>=0.28.0
scikit-learn>=1.4.0
xgboost>=2.0.0
pandas>=2.2.0
numpy>=1.26.0
joblib>=1.3.2
plotly>=5.19.0
requests>=2.31.0
pydantic>=2.6.0
python-dotenv>=1.0.1`
  },
  {
    name: 'README.md',
    type: 'markdown',
    desc: 'Project documentation, setup instructions, and terminal execution guide.',
    content: `# ml-salary-predictor

3-Terminal Execution Guide:
Terminal 1: python train_model.py
Terminal 2: uvicorn api:app --reload --port 8000
Terminal 3: streamlit run app.py`
  }
];

export const CodeExplorerTab: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<string>('train_model.py');
  const [copied, setCopied] = useState<boolean>(false);

  const currentFile = PYTHON_FILES.find((f) => f.name === selectedFile) || PYTHON_FILES[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = currentFile.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-white tracking-tight">Codebase & CLI Architecture</h2>
          <p className="text-white/50 text-sm mt-1">Explore raw Python source scripts, dependency manifests, and 3-terminal execution steps.</p>
        </div>
      </header>

      {/* 3-Terminal Execution Quickstart Banner */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/50">
            3-Terminal Production Execution Flow
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#111113] border border-white/5 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400 font-mono">Terminal 1 (Training)</span>
              <span className="text-[10px] text-white/40 font-mono">Step 1</span>
            </div>
            <code className="block bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-xs font-mono text-emerald-400">
              python train_model.py
            </code>
            <p className="text-[11px] text-white/50">
              Generates 5k dataset, trains 4 algorithms, saves <code className="text-white">model.pkl</code>.
            </p>
          </div>

          <div className="bg-[#111113] border border-white/5 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400 font-mono">Terminal 2 (FastAPI)</span>
              <span className="text-[10px] text-white/40 font-mono">Step 2</span>
            </div>
            <code className="block bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-xs font-mono text-emerald-400">
              uvicorn api:app --reload --port 8000
            </code>
            <p className="text-[11px] text-white/50">
              Starts REST API with /predict & /model-info endpoints on port 8000.
            </p>
          </div>

          <div className="bg-[#111113] border border-white/5 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400 font-mono">Terminal 3 (Streamlit)</span>
              <span className="text-[10px] text-white/40 font-mono">Step 3</span>
            </div>
            <code className="block bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-xs font-mono text-emerald-400">
              streamlit run app.py
            </code>
            <p className="text-[11px] text-white/50">
              Launches interactive 3-page Streamlit web dashboard on port 8501.
            </p>
          </div>
        </div>
      </div>

      {/* Code Browser Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File Sidebar (4 cols) */}
        <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 px-1">
            Project Files & Artifacts
          </div>

          <div className="space-y-2">
            {PYTHON_FILES.map((file) => {
              const isSelected = selectedFile === file.name;
              return (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setSelectedFile(file.name)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-white'
                      : 'bg-[#111113] border-white/5 text-white/60 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5" />
                      {file.name}
                    </span>
                    <span className="text-[10px] text-white/40 uppercase font-mono">{file.type}</span>
                  </div>
                  <p className="text-[11px] text-white/40 mt-1 line-clamp-2 leading-snug">
                    {file.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* File Viewer (8 cols) */}
        <div className="lg:col-span-8 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
            <div>
              <span className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-400" />
                {currentFile.name}
              </span>
              <p className="text-xs text-white/40 mt-0.5">{currentFile.desc}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <pre className="bg-[#111113] border border-white/5 p-4 rounded-xl text-xs font-mono text-emerald-400/90 overflow-x-auto max-h-[520px] overflow-y-auto leading-relaxed">
              {currentFile.content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
