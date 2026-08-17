"""
=============================================================================
ml-salary-predictor: Model Training & Evaluation Pipeline
=============================================================================
This script generates a synthetic dataset of 5,000 realistic tech professionals,
trains 4 machine learning models (Linear Regression, Random Forest, XGBoost,
Gradient Boosting), compares their performance (R2, MAE, RMSE), and exports
the best performing model (XGBoost / Gradient Boosting) and encoders as .pkl files.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor

# Optional xgboost import with fallback to GradientBoosting if xgboost not installed
try:
    from xgboost import XGBRegressor
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False
    print("Warning: xgboost not found in environment. Using GradientBoosting / RandomForest as substitutes.")

# -----------------------------------------------------------------------------
# 1. SYNTHETIC DATASET GENERATION (5,000 ROWS)
# -----------------------------------------------------------------------------
def generate_synthetic_dataset(num_samples: int = 5000, random_seed: int = 42) -> pd.DataFrame:
    """
    Generates a realistic synthetic salary dataset for Pakistani tech market (in PKR).
    Incorporates non-linear returns on experience, skill synergies, education bonuses,
    and regional cost-of-living adjustments.
    """
    np.random.seed(random_seed)

    # 1. Features distributions
    years_experience = np.random.choice(
        np.arange(1, 21), 
        size=num_samples, 
        p=[0.14, 0.13, 0.12, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 
           0.03, 0.02, 0.02, 0.015, 0.01, 0.01, 0.005, 0.004, 0.003, 0.003]
    )

    education_levels = np.random.choice(
        ["Bachelor", "Master", "PhD"],
        size=num_samples,
        p=[0.70, 0.25, 0.05]
    )

    job_roles = np.random.choice(
        ["Data Analyst", "ML Engineer", "Data Scientist", "AI Engineer"],
        size=num_samples,
        p=[0.30, 0.28, 0.24, 0.18]
    )

    locations = np.random.choice(
        ["Karachi", "Lahore", "Islamabad", "Remote"],
        size=num_samples,
        p=[0.35, 0.30, 0.20, 0.15]
    )

    # Skills (1 - 10) correlated with experience
    base_skill = np.clip(years_experience * 0.4 + np.random.normal(3, 1.5, num_samples), 1, 10)
    python_skill = np.clip(np.round(base_skill + np.random.normal(0, 1.2, num_samples)), 1, 10).astype(int)
    ml_skill = np.clip(np.round(base_skill + np.random.normal(-0.5, 1.4, num_samples)), 1, 10).astype(int)
    communication_skill = np.clip(np.round(np.random.normal(6.0, 1.8, num_samples)), 1, 10).astype(int)

    # 2. Base salary calculation with realistic market dynamics (PKR)
    # Role base baselines
    role_multipliers = {
        "Data Analyst": 70000,
        "Data Scientist": 95000,
        "ML Engineer": 110000,
        "AI Engineer": 125000,
    }

    # Education multipliers
    edu_multipliers = {
        "Bachelor": 1.0,
        "Master": 1.18,
        "PhD": 1.38,
    }

    # Location multipliers
    loc_multipliers = {
        "Karachi": 1.05,
        "Lahore": 1.00,
        "Islamabad": 1.10,
        "Remote": 1.25,
    }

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
        
        # Exponential/log curve for experience: rapid initial growth, steady later
        exp_factor = 1.0 + (np.log1p(exp) * 0.85) + (exp * 0.045)
        
        # Skill weighting
        skill_factor = (py * 0.045) + (ml * 0.065) + (comm * 0.025)
        
        # Synergies
        synergy = 0.0
        if role in ["ML Engineer", "AI Engineer"] and ml >= 8 and py >= 8:
            synergy += 0.15
        if exp >= 5 and comm >= 8: # Lead / managerial premium
            synergy += 0.12

        raw_salary = (base * exp_factor * (1 + skill_factor + synergy))
        raw_salary *= edu_multipliers[edu]
        raw_salary *= loc_multipliers[loc]
        
        # Realistic noise (+- 5-8%)
        noise = np.random.normal(1.0, 0.05)
        final_salary = raw_salary * noise

        # Clamp between 50,000 and 500,000 PKR, rounded to nearest 500
        final_salary = np.clip(final_salary, 50000, 500000)
        final_salary = round(final_salary / 500) * 500
        salaries.append(int(final_salary))

    df = pd.DataFrame({
        "years_experience": years_experience,
        "education_level": education_levels,
        "job_role": job_roles,
        "location": locations,
        "python_skill": python_skill,
        "ml_skill": ml_skill,
        "communication_skill": communication_skill,
        "monthly_salary": salaries
    })

    return df


# -----------------------------------------------------------------------------
# 2. MODEL TRAINING & BENCHMARKING
# -----------------------------------------------------------------------------
def train_and_evaluate_models():
    print("=" * 70)
    print("  EMPLOYEE SALARY PREDICTOR — MODEL TRAINING & BENCHMARKING")
    print("=" * 70)

    print("\n[1/5] Generating synthetic dataset (5,000 samples)...")
    df = generate_synthetic_dataset(5000)
    df.to_csv("salary_dataset.csv", index=False)
    print("  -> Saved dataset to 'salary_dataset.csv'")

    features = [
        "years_experience", 
        "education_level", 
        "job_role", 
        "location", 
        "python_skill", 
        "ml_skill", 
        "communication_skill"
    ]
    target = "monthly_salary"

    X = df[features]
    y = df[target]

    categorical_features = ["education_level", "job_role", "location"]
    numerical_features = ["years_experience", "python_skill", "ml_skill", "communication_skill"]

    # Preprocessing
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", "passthrough", numerical_features),
            ("cat", OneHotEncoder(drop="first", handle_unknown="ignore"), categorical_features)
        ]
    )

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print(f"\n[2/5] Splitting data: Train={len(X_train)} samples, Test={len(X_test)} samples")

    # Define candidate models
    models = {
        "Linear Regression": LinearRegression(),
        "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=12, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=180, learning_rate=0.08, max_depth=5, random_state=42)
    }

    if HAS_XGBOOST:
        models["XGBoost"] = XGBRegressor(
            n_estimators=200, 
            learning_rate=0.07, 
            max_depth=5, 
            subsample=0.85, 
            colsample_bytree=0.85, 
            random_state=42
        )

    results = []
    trained_pipelines = {}

    print("\n[3/5] Training candidate models...")
    for name, model in models.items():
        pipeline = Pipeline(steps=[
            ("preprocessor", preprocessor),
            ("regressor", model)
        ])
        
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)

        r2 = r2_score(y_test, y_pred)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))

        results.append({
            "Model": name,
            "R2 Score": round(r2, 4),
            "MAE (PKR)": round(mae, 2),
            "RMSE (PKR)": round(rmse, 2)
        })
        trained_pipelines[name] = pipeline

    # Display comparison table
    results_df = pd.DataFrame(results).sort_values(by="R2 Score", ascending=False)
    print("\n" + "=" * 70)
    print("                 MODEL PERFORMANCE COMPARISON TABLE")
    print("=" * 70)
    print(results_df.to_string(index=False))
    print("=" * 70)

    # Select best model
    best_row = results_df.iloc[0]
    best_model_name = best_row["Model"]
    best_r2 = best_row["R2 Score"]
    best_pipeline = trained_pipelines[best_model_name]

    print(f"\n>>> Best model: {best_model_name} with R2: {best_r2} <<<")

    # 4. Save Model & Metadata
    print("\n[4/5] Saving model artifacts...")
    os.makedirs("models", exist_ok=True)
    
    # Save best model to model.pkl
    joblib.dump(best_pipeline, "model.pkl")
    joblib.dump(best_pipeline, "models/best_model.pkl")
    print("  -> Saved 'model.pkl' (Full Pipeline)")

    # Save feature encoder and metadata
    encoders = {
        "categorical_features": categorical_features,
        "numerical_features": numerical_features,
        "all_features": features,
        "target": target,
        "education_levels": ["Bachelor", "Master", "PhD"],
        "job_roles": ["Data Analyst", "ML Engineer", "Data Scientist", "AI Engineer"],
        "locations": ["Karachi", "Lahore", "Islamabad", "Remote"],
        "comparison_metrics": results,
        "best_model_name": best_model_name,
        "best_r2": best_r2
    }
    joblib.dump(encoders, "encoders.pkl")
    with open("model_metadata.json", "w") as f:
        json.dump(encoders, f, indent=2)
    print("  -> Saved 'encoders.pkl' & 'model_metadata.json'")

    print("\n[5/5] Pipeline completed successfully!")
    return results_df, best_model_name

if __name__ == "__main__":
    train_and_evaluate_models()
