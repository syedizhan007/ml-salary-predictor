import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  GraduationCap, 
  MapPin, 
  Clock, 
  Code2, 
  Cpu, 
  MessageSquare, 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  Zap,
  RotateCcw,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SalaryPredictionInput, SalaryPredictionOutput } from '../types';
import { predictSalary } from '../mlEngine';

const PRESETS: { name: string; icon: string; data: SalaryPredictionInput }[] = [
  {
    name: 'Mid Data Scientist',
    icon: '📊',
    data: {
      years_experience: 3,
      education_level: 'Master',
      job_role: 'Data Scientist',
      location: 'Karachi',
      python_skill: 8,
      ml_skill: 7,
      communication_skill: 6
    }
  },
  {
    name: 'Junior Data Analyst',
    icon: '📈',
    data: {
      years_experience: 1,
      education_level: 'Bachelor',
      job_role: 'Data Analyst',
      location: 'Lahore',
      python_skill: 5,
      ml_skill: 3,
      communication_skill: 6
    }
  },
  {
    name: 'Senior AI Engineer',
    icon: '🤖',
    data: {
      years_experience: 7,
      education_level: 'Master',
      job_role: 'AI Engineer',
      location: 'Islamabad',
      python_skill: 9,
      ml_skill: 9,
      communication_skill: 8
    }
  },
  {
    name: 'Remote Lead Architect',
    icon: '🌐',
    data: {
      years_experience: 12,
      education_level: 'PhD',
      job_role: 'ML Engineer',
      location: 'Remote',
      python_skill: 10,
      ml_skill: 10,
      communication_skill: 9
    }
  }
];

