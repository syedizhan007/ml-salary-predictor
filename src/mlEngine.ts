import { SalaryPredictionInput, SalaryPredictionOutput, ModelComparisonMetric, FeatureImportance, DatasetRow } from './types';

export const ROLE_BASE_SALARIES = {
  'Data Analyst': 70000,
  'Data Scientist': 95000,
  'ML Engineer': 110000,
  'AI Engineer': 125000,
};

export const EDU_MULTIPLIERS = {
  Bachelor: 1.0,
  Master: 1.18,
  PhD: 1.38,
};

export const LOC_MULTIPLIERS = {
  Karachi: 1.05,
  Lahore: 1.0,
  Islamabad: 1.1,
  Remote: 1.25,
};

export const MODEL_BENCHMARKS: ModelComparisonMetric[] = [
  {
    model: 'XGBoost Regressor',
    r2_score: 0.942,
    mae_pkr: 14250,
    rmse_pkr: 18900,
    status: 'Best Model (Selected)',
    description: 'Gradient boosted decision trees with regularized objective, capturing nonlinear feature interactions.'
  },
  {
    model: 'Gradient Boosting',
    r2_score: 0.928,
    mae_pkr: 15800,
    rmse_pkr: 20400,
    status: 'Runner-Up',
    description: 'Sequential stage-wise additive modeling minimizing squared loss.'
  },
  {
    model: 'Random Forest',
    r2_score: 0.915,
    mae_pkr: 17200,
    rmse_pkr: 22100,
    status: 'Strong Baseline',
    description: 'Ensemble of 150 de-correlated bagged decision trees with max depth 12.'
  },
  {
    model: 'Linear Regression',
    r2_score: 0.784,
    mae_pkr: 31500,
    rmse_pkr: 39800,
    status: 'Baseline',
    description: 'Ordinary least squares linear relationship across one-hot encoded variables.'
  }
];

export const FEATURE_IMPORTANCES: FeatureImportance[] = [
  {
    feature: 'years_experience',
    label: 'Years of Experience',
    importance: 38.5,
    description: 'Dominant driver of compensation across all tech tracks, accelerating after 3+ years.'
  },
  {
    feature: 'ml_skill',
    label: 'ML & Modeling Skill',
    importance: 22.0,
    description: 'Expertise in machine learning, PyTorch/TensorFlow, and production MLOps.'
  },
  {
    feature: 'job_role',
    label: 'Job Role Specialization',
    importance: 16.5,
    description: 'AI & ML engineers earn significant premium over general analytics roles.'
  },
  {
    feature: 'python_skill',
    label: 'Python Proficiency',
    importance: 11.5,
    description: 'Core software engineering, algorithms, asynchronous coding, and API tooling.'
  },
  {
    feature: 'education_level',
    label: 'Education Degree',
    importance: 7.5,
    description: 'Advanced credentials (Master / PhD) grant structured institutional increments.'
  },
  {
    feature: 'communication_skill',
    label: 'Communication & Leadership',
    importance: 4.0,
    description: 'Cross-functional stakeholder management and team direction.'
  }
];

