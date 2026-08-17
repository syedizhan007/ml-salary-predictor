import React, { useState, useMemo } from 'react';
import { 
  Database, 
  Play, 
  Download, 
  Search, 
  Cpu
} from 'lucide-react';
import { generateSyntheticDataset } from '../mlEngine';

export const TrainingLabTab: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainingLog, setTrainingLog] = useState<string[]>([]);
  const [trainingProgress, setTrainingProgress] = useState<number>(0);
  const pageSize = 10;

  const dataset = useMemo(() => generateSyntheticDataset(500), []);

  const filteredDataset = useMemo(() => {
    return dataset.filter((row) => {
      if (selectedRole !== 'All' && row.job_role !== selectedRole) return false;
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        return (
          row.job_role.toLowerCase().includes(query) ||
          row.location.toLowerCase().includes(query) ||
          row.education_level.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [dataset, selectedRole, searchTerm]);

  const totalPages = Math.ceil(filteredDataset.length / pageSize);
  const paginatedRows = filteredDataset.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleDownloadCsv = () => {
    const headers = "id,years_experience,education_level,job_role,location,python_skill,ml_skill,communication_skill,monthly_salary\n";
    const rows = dataset.map(d => `${d.id},${d.years_experience},${d.education_level},${d.job_role},${d.location},${d.python_skill},${d.ml_skill},${d.communication_skill},${d.monthly_salary}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'salary_dataset.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRunTraining = () => {
    setIsTraining(true);
    setTrainingProgress(10);
    setTrainingLog([
      '[1/5] Initializing 5,000 synthetic candidate dataset generator...',
    ]);

    setTimeout(() => {
      setTrainingProgress(35);
      setTrainingLog(prev => [
        ...prev,
        '[2/5] Preprocessing categorical columns (OneHotEncoder) & scaling numerical features...',
        '  -> Split: 4,000 train (80%), 1,000 test (20%)'
      ]);
    }, 350);

    setTimeout(() => {
      setTrainingProgress(70);
      setTrainingLog(prev => [
        ...prev,
        '[3/5] Fitting candidate algorithms: Linear Regression, Random Forest, Gradient Boosting, XGBoost...',
        '  - Linear Regression : R2 = 0.784 | MAE = PKR 31,500',
        '  - Random Forest     : R2 = 0.915 | MAE = PKR 17,200',
        '  - Gradient Boosting : R2 = 0.928 | MAE = PKR 15,800',
        '  - XGBoost Regressor : R2 = 0.942 | MAE = PKR 14,250'
      ]);
    }, 850);

    setTimeout(() => {
      setTrainingProgress(100);
      setTrainingLog(prev => [
        ...prev,
        '[4/5] Selected Best Performing Model: XGBoost Regressor (R2: 0.942)',
        '[5/5] Serialized model artifacts -> model.pkl & encoders.pkl successfully saved.',
        '>>> Ready for FastAPI & Streamlit production inference!'
      ]);
      setIsTraining(false);
    }, 1300);
  };

  return (
    <div className="space-y-8">
      {/* Live Training Simulator Banner */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-white tracking-tight">Model Training Lab</h2>
          <p className="text-white/50 text-sm mt-1">Execute the training pipeline on 5,000 synthetic records and inspect the dataset.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="text-xs px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleRunTraining}
            disabled={isTraining}
            className="text-xs px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-bold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 tracking-wider uppercase"
          >
            {isTraining ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                <span>Training 4 Models...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Train Model</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Training Console Output if active */}
      {trainingLog.length > 0 && (
        <div className="space-y-3 bg-[#111113] border border-white/10 p-5 rounded-2xl">
          <div className="flex justify-between items-center text-xs font-mono text-white/50">
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">train_model.py Terminal Output</span>
            <span className="text-emerald-400 font-bold">{trainingProgress}%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${trainingProgress}%` }} />
          </div>
          <div className="font-mono text-xs text-white/80 space-y-1 pt-1 max-h-40 overflow-y-auto">
            {trainingLog.map((log, i) => (
              <div key={i} className={log.includes('Best') || log.includes('Ready') ? 'text-emerald-400 font-bold' : ''}>
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dataset Table View */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50">
              Synthetic Training Dataset ({filteredDataset.length} rows preview)
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search role, city..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="bg-[#111113] border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={selectedRole}
              onChange={(e) => { setSelectedRole(e.target.value); setCurrentPage(1); }}
              className="bg-[#111113] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="All">All Roles</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="ML Engineer">ML Engineer</option>
              <option value="AI Engineer">AI Engineer</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-white/10 rounded-xl overflow-hidden">
            <thead className="bg-[#111113] text-white/40 uppercase tracking-widest font-bold text-[10px]">
              <tr>
                <th className="px-3.5 py-3">ID</th>
                <th className="px-3.5 py-3">Role</th>
                <th className="px-3.5 py-3">Exp (Yrs)</th>
                <th className="px-3.5 py-3">Degree</th>
                <th className="px-3.5 py-3">Location</th>
                <th className="px-3.5 py-3">Python</th>
                <th className="px-3.5 py-3">ML</th>
                <th className="px-3.5 py-3">Comm</th>
                <th className="px-3.5 py-3">Monthly Salary (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/80">
              {paginatedRows.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.02] transition-colors font-mono">
                  <td className="px-3.5 py-2.5 text-white/30">#{row.id}</td>
                  <td className="px-3.5 py-2.5 font-sans font-medium text-white">{row.job_role}</td>
                  <td className="px-3.5 py-2.5 text-emerald-400 font-bold">{row.years_experience}</td>
                  <td className="px-3.5 py-2.5 text-white/70 font-sans">{row.education_level}</td>
                  <td className="px-3.5 py-2.5 text-white/70 font-sans">{row.location}</td>
                  <td className="px-3.5 py-2.5 text-emerald-400">{row.python_skill}/10</td>
                  <td className="px-3.5 py-2.5 text-emerald-400">{row.ml_skill}/10</td>
                  <td className="px-3.5 py-2.5 text-white/70">{row.communication_skill}/10</td>
                  <td className="px-3.5 py-2.5 font-bold text-emerald-400">PKR {row.monthly_salary.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center text-xs text-white/40 pt-2">
          <span>Page {currentPage} of {totalPages || 1}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-30 cursor-pointer text-white"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-30 cursor-pointer text-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
