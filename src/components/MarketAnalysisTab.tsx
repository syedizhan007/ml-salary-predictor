import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  BarChart2, 
  MapPin, 
  GraduationCap, 
  Filter
} from 'lucide-react';
import { generateSyntheticDataset } from '../mlEngine';
import { JobRole, Location, EducationLevel } from '../types';

export const MarketAnalysisTab: React.FC = () => {
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('All');

  // Generate deterministic dataset sample
  const fullDataset = useMemo(() => generateSyntheticDataset(600), []);

  const filteredData = useMemo(() => {
    return fullDataset.filter((item) => {
      if (selectedRoleFilter !== 'All' && item.job_role !== selectedRoleFilter) return false;
      if (selectedLocationFilter !== 'All' && item.location !== selectedLocationFilter) return false;
      return true;
    }).slice(0, 300);
  }, [fullDataset, selectedRoleFilter, selectedLocationFilter]);

  // Aggregate stats by Job Role
  const roleAverages = useMemo(() => {
    const roles: JobRole[] = ['Data Analyst', 'Data Scientist', 'ML Engineer', 'AI Engineer'];
    return roles.map((role) => {
      const matches = fullDataset.filter((d) => d.job_role === role);
      const avg = matches.reduce((acc, curr) => acc + curr.monthly_salary, 0) / (matches.length || 1);
      const min = Math.min(...matches.map((m) => m.monthly_salary));
      const max = Math.max(...matches.map((m) => m.monthly_salary));
      return {
        role,
        avgSalary: Math.round(avg),
        min,
        max,
        count: matches.length
      };
    });
  }, [fullDataset]);

  // Aggregate stats by Education Level
  const eduAverages = useMemo(() => {
    const edus: EducationLevel[] = ['Bachelor', 'Master', 'PhD'];
    return edus.map((edu) => {
      const matches = fullDataset.filter((d) => d.education_level === edu);
      const avg = matches.reduce((acc, curr) => acc + curr.monthly_salary, 0) / (matches.length || 1);
      return {
        edu,
        avgSalary: Math.round(avg),
        count: matches.length
      };
    });
  }, [fullDataset]);

  // Aggregate stats by Location
  const locAverages = useMemo(() => {
    const locs: Location[] = ['Karachi', 'Lahore', 'Islamabad', 'Remote'];
    return locs.map((loc) => {
      const matches = fullDataset.filter((d) => d.location === loc);
      const avg = matches.reduce((acc, curr) => acc + curr.monthly_salary, 0) / (matches.length || 1);
      return {
        loc,
        avgSalary: Math.round(avg),
        count: matches.length
      };
    });
  }, [fullDataset]);

  const maxRoleSalary = 360000;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-white tracking-tight">Market Analytics</h2>
          <p className="text-white/50 text-sm mt-1">Exploratory distribution, experience trajectories, and education multipliers.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-white/60 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] uppercase tracking-wider font-bold text-white/40">Role:</span>
            <select
              value={selectedRoleFilter}
              onChange={(e) => setSelectedRoleFilter(e.target.value)}
              className="bg-transparent border-none text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[#111113]">All Roles</option>
              <option value="Data Analyst" className="bg-[#111113]">Data Analyst</option>
              <option value="Data Scientist" className="bg-[#111113]">Data Scientist</option>
              <option value="ML Engineer" className="bg-[#111113]">ML Engineer</option>
              <option value="AI Engineer" className="bg-[#111113]">AI Engineer</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/60 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] uppercase tracking-wider font-bold text-white/40">Location:</span>
            <select
              value={selectedLocationFilter}
              onChange={(e) => setSelectedLocationFilter(e.target.value)}
              className="bg-transparent border-none text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[#111113]">All Locations</option>
              <option value="Karachi" className="bg-[#111113]">Karachi</option>
              <option value="Lahore" className="bg-[#111113]">Lahore</option>
              <option value="Islamabad" className="bg-[#111113]">Islamabad</option>
              <option value="Remote" className="bg-[#111113]">Remote (USD)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Grid: 2 Main Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Average Monthly Salary by Job Role */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
              <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
              Average Monthly Salary by Job Role (PKR)
            </h3>
            <p className="text-xs text-white/40 mt-0.5">Mean compensation calculated across all experience levels</p>
          </div>

          <div className="space-y-4 pt-1">
            {roleAverages.map((item) => {
              const widthPct = (item.avgSalary / maxRoleSalary) * 100;
              return (
                <div key={item.role} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-white">{item.role}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      PKR {item.avgSalary.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden p-0.5">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.role === 'AI Engineer'
                          ? 'bg-emerald-400'
                          : item.role === 'ML Engineer'
                          ? 'bg-emerald-500'
                          : item.role === 'Data Scientist'
                          ? 'bg-emerald-600'
                          : 'bg-emerald-700'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-white/40">
                    <span>Min: PKR {item.min.toLocaleString()}</span>
                    <span>Sample: {item.count}</span>
                    <span>Max: PKR {item.max.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Education Level Impact */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
              Education Degree Compensation Multiplier
            </h3>
            <p className="text-xs text-white/40 mt-0.5">Degree tier baseline and premium adjustments</p>
          </div>

          <div className="space-y-4 pt-1">
            {eduAverages.map((edu) => {
              const widthPct = (edu.avgSalary / maxRoleSalary) * 100;
              return (
                <div key={edu.edu} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{edu.edu} Degree</span>
                      <span className="text-[10px] text-emerald-400/80 font-mono">
                        {edu.edu === 'PhD' ? '(+38% bonus)' : edu.edu === 'Master' ? '(+18% bonus)' : '(Base)'}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-emerald-400">
                      PKR {edu.avgSalary.toLocaleString()}
                    </span>
                  </div>

                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden p-0.5">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-white/40">
                    <span>Degree baseline</span>
                    <span>{edu.count} candidates</span>
                    <span>Avg PKR {edu.avgSalary.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/5">
            <div className="text-[10px] uppercase font-bold tracking-wider text-white/40 mb-2 flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-emerald-400" />
              Regional Tech Hubs vs Remote Pay
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {locAverages.map((loc) => (
                <div key={loc.loc} className="bg-[#111113] p-2.5 rounded-xl border border-white/5 text-center">
                  <div className="text-[11px] text-white/60 font-medium">{loc.loc}</div>
                  <div className="text-xs font-mono font-bold text-emerald-400 mt-0.5">
                    PKR {(loc.avgSalary / 1000).toFixed(0)}k
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Salary vs Experience Trajectory (Interactive Scatter Plot Visual) */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Salary vs Experience Trajectory (Scatter & Regression Curve)
            </h3>
            <p className="text-xs text-white/40 mt-0.5">
              Showing {filteredData.length} records plotted across Experience (X) vs Monthly Salary PKR (Y)
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-white/50">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> AI/ML</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white/70 inline-block" /> Data Scientist</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white/30 inline-block" /> Analyst</span>
          </div>
        </div>

        {/* Scatter Visual Canvas */}
        <div className="relative h-64 w-full bg-[#111113] rounded-xl border border-white/5 p-4 overflow-hidden">
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-20">
            <div className="border-b border-dashed border-white/40 text-[9px] text-white/40">PKR 500k</div>
            <div className="border-b border-dashed border-white/40 text-[9px] text-white/40">PKR 375k</div>
            <div className="border-b border-dashed border-white/40 text-[9px] text-white/40">PKR 250k</div>
            <div className="border-b border-dashed border-white/40 text-[9px] text-white/40">PKR 125k</div>
            <div className="border-b border-dashed border-white/40 text-[9px] text-white/40">PKR 50k</div>
          </div>

          {/* SVG Trendline */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path
              d="M 5,90 Q 30,55 95,15"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="4,4"
              opacity="0.9"
            />
          </svg>

          {/* Data Points */}
          <div className="relative w-full h-full">
            {filteredData.slice(0, 150).map((row) => {
              const xPercent = Math.min(96, Math.max(4, ((row.years_experience - 1) / 19) * 92 + 4));
              const yPercent = Math.min(94, Math.max(6, 100 - ((row.monthly_salary - 50000) / 450000) * 88 - 6));
              
              const colorClass = 
                row.job_role === 'AI Engineer' ? 'bg-emerald-400 shadow-emerald-400/50' :
                row.job_role === 'ML Engineer' ? 'bg-emerald-500 shadow-emerald-500/50' :
                row.job_role === 'Data Scientist' ? 'bg-white/70 shadow-white/30' :
                'bg-white/30 shadow-white/10';

              return (
                <div
                  key={row.id}
                  style={{ left: `${xPercent}%`, top: `${yPercent}%` }}
                  title={`${row.job_role} | ${row.years_experience} yrs exp | PKR ${row.monthly_salary.toLocaleString()} (${row.location})`}
                  className={`absolute w-2 h-2 rounded-full ${colorClass} opacity-80 hover:opacity-100 hover:scale-150 transition-all cursor-pointer`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex justify-between text-[11px] font-mono text-white/40 px-2">
          <span>0 Years (Entry)</span>
          <span>5 Years (Mid)</span>
          <span>10 Years (Senior)</span>
          <span>20 Years (Principal)</span>
        </div>
      </div>
    </div>
  );
};
