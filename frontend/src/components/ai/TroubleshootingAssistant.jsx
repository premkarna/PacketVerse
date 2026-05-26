import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import aiApi from '../../services/aiApi';

const SYMPTOM_EXAMPLES = [
  "Ping is failing to remote server",
  "DNS not resolving domain names",
  "No internet access but LAN works",
  "High latency and packet loss",
  "DHCP not assigning IP addresses",
  "Can't connect to specific website",
  "Intermittent connectivity issues",
  "Slow network performance"
];

export default function TroubleshootingAssistant() {
  const [scenarios, setScenarios] = useState([]);
  const [categories, setCategories] = useState([]);
  const [symptoms, setSymptoms] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [scenarioDetail, setScenarioDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('browse'); // browse | analyze | scenario

  useEffect(() => {
    aiApi.getTroubleshootingScenarios().then(res => {
      setScenarios(res.data?.scenarios || []);
    }).catch(() => {});
    aiApi.getTroubleshootingCategories().then(res => {
      setCategories(res.data?.categories || []);
    }).catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setView('analyze');
    try {
      const res = await aiApi.analyzeTroubleshooting({ symptoms, category: null, device_type: null, network_info: null });
      setAnalysis(res.data);
    } catch (err) {
      setAnalysis(null);
    }
    setLoading(false);
  };

  const viewScenario = async (id) => {
    setLoading(true);
    setView('scenario');
    try {
      const res = await aiApi.getTroubleshootingScenario(id);
      setScenarioDetail(res.data);
    } catch (err) {
      setScenarioDetail(null);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">🔧 Troubleshooting Assistant</h2>
        <div className="flex gap-2">
          <button onClick={() => setView('browse')}
            className={`px-3 py-1.5 rounded-lg text-xs transition-all ${view === 'browse' ? 'bg-rose-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}>
            Browse Scenarios
          </button>
          <button onClick={() => setView('analyze')}
            className={`px-3 py-1.5 rounded-lg text-xs transition-all ${view === 'analyze' ? 'bg-rose-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'}`}>
            Analyze Symptoms
          </button>
        </div>
      </div>

      {view === 'browse' && (
        <div className="space-y-4">
          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <span key={cat.id} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300">
                {cat.name} ({cat.count})
              </span>
            ))}
          </div>

          {/* Symptom Quick Input */}
          <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-medium mb-3 text-sm">Describe your issue</h3>
            <div className="flex gap-3">
              <input value={symptoms} onChange={e => setSymptoms(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                placeholder="e.g., Ping is failing, DNS not resolving..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-rose-500/50" />
              <button onClick={handleAnalyze}
                className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-xl text-sm font-medium hover:from-rose-500 hover:to-red-500 transition-all">
                Diagnose
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {SYMPTOM_EXAMPLES.slice(0, 6).map((ex, i) => (
                <button key={i} onClick={() => { setSymptoms(ex); }}
                  className="text-[11px] px-2 py-1 bg-white/5 rounded text-gray-400 hover:bg-rose-600/20 hover:text-rose-300 transition-all">
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Scenario List */}
          <h3 className="text-white font-medium text-sm">Common Scenarios</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scenarios.map(s => (
              <button key={s.id} onClick={() => viewScenario(s.id)}
                className="bg-[#0d0d24] border border-white/10 rounded-xl p-4 text-left hover:border-rose-500/30 transition-all group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">{s.difficulty}</span>
                  <span className="text-xs text-gray-500">{s.category}</span>
                </div>
                <h4 className="text-white font-medium text-sm mb-1">{s.title}</h4>
                <div className="flex flex-wrap gap-1">
                  {s.symptoms?.slice(0, 2).map((sym, i) => (
                    <span key={i} className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded text-gray-400">{sym}</span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'analyze' && loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-12 h-12 border-4 border-rose-500/30 border-t-rose-400 rounded-full animate-spin" />
        </div>
      )}

      {view === 'analyze' && analysis && !loading && (
        <div className="space-y-4">
          {/* Likely Causes */}
          <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">🔍 Likely Causes</h3>
            <div className="space-y-3">
              {analysis.likely_causes?.map((cause, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-xs text-rose-300 shrink-0">
                    {Math.round((cause.probability || 0) * 100)}%
                  </div>
                  <div>
                    <p className="text-white text-sm">{cause.cause}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{cause.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">🛠️ Recommended Steps</h3>
            <div className="space-y-3">
              {analysis.recommended_steps?.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center text-xs text-rose-300 shrink-0 mt-0.5">{i + 1}</div>
                  <div className="flex-1">
                    <p className="text-white text-sm">{step.step}</p>
                    <code className="text-[11px] bg-black/30 px-2 py-0.5 rounded text-cyan-300 mt-1 inline-block">{step.command}</code>
                    <p className="text-gray-500 text-xs mt-1">{step.expected_output}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {analysis.diagnostic_commands?.length > 0 && (
            <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
              <h3 className="text-white font-medium mb-2 text-sm">💻 Diagnostic Commands</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.diagnostic_commands.map((cmd, i) => (
                  <code key={i} className="text-xs px-2 py-1 bg-black/40 rounded text-cyan-300 font-mono">{cmd}</code>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <button onClick={() => setView('browse')}
              className="px-5 py-2 bg-white/10 text-white rounded-xl text-sm hover:bg-white/20 transition-colors">
              View All Scenarios
            </button>
          </div>
        </div>
      )}

      {view === 'scenario' && scenarioDetail && !loading && (
        <div className="space-y-4">
          <button onClick={() => setView('browse')}
            className="text-xs text-gray-400 hover:text-white transition-colors">← Back to scenarios</button>

          <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className={`text-xs px-2 py-1 rounded ${
                scenarioDetail.difficulty === 'beginner' ? 'bg-emerald-500/20 text-emerald-300' :
                scenarioDetail.difficulty === 'advanced' ? 'bg-rose-500/20 text-rose-300' :
                'bg-amber-500/20 text-amber-300'
              }`}>{scenarioDetail.difficulty}</span>
              <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">{scenarioDetail.category}</span>
            </div>
            <h3 className="text-white text-lg font-medium mb-2">{scenarioDetail.title}</h3>

            <div className="mb-4">
              <h4 className="text-sm text-rose-300 mb-2">Symptoms</h4>
              <ul className="space-y-1">
                {scenarioDetail.symptoms?.map((s, i) => (
                  <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                    <span className="text-rose-400 mt-0.5">•</span> {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-4">
              <h4 className="text-sm text-amber-300 mb-2">Possible Causes</h4>
              <div className="space-y-2">
                {scenarioDetail.possible_causes?.map((c, i) => (
                  <div key={i} className="flex items-start gap-2 bg-white/5 rounded-lg p-3">
                    <div className="text-xs font-mono text-amber-400 shrink-0 mt-0.5">{Math.round(c.probability * 100)}%</div>
                    <div>
                      <p className="text-white text-sm">{c.cause}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{c.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-sm text-cyan-300 mb-2">Troubleshooting Steps</h4>
              <div className="space-y-3">
                {scenarioDetail.troubleshooting_steps?.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/5 rounded-lg p-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-xs text-cyan-300 shrink-0">{step.step}</div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-white text-sm">{step.explanation}</p>
                      </div>
                      <code className="text-xs bg-black/30 px-2 py-0.5 rounded text-cyan-300 mt-1 inline-block">{step.command}</code>
                      <p className="text-gray-500 text-xs mt-1">Expected: {step.expected_output}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <h4 className="text-emerald-400 font-medium text-sm mb-1">✅ Resolution</h4>
              <p className="text-gray-300 text-sm">{scenarioDetail.resolution}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
