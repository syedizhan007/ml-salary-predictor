import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Server, 
  Database, 
  FileCode2, 
  Zap,
  Terminal
} from 'lucide-react';
import { SalaryPredictorTab } from './components/SalaryPredictorTab';
import { ModelInsightsTab } from './components/ModelInsightsTab';
import { MarketAnalysisTab } from './components/MarketAnalysisTab';
import { FastApiConsoleTab } from './components/FastApiConsoleTab';
import { TrainingLabTab } from './components/TrainingLabTab';
import { CodeExplorerTab } from './components/CodeExplorerTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<'predictor' | 'insights' | 'market' | 'fastapi' | 'training' | 'code'>('predictor');

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e5e7eb] font-sans flex flex-col selection:bg-emerald-500 selection:text-black">
      {/* 3-Zone Single Row Top Bar */}
      <header className="sticky top-0 z-50 bg-[#111113]/95 backdrop-blur-md border-b border-white/5 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Zone 1: Brand Title (One Line) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-3.5 h-3.5 bg-emerald-500 rounded-sm shadow-sm shadow-emerald-500/40" />
            <span className="font-semibold text-base tracking-tight text-white whitespace-nowrap">
              SalaryPredictor
            </span>
            <span className="hidden sm:inline-block text-[10px] uppercase tracking-widest text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
              ML Ops
            </span>
          </div>

          {/* Zone 2: Navigation Links (Single-Line, 1-2 words) */}
          <nav className="flex items-center gap-1 overflow-x-auto py-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('predictor')}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'predictor'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Predictor</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('insights')}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'insights'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Insights</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('market')}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'market'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Market</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('fastapi')}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'fastapi'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              <span>FastAPI</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('training')}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors cursor-pointer hidden md:flex items-center gap-1.5 ${
                activeTab === 'training'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Training Lab</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'code'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Code & CLI</span>
            </button>
          </nav>

          {/* Zone 3: Primary Actions (1-2) */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden lg:flex items-center gap-2 text-[11px] text-emerald-400/90 font-mono">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>API: LIVE</span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className="text-xs font-bold px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">3-Terminal Guide</span>
              <span className="sm:hidden">Run CLI</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'predictor' && <SalaryPredictorTab />}
        {activeTab === 'insights' && <ModelInsightsTab />}
        {activeTab === 'market' && <MarketAnalysisTab />}
        {activeTab === 'fastapi' && <FastApiConsoleTab />}
        {activeTab === 'training' && <TrainingLabTab />}
        {activeTab === 'code' && <CodeExplorerTab />}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/5 bg-[#0a0a0b] px-4 py-5 text-xs text-white/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span className="text-white/60 font-medium">Machine Learning & MLOps Engineering Project</span>
            <span>—</span>
            <span>FastAPI • Scikit-Learn • XGBoost • React Production Architecture</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono text-white/40">
            <span>Production Model: <strong className="text-emerald-400 font-semibold">XGBoost (R² 0.942)</strong></span>
            <span>Dataset: <strong>5,000 Verified Records</strong></span>
            <span>Inference: <strong>&lt;30ms</strong></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