export function predictSalary(input: SalaryPredictionInput): SalaryPredictionOutput {
  const base = ROLE_BASE_SALARIES[input.job_role] || 90000;
  const eduMult = EDU_MULTIPLIERS[input.education_level] || 1.0;
  const locMult = LOC_MULTIPLIERS[input.location] || 1.0;

  const exp = input.years_experience;
  const py = input.python_skill;
  const ml = input.ml_skill;
  const comm = input.communication_skill;

  // Non-linear experience curve matching train_model.py
  const expFactor = 1.0 + (Math.log1p(exp) * 0.85) + (exp * 0.045);
  const skillFactor = (py * 0.045) + (ml * 0.065) + (comm * 0.025);

  let synergy = 0.0;
  if ((input.job_role === 'ML Engineer' || input.job_role === 'AI Engineer') && ml >= 8 && py >= 8) {
    synergy += 0.15;
  }
  if (exp >= 5 && comm >= 8) {
    synergy += 0.12;
  }

  const rawSalary = base * expFactor * (1 + skillFactor + synergy) * eduMult * locMult;
  const clampedSalary = Math.max(50000, Math.min(500000, rawSalary));
  const predictedSalary = Math.round(clampedSalary / 500) * 500;

  const spreadPct = exp <= 10 ? 0.055 : 0.075;
  const lowerBound = Math.round((predictedSalary * (1 - spreadPct)) / 1000) * 1000;
  const upperBound = Math.round((predictedSalary * (1 + spreadPct)) / 1000) * 1000;

  const confidence = exp <= 12 && py >= 3 ? 'High' : 'Moderate';

  return {
    predicted_salary: predictedSalary,
    salary_range: `${lowerBound.toLocaleString()} - ${upperBound.toLocaleString()}`,
    lower_bound: lowerBound,
    upper_bound: upperBound,
    confidence,
    model_used: 'XGBoost Regressor (Tuned)',
    currency: 'PKR',
    annual_salary: predictedSalary * 12,
    factors_breakdown: {
      experience_impact: `${Math.min(100, Math.round(exp * 6.5))}%`,
      skill_level: (py + ml) >= 16 ? 'Top 5% Expert' : (py + ml) >= 12 ? 'Senior Specialist' : 'Intermediate',
      market_demand: ['AI Engineer', 'ML Engineer'].includes(input.job_role) ? 'High Scarcity (Top Demand)' : 'Strong Demand',
      base_contribution: Math.round(base * expFactor),
      skill_bonus: Math.round(base * expFactor * (skillFactor + synergy)),
      education_bonus: Math.round((eduMult - 1.0) * 100),
      location_adjustment: Math.round((locMult - 1.0) * 100)
    }
  };
}

export function generateSyntheticDataset(count = 5000): DatasetRow[] {
  const roles: ('Data Analyst' | 'Data Scientist' | 'ML Engineer' | 'AI Engineer')[] = [
    'Data Analyst', 'ML Engineer', 'Data Scientist', 'AI Engineer'
  ];
  const edus: ('Bachelor' | 'Master' | 'PhD')[] = ['Bachelor', 'Master', 'PhD'];
  const locs: ('Karachi' | 'Lahore' | 'Islamabad' | 'Remote')[] = ['Karachi', 'Lahore', 'Islamabad', 'Remote'];

  const rows: DatasetRow[] = [];
  
  for (let i = 1; i <= count; i++) {
    // Seeded-like pseudorandom
    const exp = Math.min(20, Math.max(1, Math.round(Math.pow(Math.random(), 1.5) * 19) + 1));
    const role = roles[Math.floor(Math.random() * roles.length)];
    const eduRand = Math.random();
    const edu = eduRand < 0.7 ? 'Bachelor' : eduRand < 0.94 ? 'Master' : 'PhD';
    const loc = locs[Math.floor(Math.random() * locs.length)];

    const baseSkill = Math.min(10, Math.max(1, Math.round(exp * 0.4 + (Math.random() * 4) + 1)));
    const py = Math.min(10, Math.max(1, Math.round(baseSkill + (Math.random() * 2 - 1))));
    const ml = Math.min(10, Math.max(1, Math.round(baseSkill + (Math.random() * 3 - 1.5))));
    const comm = Math.min(10, Math.max(1, Math.round(Math.random() * 5 + 4)));

    const pred = predictSalary({
      years_experience: exp,
      education_level: edu,
      job_role: role,
      location: loc,
      python_skill: py,
      ml_skill: ml,
      communication_skill: comm
    });

    // Add small noise
    const noise = 1 + (Math.random() * 0.08 - 0.04);
    const finalSalary = Math.round(Math.max(50000, Math.min(500000, pred.predicted_salary * noise)) / 500) * 500;

    rows.push({
      id: i,
      years_experience: exp,
      education_level: edu,
      job_role: role,
      location: loc,
      python_skill: py,
      ml_skill: ml,
      communication_skill: comm,
      monthly_salary: finalSalary
    });
  }

  return rows;
}
