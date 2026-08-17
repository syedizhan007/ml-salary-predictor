import React, { useState } from 'react';
import { 
  Server, 
  Clock, 
  Copy, 
  Check, 
  Terminal, 
  Play
} from 'lucide-react';
import { predictSalary, MODEL_BENCHMARKS, FEATURE_IMPORTANCES } from '../mlEngine';

export const FastApiConsoleTab: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<'predict' | 'root' | 'model-info'>('predict');
  const [copied, setCopied] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [latency, setLatency] = useState<number>(24);

  // Request JSON payload state
  const [payloadJson, setPayloadJson] = useState<string>(JSON.stringify({
    years_experience: 3,
    education_level: "Master",
    job_role: "Data Scientist",
    location: "Karachi",
    python_skill: 8,
    ml_skill: 7,
    communication_skill: 6
  }, null, 2));

  // Response state
  const [responseStatus, setResponseStatus] = useState<number>(200);
  const [responseData, setResponseData] = useState<any>({
    predicted_salary: 185000,
    salary_range: "175,000 - 195,000",
    confidence: "High",
    model_used: "XGBoost",
    currency: "PKR"
  });

  const handleExecute = () => {
    setIsExecuting(true);
    const start = performance.now();

    setTimeout(() => {
      if (activeEndpoint === 'root') {
        setResponseStatus(200);
        setResponseData({
          message: "Salary Predictor API",
          status: "running",
          version: "1.0.0",
          model_loaded: true
        });
      } else if (activeEndpoint === 'model-info') {
        setResponseStatus(200);
        setResponseData({
          model_name: "XGBoost Regressor (Tuned Ensemble)",
          r2_score: 0.942,
          mae_pkr: 14250.0,
          rmse_pkr: 18900.0,
          all_models_comparison: MODEL_BENCHMARKS,
          top_5_feature_importance: FEATURE_IMPORTANCES.slice(0, 5)
        });
      } else {
        try {
          const parsed = JSON.parse(payloadJson);
          const pred = predictSalary(parsed);
          setResponseStatus(200);
          setResponseData({
            predicted_salary: pred.predicted_salary,
            salary_range: pred.salary_range,
            confidence: pred.confidence,
            model_used: "XGBoost",
            currency: "PKR"
          });
        } catch (e: any) {
          setResponseStatus(422);
          setResponseData({
            detail: [
              {
                loc: ["body", "invalid_json"],
                msg: "JSON parse error or validation failure: " + e.message,
                type: "value_error.json"
              }
            ]
          });
        }
      }

      setLatency(Math.round(performance.now() - start + 12));
      setIsExecuting(false);
    }, 280);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const getCurlCommand = () => {
    if (activeEndpoint === 'root') {
      return `curl -X GET "http://localhost:8000/" -H "accept: application/json"`;
    }
    if (activeEndpoint === 'model-info') {
      return `curl -X GET "http://localhost:8000/model-info" -H "accept: application/json"`;
    }
    return `curl -X POST "http://localhost:8000/predict" \\
  -H "Content-Type: application/json" \\
  -d '${payloadJson.replace(/\n/g, '').replace(/\s+/g, ' ')}'`;
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-white tracking-tight">FastAPI Production Console</h2>
          <p className="text-white/50 text-sm mt-1">Interactive OpenAPI 3.1 sandbox testing endpoints defined in api.py.</p>
        </div>

        {/* Endpoint Selector Tabs */}
        <div className="flex items-center bg-[#111113] rounded-xl p-1 border border-white/10">
          <button
            type="button"
            onClick={() => { setActiveEndpoint('predict'); }}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeEndpoint === 'predict'
                ? 'bg-emerald-500 text-black font-bold'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <span className="font-mono text-[10px] uppercase font-bold">POST</span>
            /predict
          </button>

          <button
            type="button"
            onClick={() => { setActiveEndpoint('model-info'); }}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeEndpoint === 'model-info'
                ? 'bg-emerald-500 text-black font-bold'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <span className="font-mono text-[10px] uppercase font-bold">GET</span>
            /model-info
          </button>

          <button
            type="button"
            onClick={() => { setActiveEndpoint('root'); }}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeEndpoint === 'root'
                ? 'bg-emerald-500 text-black font-bold'
                : 'text-white/50 hover:text-white'
            }`}
          >
            <span className="font-mono text-[10px] uppercase font-bold">GET</span>
            /
          </button>
        </div>
      </header>

      {/* Grid: Request Panel & Response Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Request Panel (6 cols) */}
        <div className="lg:col-span-6 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {activeEndpoint === 'predict' ? 'POST' : 'GET'}
              </span>
              <span className="font-mono text-xs font-semibold text-white">
                http://localhost:8000/{activeEndpoint === 'root' ? '' : activeEndpoint}
              </span>
            </div>

            <button
              type="button"
              onClick={handleExecute}
              disabled={isExecuting}
              className="text-xs px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isExecuting ? (
                <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>Send Request</span>
            </button>
          </div>

          {activeEndpoint === 'predict' ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-white/40">
                <span className="text-[10px] uppercase tracking-wider font-bold">Request Body (application/json)</span>
                <span className="font-mono text-[10px] text-emerald-400">Pydantic v2 Validated</span>
              </div>
              <textarea
                value={payloadJson}
                onChange={(e) => setPayloadJson(e.target.value)}
                rows={10}
                className="w-full bg-[#111113] border border-white/10 rounded-xl p-3.5 font-mono text-xs text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
          ) : (
            <div className="bg-[#111113] border border-white/5 rounded-xl p-8 text-center text-xs text-white/40">
              <p>No request body required for HTTP GET.</p>
              <p className="mt-1 text-white/30">Click &quot;Send Request&quot; to test response.</p>
            </div>
          )}

          {/* cURL Snippet */}
          <div className="pt-3 border-t border-white/5 space-y-2">
            <div className="flex justify-between items-center text-xs text-white/40">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                cURL Command
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(getCurlCommand())}
                className="text-white/40 hover:text-white flex items-center gap-1 cursor-pointer transition-colors text-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="bg-[#111113] border border-white/5 p-3 rounded-xl text-[11px] font-mono text-white/70 overflow-x-auto">
              {getCurlCommand()}
            </pre>
          </div>
        </div>

        {/* Response Panel (6 cols) */}
        <div className="lg:col-span-6 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/40">Status:</span>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                responseStatus === 200 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {responseStatus} {responseStatus === 200 ? 'OK' : 'Unprocessable Entity'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>{latency} ms</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs text-white/40 mb-2">
              <span className="text-[10px] uppercase tracking-wider font-bold">Response Body (JSON)</span>
              <button
                type="button"
                onClick={() => copyToClipboard(JSON.stringify(responseData, null, 2))}
                className="text-white/40 hover:text-white flex items-center gap-1 cursor-pointer transition-colors text-xs"
              >
                <Copy className="w-3 h-3" />
                <span>Copy JSON</span>
              </button>
            </div>

            <pre className="bg-[#111113] border border-white/5 p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto max-h-[380px] overflow-y-auto leading-relaxed">
              {JSON.stringify(responseData, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
