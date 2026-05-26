import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getFailureCategoryColor, getFailureSeverityColor } from '../utils/colors';
import ErrorScenarioCard from './ErrorScenarioCard';
import PacketDropAnimation from './PacketDropAnimation';
import FirewallBlockView from './FirewallBlockView';
import TimeoutSimulation from './TimeoutSimulation';
import CongestionVisualizer from './CongestionVisualizer';

/**
 * FailureVisualizer — Main component for the Failure Simulation tab.
 * Displays all 7 failure categories with interactive browsing,
 * detailed scenario views, and animated visualizations.
 */
export default function FailureVisualizer({ data }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [viewMode, setViewMode] = useState('overview'); // overview, category, scenario, packet-drop

  // Auto-select first category when data loads
  useEffect(() => {
    if (data?.categories?.length && !selectedCategory) {
      setSelectedCategory(data.categories[0]);
    }
  }, [data, selectedCategory]);

  if (!data) return null;

  const categories = data.categories || [];

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setSelectedScenario(null);
    setViewMode('category');
  };

  const handleSelectScenario = (scenario) => {
    setSelectedScenario(scenario);
    setViewMode('scenario');
  };

  const handleBackToCategories = () => {
    setSelectedScenario(null);
    setViewMode('overview');
  };

  const handleBackToCategory = () => {
    setSelectedScenario(null);
    setViewMode('category');
  };

  // Determine which simulation component to use based on scenario
  const renderScenarioSimulation = (scenario) => {
    if (!scenario) return null;
    const catId = selectedCategory?.id || '';

    // Use specialized components for certain scenario types
    if (catId === 'firewall') {
      return <FirewallBlockView data={scenario} />;
    }

    // Use timeout simulation for timeout-related scenarios
    if (scenario.id?.includes('timeout') || scenario.id?.includes('handshake')) {
      return <TimeoutSimulation data={scenario} />;
    }

    // Use congestion visualizer for congestion-related scenarios
    if (scenario.id?.includes('congestion') || scenario.id?.includes('packet_loss')) {
      return <CongestionVisualizer data={scenario} />;
    }

    // Default: use ErrorScenarioCard for detailed educational view
    return <ErrorScenarioCard scenario={scenario} categoryId={catId} defaultExpanded />;
  };

  // Count scenarios by severity
  const severityCounts = {};
  categories.forEach((cat) => {
    (cat.failures || []).forEach((f) => {
      const sev = f.severity || 'warning';
      severityCounts[sev] = (severityCounts[sev] || 0) + 1;
    });
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          Failure <span className="heading-gradient">Simulation</span>
        </h2>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Explore how and why internet communication fails — from DNS outages and TCP timeouts to firewall blocks and backbone failures.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Categories', value: categories.length, icon: '📂', color: 'text-indigo-400' },
          { label: 'Scenarios', value: data.total_failure_scenarios || 0, icon: '🔍', color: 'text-cyan-400' },
          { label: 'Errors', value: severityCounts.error || 0, icon: '❌', color: 'text-red-400' },
          { label: 'Warnings', value: severityCounts.warning || 0, icon: '⚠️', color: 'text-amber-400' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center"
          >
            <span className="text-lg block mb-0.5">{stat.icon}</span>
            <span className={`text-base font-bold font-mono ${stat.color}`}>{stat.value}</span>
            <span className="text-[9px] text-gray-600 block mt-0.5">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Breadcrumb navigation */}
      {viewMode !== 'overview' && (
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          <button onClick={handleBackToCategories} className="text-gray-500 hover:text-indigo-400 transition-colors">
            All Categories
          </button>
          {selectedCategory && (
            <>
              <span className="text-gray-700">/</span>
              <button onClick={handleBackToCategory} className="text-gray-500 hover:text-indigo-400 transition-colors">
                {selectedCategory.name}
              </button>
            </>
          )}
          {selectedScenario && (
            <>
              <span className="text-gray-700">/</span>
              <span className="text-gray-400">{selectedScenario.name}</span>
            </>
          )}
        </div>
      )}

      {/* OVERVIEW: Category grid */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => {
            const catColor = getFailureCategoryColor(cat.id);
            const scenarioCount = cat.failures?.length || 0;
            const warningCount = (cat.failures || []).filter((f) => f.severity === 'warning' || f.severity === 'error' || f.severity === 'critical').length;

            return (
              <motion.button
                key={cat.id}
                onClick={() => handleSelectCategory(cat)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-xl border p-4 text-left cursor-pointer group"
                style={{
                  borderColor: catColor.border,
                  background: `linear-gradient(135deg, ${catColor.bg}, rgba(6,6,18,0.9))`,
                }}
                whileHover={{ scale: 1.02, y: -2 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(600px circle at 50% 50%, ${catColor.border}, transparent)` }} />

                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">{cat.icon}</span>
                    <span className="text-sm font-semibold text-gray-200">{cat.name}</span>
                  </div>

                  <p className="text-[10px] text-gray-500 leading-relaxed mb-3 line-clamp-2">
                    {cat.failures?.[0]?.description || `${scenarioCount} failure scenarios`}
                  </p>

                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-mono"
                      style={{ background: catColor.bg, color: catColor.primary, border: `1px solid ${catColor.border}` }}>
                      {scenarioCount} scenarios
                    </span>
                    {warningCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-red-500/10 text-red-400 border border-red-500/30">
                        {warningCount} issues
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* CATEGORY VIEW: List of scenarios in a category */}
      {viewMode === 'category' && selectedCategory && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          {/* Category header */}
          <div className="flex items-center gap-3">
            <span className="text-2xl">{selectedCategory.icon}</span>
            <div>
              <h3 className="text-base font-semibold text-gray-200">{selectedCategory.name}</h3>
              <p className="text-[10px] text-gray-500">{(selectedCategory.failures || []).length} scenarios</p>
            </div>
          </div>

          {/* Scenario list */}
          <div className="space-y-2">
            {(selectedCategory.failures || []).map((scenario, i) => {
              const sc = getFailureSeverityColor(scenario.severity || 'warning');
              return (
                <motion.button
                  key={scenario.id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => handleSelectScenario(scenario)}
                  className="w-full text-left p-3 rounded-xl border transition-all hover:border-indigo-500/30 group"
                  style={{
                    borderColor: selectedScenario?.id === scenario.id ? sc.border : '#1a1a4e',
                    background: selectedScenario?.id === scenario.id
                      ? `linear-gradient(135deg, ${sc.bg}, rgba(6,6,18,0.9))`
                      : 'rgba(10,10,26,0.8)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{scenario.icon || '🔍'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-gray-300">{scenario.name}</span>
                        <span className="px-1 py-0.5 rounded text-[7px] font-mono"
                          style={{ background: sc.bg, color: sc.primary, border: `1px solid ${sc.border}` }}>
                          {sc.label}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-600 mt-0.5 line-clamp-1">{scenario.description}</p>
                    </div>
                    <span className="text-[10px] text-gray-600 group-hover:text-indigo-400 transition-colors">→</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* SCENARIO VIEW: Detailed scenario + simulation */}
      {viewMode === 'scenario' && selectedScenario && (
        <motion.div
          key={selectedScenario.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {renderScenarioSimulation(selectedScenario)}
        </motion.div>
      )}

      {/* Packet Drop Simulation */}
      {data.packet_drop_simulation && (
        <div className="mt-8">
          <PacketDropAnimation data={data.packet_drop_simulation} />
        </div>
      )}

      {/* Summary */}
      {data.summary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex gap-2 p-3 rounded-lg bg-[#060612] border border-gray-800/50"
        >
          <span className="text-sm flex-shrink-0">💡</span>
          <p className="text-[10px] text-gray-500 leading-relaxed">{data.summary}</p>
        </motion.div>
      )}
    </div>
  );
}
