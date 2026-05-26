import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getGuidedLabs } from '../../services/labApi';

/**
 * GuidedLabs — Interactive step-by-step networking lab walkthroughs.
 * Covers Basic LAN, Router Communication, DHCP, Static Routing,
 * OSPF Dynamic Routing, and Network Troubleshooting.
 */
export default function GuidedLabs() {
  const [labs, setLabs] = useState([]);
  const [activeLab, setActiveLab] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getGuidedLabs();
        setLabs(data.labs || []);
      } catch (e) {
        console.error('Failed to load guided labs:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleStartLab = (lab) => {
    setActiveLab(lab);
    setCurrentStep(0);
    setCompletedSteps([]);
  };

  const handleCompleteStep = () => {
    if (!activeLab) return;
    setCompletedSteps((prev) => [...new Set([...prev, currentStep])]);
    if (currentStep < activeLab.steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleResetLab = () => {
    setCurrentStep(0);
    setCompletedSteps([]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // If a lab is active, show the step-by-step view
  if (activeLab) {
    const step = activeLab.steps?.[currentStep];
    const isCompleted = completedSteps.includes(currentStep);
    const allCompleted = completedSteps.length === activeLab.steps?.length;

    return (
      <div className="space-y-6">
        {/* Lab Header */}
        <div className="flex items-start justify-between p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{activeLab.icon}</span>
              <h2 className="text-sm font-semibold text-gray-200">{activeLab.title}</h2>
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono ${
                activeLab.difficulty === 'beginner' ? 'bg-green-500/10 text-green-400' :
                activeLab.difficulty === 'intermediate' ? 'bg-amber-500/10 text-amber-400' :
                'bg-red-500/10 text-red-400'
              }`}>{activeLab.difficulty}</span>
            </div>
            <p className="text-[10px] text-gray-500">{activeLab.subtitle}</p>
          </div>
          <button onClick={() => setActiveLab(null)}
            className="px-3 py-1.5 rounded-lg text-[10px] text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 font-mono transition-all">
            ✕ Back to Labs
          </button>
        </div>

        {/* Progress Bar */}
        <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-gray-500 font-mono">
              Step {currentStep + 1} of {activeLab.steps?.length || 0}
            </span>
            <span className="text-[10px] text-gray-600 font-mono">
              {completedSteps.length}/{activeLab.steps?.length || 0} completed
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#060612] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / (activeLab.steps?.length || 1)) * 100}%` }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
              transition={{ duration: 0.3 }}
            />
          </div>
          {/* Step Indicators */}
          <div className="flex gap-2 mt-3">
            {activeLab.steps?.map((s, i) => (
              <button key={i} onClick={() => setCurrentStep(i)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[8px] font-mono transition-all ${
                  i === currentStep ? 'bg-indigo-600/20 text-indigo-300' :
                  completedSteps.includes(i) ? 'bg-green-500/10 text-green-400' :
                  'bg-gray-900/50 text-gray-700'
                }`}>
                <span>{s.icon}</span>
                <span className="hidden sm:inline">{s.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Current Step */}
        <AnimatePresence mode="wait">
          <motion.div key={currentStep} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}
            className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">{step?.icon}</span>
              <h3 className="text-sm font-semibold text-gray-200">Step {step?.step_number}: {step?.title}</h3>
            </div>
            <p className="text-[11px] text-gray-400 mb-4">{step?.description}</p>

            {/* Instructions */}
            <div className="space-y-2 mb-4">
              <p className="text-[10px] text-gray-600 font-mono uppercase tracking-wider">Instructions:</p>
              {step?.instructions?.map((instruction, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                  <span className="text-[10px] text-indigo-400 font-mono shrink-0">{i + 1}.</span>
                  <p className="text-[10px] text-gray-400 font-mono">{instruction}</p>
                </div>
              ))}
            </div>

            {/* Expected Result */}
            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20 mb-4">
              <p className="text-[10px] text-green-400 font-mono mb-1">✅ Expected Result:</p>
              <p className="text-[10px] text-gray-400 font-mono">{step?.expected_result}</p>
            </div>

            {/* Hints */}
            {step?.hints?.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 mb-4">
                <p className="text-[10px] text-amber-400 font-mono mb-1">💡 Hints:</p>
                {step.hints.map((hint, i) => (
                  <p key={i} className="text-[10px] text-gray-400 font-mono">• {hint}</p>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button onClick={handleCompleteStep}
                className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
                  isCompleted ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed' :
                  'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/20'
                }`} disabled={isCompleted}>
                {isCompleted ? '✅ Completed' : '✅ Mark as Complete'}
              </button>
              {currentStep > 0 && (
                <button onClick={() => setCurrentStep((prev) => prev - 1)}
                  className="px-4 py-2 rounded-lg text-[10px] text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 font-mono transition-all">
                  ← Previous Step
                </button>
              )}
              <div className="flex-1" />
              <button onClick={handleResetLab}
                className="px-3 py-2 rounded-lg text-[10px] text-gray-600 hover:text-gray-400 hover:bg-gray-800/30 font-mono transition-all">
                🔄 Reset Lab
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Completion Banner */}
        {allCompleted && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="p-6 rounded-xl bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-transparent border border-green-500/30 text-center">
            <span className="text-3xl mb-2 block">🎉</span>
            <h3 className="text-base font-bold text-green-400 mb-1">Lab Complete!</h3>
            <p className="text-xs text-gray-400">You've completed all steps in {activeLab.title}.</p>
            <button onClick={() => setActiveLab(null)}
              className="mt-4 px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-semibold hover:shadow-lg hover:shadow-indigo-500/20 transition-all">
              Browse More Labs →
            </button>
          </motion.div>
        )}

        {/* Objectives */}
        {activeLab.objectives?.length > 0 && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
            <h3 className="text-xs font-semibold text-gray-300 mb-2">🎯 Lab Objectives</h3>
            <ul className="space-y-1">
              {activeLab.objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2 text-[10px] text-gray-400 font-mono">
                  <span className="text-indigo-400">{completedSteps.length > i ? '✅' : '⬜'}</span>
                  {obj}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // Lab Selection View
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🎓 Guided Labs</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Follow step-by-step labs to learn networking fundamentals. Each lab guides you through
          building a network, configuring devices, and testing connectivity.
        </p>
      </div>

      {/* Lab Cards */}
      {labs.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
          <p className="text-sm text-gray-600 font-mono">No labs available. Start the backend server to load lab content.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {labs.map((lab) => {
            const difficultyColor = lab.difficulty === 'beginner' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
              lab.difficulty === 'intermediate' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
              'bg-red-500/10 text-red-400 border-red-500/30';
            return (
              <motion.div key={lab.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-[#1a1a4e] transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{lab.icon}</span>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-mono border ${difficultyColor}`}>
                    {lab.difficulty}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-gray-200 mb-1">{lab.title}</h3>
                <p className="text-[10px] text-gray-500 mb-1">{lab.subtitle}</p>
                <p className="text-[9px] text-gray-600 font-mono mb-3">{lab.description}</p>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[9px] text-gray-600 font-mono">⏱️ {lab.duration_minutes} min</span>
                  <span className="text-[9px] text-gray-600 font-mono">📋 {lab.steps?.length || 0} steps</span>
                </div>
                {lab.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {lab.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded text-[7px] bg-gray-800/50 text-gray-600 font-mono">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                <button onClick={() => handleStartLab(lab)}
                  className="w-full mt-2 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-semibold hover:shadow-lg hover:shadow-indigo-500/20 transition-all opacity-0 group-hover:opacity-100">
                  Start Lab →
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
