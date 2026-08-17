export type EducationLevel = 'Bachelor' | 'Master' | 'PhD';
export type JobRole = 'Data Analyst' | 'Data Scientist' | 'ML Engineer' | 'AI Engineer';
export type Location = 'Karachi' | 'Lahore' | 'Islamabad' | 'Remote';

export interface SalaryPredictionInput {
  years_experience: number;
  education_level: EducationLevel;
  job_role: JobRole;
  location: Location;
  python_skill: number;
  ml_skill: number;
  communication_skill: number;
}

export interface SalaryPredictionOutput {
  predicted_salary: number;
  salary_range: string;
  lower_bound: number;
  upper_bound: number;
  confidence: 'High' | 'Moderate';
  model_used: string;
  currency: string;
  annual_salary: number;
  factors_breakdown: {
    experience_impact: string;
    skill_level: string;
    market_demand: string;
    base_contribution: number;
    skill_bonus: number;
    education_bonus: number;
    location_adjustment: number;
  };
}

export interface ModelComparisonMetric {
  model: string;
  r2_score: number;
  mae_pkr: number;
  rmse_pkr: number;
  status: string;
  description: string;
}

export interface FeatureImportance {
  feature: string;
  label: string;
  importance: number;
  description: string;
}

export interface DatasetRow {
  id: number;
  years_experience: number;
  education_level: EducationLevel;
  job_role: JobRole;
  location: Location;
  python_skill: number;
  ml_skill: number;
  communication_skill: number;
  monthly_salary: number;
}