export const SalaryPredictorTab: React.FC = () => {
  const [formData, setFormData] = useState<SalaryPredictionInput>({
    years_experience: 3,
    education_level: 'Master',
    job_role: 'Data Scientist',
    location: 'Karachi',
    python_skill: 8,
    ml_skill: 7,
    communication_skill: 6
  });

  const [calculationCount, setCalculationCount] = useState<number>(1);
  const [isFlashing, setIsFlashing] = useState<boolean>(false);
  const [result, setResult] = useState<SalaryPredictionOutput>(() => predictSalary({
    years_experience: 3,
    education_level: 'Master',
    job_role: 'Data Scientist',
    location: 'Karachi',
    python_skill: 8,
    ml_skill: 7,
    communication_skill: 6
  }));

  // Direct calculation function
  const runPrediction = (customData?: SalaryPredictionInput) => {
    const dataToUse = customData || formData;
    const pred = predictSalary(dataToUse);
    setResult(pred);
    setCalculationCount((c) => c + 1);
    setIsFlashing(true);

    try {
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 35,
          spread: 55,
          origin: { y: 0.7 }
        });
      }
    } catch {
      // safe fallback
    }

    setTimeout(() => {
      setIsFlashing(false);
    }, 600);
  };

  const handlePresetSelect = (preset: SalaryPredictionInput) => {
    setFormData(preset);
    runPrediction(preset);
  };

  const handleReset = () => {
    const defaultData = PRESETS[0].data;
    setFormData(defaultData);
    runPrediction(defaultData);
  };

  const isHighSalary = (result?.predicted_salary ?? 0) >= 200000;

  return (
    <div className="space-y-8">
      {/* Header with Sophisticated Dark Styling */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-white tracking-tight">Salary Forecast</h2>
          <p className="text-white/50 text-sm mt-1">Adjust parameters or pick a preset profile to calculate the forecast.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-left sm:text-right bg-white/[0.03] border border-white/5 px-3.5 py-2 rounded-xl">
            <p className="text-[10px] uppercase text-white/40 font-bold tracking-widest">Active Model</p>
            <p className="text-emerald-400 font-mono text-sm font-semibold">XGBoost (R² 0.942)</p>
          </div>
        </div>
      </header>

      {/* Quick Presets Bar */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-white/50 uppercase tracking-widest">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Quick Profiles:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((preset) => {
            const isCurrent = formData.job_role === preset.data.job_role && formData.years_experience === preset.data.years_experience;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => handlePresetSelect(preset.data)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer select-none active:scale-95 ${
                  isCurrent 
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10 hover:border-white/20'
                }`}
              >
                <span>{preset.icon}</span>
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column (5 cols) */}
        <section className="lg:col-span-5 bg-white/5 rounded-2xl p-6 sm:p-7 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                Input Parameters
              </h3>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-white/40 hover:text-white flex items-center gap-1 cursor-pointer transition-colors px-2 py-1 rounded hover:bg-white/5"
                title="Reset to default"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="space-y-5">
              {/* Job Role */}
              <div>
                <label className="block text-[10px] uppercase text-white/40 mb-1.5 font-bold tracking-wider">
                  Job Role
                </label>
                <select
                  value={formData.job_role}
                  onChange={(e) => {
                    const updated = { ...formData, job_role: e.target.value as any };
                    setFormData(updated);
                    runPrediction(updated);
                  }}
                  className="w-full bg-[#111113] border border-white/10 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                >
                  <option value="Data Analyst">Data Analyst (Base PKR 70k)</option>
                  <option value="Data Scientist">Data Scientist (Base PKR 95k)</option>
                  <option value="ML Engineer">ML Engineer (Base PKR 110k)</option>
                  <option value="AI Engineer">AI Engineer (Base PKR 125k)</option>
                </select>
              </div>

              {/* Years of Experience Slider */}
              <div className="bg-[#111113] p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-center text-xs mb-2">
                  <label className="text-white/70 font-medium flex items-center gap-1.5 text-xs">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    Years of Experience
                  </label>
                  <span className="text-emerald-400 font-mono text-xs font-bold">
                    {formData.years_experience} {formData.years_experience === 1 ? 'yr' : 'yrs'}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={formData.years_experience}
                  onChange={(e) => {
                    const updated = { ...formData, years_experience: Number(e.target.value) };
                    setFormData(updated);
                    runPrediction(updated);
                  }}
                  className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-[10px] text-white/30 font-mono mt-1.5">
                  <span>1 yr</span>
                  <span>5 yrs</span>
                  <span>10 yrs</span>
                  <span>20 yrs</span>
                </div>
              </div>

              {/* Education & Location Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-white/40 mb-1.5 font-bold tracking-wider flex items-center gap-1">
                    <GraduationCap className="w-3 h-3 text-emerald-400" />
                    Education
                  </label>
                  <select
                    value={formData.education_level}
                    onChange={(e) => {
                      const updated = { ...formData, education_level: e.target.value as any };
                      setFormData(updated);
                      runPrediction(updated);
                    }}
                    className="w-full bg-[#111113] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                  >
                    <option value="Bachelor">Bachelor Degree</option>
                    <option value="Master">Master Degree (+18%)</option>
                    <option value="PhD">PhD Degree (+38%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-white/40 mb-1.5 font-bold tracking-wider flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    Location
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => {
                      const updated = { ...formData, location: e.target.value as any };
                      setFormData(updated);
                      runPrediction(updated);
                    }}
                    className="w-full bg-[#111113] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                  >
                    <option value="Karachi">Karachi (Commercial)</option>
                    <option value="Lahore">Lahore (Tech Hub)</option>
                    <option value="Islamabad">Islamabad (+10%)</option>
                    <option value="Remote">Remote (+25% USD)</option>
                  </select>
                </div>
              </div>

              {/* Technical Skills Ratings */}
              <div className="pt-2 border-t border-white/5 space-y-3">
                <label className="block text-[10px] uppercase text-white/40 font-bold tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Technical & Soft Skills
                </label>

                {/* Python Skill */}
                <div className="bg-[#111113] p-3 rounded-lg border border-white/5">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-white/70 flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                      Python Skill Level
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {formData.python_skill} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formData.python_skill}
                    onChange={(e) => {
                      const updated = { ...formData, python_skill: Number(e.target.value) };
                      setFormData(updated);
                      runPrediction(updated);
                    }}
                    className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* ML Skill */}
                <div className="bg-[#111113] p-3 rounded-lg border border-white/5">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-white/70 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                      Machine Learning & AI
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {formData.ml_skill} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formData.ml_skill}
                    onChange={(e) => {
                      const updated = { ...formData, ml_skill: Number(e.target.value) };
                      setFormData(updated);
                      runPrediction(updated);
                    }}
                    className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* Communication Skill */}
                <div className="bg-[#111113] p-3 rounded-lg border border-white/5">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-white/70 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                      Communication & Soft Skills
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      {formData.communication_skill} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formData.communication_skill}
                    onChange={(e) => {
                      const updated = { ...formData, communication_skill: Number(e.target.value) };
                      setFormData(updated);
                      runPrediction(updated);
                    }}
                    className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
              </div>

              {/* Predict Button with clear immediate feedback */}
              <button
                type="button"
                onClick={() => runPrediction()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-bold py-3.5 rounded-xl mt-4 transition-all flex items-center justify-center gap-2 cursor-pointer tracking-wider uppercase text-xs shadow-lg shadow-emerald-950/60 select-none active:scale-[0.98]"
              >
                <Zap className="w-4 h-4 fill-current text-black" />
                <span>Calculate Prediction (Click)</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>
          </div>
        </section>

        {/* Prediction Results Reveal Column (7 cols) */}
        <section className="lg:col-span-7 space-y-6">
          {result && (
            <>
              {/* Main Result Card */}
              <div 
                className={`bg-emerald-500/10 border rounded-2xl p-8 relative overflow-hidden transition-all duration-300 ${
                  isFlashing 
                    ? 'border-emerald-400 ring-4 ring-emerald-500/30 scale-[1.01] shadow-2xl shadow-emerald-500/20' 
                    : 'border-emerald-500/20'
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <p className="text-xs uppercase tracking-[0.2em] text-emerald-400 font-bold">
                        Estimated Monthly Salary
                      </p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        #{calculationCount} calculated
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-white/70">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="font-mono text-xs">Confidence: <strong className="text-white">{result.confidence}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-3 my-2">
                    <span className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tighter">
                      PKR {result.predicted_salary.toLocaleString()}
                    </span>
                    <span className="text-emerald-400/70 text-base font-mono">/ mo</span>
                  </div>

                  <div className="mt-8 grid grid-cols-3 gap-4 border-t border-emerald-500/15 pt-6">
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Salary Range</p>
                      <p className="text-white text-sm font-semibold font-mono mt-0.5">{result.salary_range}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Annual Gross</p>
                      <p className="text-white text-sm font-semibold font-mono mt-0.5">PKR {(result.annual_salary / 1000000).toFixed(2)}M</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Market Level</p>
                      <p className="text-emerald-400 text-sm font-semibold mt-0.5">
                        {isHighSalary ? 'Top 15% (Tier 1)' : 'Mid Tier Standard'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Ambient glow */}
                <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                  <div className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Annual Comp</div>
                  <div className="text-sm font-bold text-white font-mono mt-1">
                    PKR {(result.annual_salary / 1000000).toFixed(2)}M
                  </div>
                  <div className="text-[10px] text-white/30 mt-0.5">12 months</div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                  <div className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Market Demand</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1">
                    {result.factors_breakdown.market_demand.split(' ')[0]}
                  </div>
                  <div className="text-[10px] text-white/30 mt-0.5">Active hiring tier</div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                  <div className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Experience Lift</div>
                  <div className="text-sm font-bold text-white font-mono mt-1">
                    {result.factors_breakdown.experience_impact}
                  </div>
                  <div className="text-[10px] text-white/30 mt-0.5">Compounded return</div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                  <div className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Skill Profile</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1 truncate">
                    {result.factors_breakdown.skill_level}
                  </div>
                  <div className="text-[10px] text-white/30 mt-0.5">Evaluation tier</div>
                </div>
              </div>

              {/* Detailed Mathematical Decomposition */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Model Feature Contribution Decomposition
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 uppercase">XGBoost Gain</span>
                </div>
                
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-white/70">
                      <span>Base Role + Experience Curve</span>
                      <span className="font-mono text-white font-semibold">
                        PKR {result.factors_breakdown.base_contribution.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1.5">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '72%' }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-white/70">
                      <span>Technical & Soft Skills Premium</span>
                      <span className="font-mono text-emerald-400 font-semibold">
                        +PKR {result.factors_breakdown.skill_bonus.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1.5">
                      <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '48%' }} />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-white/70 pt-1">
                    <span>Education Multiplier ({formData.education_level})</span>
                    <span className="font-mono text-emerald-400 font-semibold">
                      +{result.factors_breakdown.education_bonus}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-white/70">
                    <span>Location Multiplier ({formData.location})</span>
                    <span className="font-mono text-emerald-400 font-semibold">
                      +{result.factors_breakdown.location_adjustment}%
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
