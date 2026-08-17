import React, { useState } from 'react';
import { 
  Trophy, 
  BarChart3, 
  Layers, 
  Sparkles,
  Award,
  Check
} from 'lucide-react';
import { MODEL_BENCHMARKS, FEATURE_IMPORTANCES } from '../mlEngine';

export const ModelInsightsTab: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<'r2_score' | 'mae_pkr' | 'rmse_pkr'>('r2_score');

  const maxR2 = 1.0;
  const maxMAE = 35000;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-white tracking-tight">Model Insights & Benchmarks</h2>
          <p className="text-white/50 text-sm mt-1">Multi-algorithm evaluation, regression metrics, and Gini feature importance.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-emerald-500/10 text-emerald-400 text-xs font-semibold px-3 py-1.5 rounded-xl border border-emerald-500/20 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-400" />
            Winning: XGBoost (R² 0.942)
          </span>
        </div>
      </header>

      {/* Benchmark Vertical Bar Visualizer (Inspired by Sophisticated Dark Design HTML) */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
              <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
              Model Performance Benchmark
            </h3>
            <p className="text-xs text-white/40 mt-0.5">Coefficient of Determination (R²) across 1,000 test holdout samples</p>
          </div>

          {/* Metric Selector Toggle */}
          <div className="flex items-center bg-[#111113] rounded-xl p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setSelectedMetric('r2_score')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                selectedMetric === 'r2_score'
                  ? 'bg-emerald-500 text-black font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              R² Score (Higher = Better)
            </button>
            <button
              type="button"
              onClick={() => setSelectedMetric('mae_pkr')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                selectedMetric === 'mae_pkr'
                  ? 'bg-emerald-500 text-black font-bold'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              MAE in PKR (Lower = Better)
            </button>
          </div>
        </div>

        {/* Vertical Bars from design */}
        <div className="flex items-end gap-4 h-48 pt-8 px-4 sm:px-12 pb-2">
          {MODEL_BENCHMARKS.map((m, idx) => {
            const isBest = idx === 0;
            const heightPct = selectedMetric === 'r2_score' 
              ? Math.round((m.r2_score / maxR2) * 100)
              : Math.round(Math.max(20, 100 - (m.mae_pkr / maxMAE) * 80));

            return (
              <div key={m.model} className="flex-1 flex flex-col items-center gap-2.5 h-full justify-end group">
                <div 
                  className={`w-full rounded-t-md relative transition-all duration-500 ${
                    isBest 
                      ? 'bg-emerald-500 border-t-2 border-emerald-300 shadow-lg shadow-emerald-500/20' 
                      : 'bg-white/10 hover:bg-white/15'
                  }`} 
                  style={{ height: `${heightPct}%` }}
                >
                  <div className={`absolute -top-7 left-1/2 -translate-x-1/2 text-[11px] font-mono font-bold whitespace-nowrap ${
                    isBest ? 'text-emerald-400' : 'text-white/40'
                  }`}>
                    {selectedMetric === 'r2_score' ? m.r2_score.toFixed(3) : `PKR ${(m.mae_pkr / 1000).toFixed(1)}k`}
                  </div>
                  {isBest && (
                    <div className="absolute inset-0 bg-emerald-400/20 rounded-t-md pointer-events-none" />
                  )}
                </div>
                <span className={`text-[10px] uppercase font-bold tracking-wider text-center truncate w-full ${
                  isBest ? 'text-emerald-400' : 'text-white/40'
                }`}>
                  {m.model.replace('Regressor', '').trim()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid: Comparison Table & Feature Importance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col: Benchmark Table (7 cols) */}
        <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              Algorithm Performance Benchmark Table
            </h3>
            <p className="text-xs text-white/40 mt-0.5">Summary of validation runs across 4 scikit-learn & xgboost pipelines</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-white/10 rounded-xl overflow-hidden">
              <thead className="bg-[#111113] text-white/50 uppercase tracking-widest font-bold text-[10px]">
                <tr>
                  <th className="px-3.5 py-3">Model Name</th>
                  <th className="px-3.5 py-3">R² Score</th>
                  <th className="px-3.5 py-3">MAE (PKR)</th>
                  <th className="px-3.5 py-3">RMSE (PKR)</th>
                  <th className="px-3.5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {MODEL_BENCHMARKS.map((row) => (
                  <tr key={row.model} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-3.5 py-3 font-medium text-white">{row.model}</td>
                    <td className="px-3.5 py-3 font-mono text-emerald-400 font-bold">{row.r2_score.toFixed(4)}</td>
                    <td className="px-3.5 py-3 font-mono">PKR {row.mae_pkr.toLocaleString()}</td>
                    <td className="px-3.5 py-3 font-mono">PKR {row.rmse_pkr.toLocaleString()}</td>
                    <td className="px-3.5 py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        row.status.includes('Best') 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-white/5 text-white/40'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Feature Importance Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              Feature Importance (Gini & SHAP)
            </h3>
            <p className="text-xs text-white/40 mt-0.5">Top ranked predictive drivers in the gradient boosted ensemble</p>
          </div>

          <div className="space-y-4">
            {FEATURE_IMPORTANCES.map((item, idx) => (
              <div key={item.feature} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium text-white/80 flex items-center gap-2">
                    <span className="text-[10px] text-white/40 font-mono">#{idx + 1}</span>
                    {item.label}
                  </span>
                  <span className="font-mono font-bold text-emerald-400">
                    {item.importance.toFixed(1)}%
                  </span>
                </div>

                <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(item.importance / 40) * 100}%` }}
                  />
                </div>

                <p className="text-[10px] text-white/40">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Narrative Explanation Cards */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xl font-serif italic text-white">What Affects Tech Compensation Most?</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
              1
            </div>
            <h4 className="text-sm font-semibold text-white">Experience Trajectory (38.5%)</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              Years of practical delivery are the strongest determinant. Logarithmic scaling dominates years 1–5, then solid compounding lifts lead architects.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
              2
            </div>
            <h4 className="text-sm font-semibold text-white">Deep ML & Python Mastery (33.5%)</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              Engineers scoring 8+ on ML and Python unlock synergistic compensation bumps (+15%), capturing high corporate demand for production LLM pipelines.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
              3
            </div>
            <h4 className="text-sm font-semibold text-white">Role Tier & Location (28.0%)</h4>
            <p className="text-xs text-white/60 leading-relaxed">
              AI/ML Engineers command 30% higher base pay than traditional Data Analysts. Remote positions tap into global USD-pegged salary brackets (+25%).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
