import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getDashboard, setLearningMode } from '../../services/educationApi';

/**
 * LearningDashboard — Shows educational progress, recommended topics,
 * category progress, and the suggested learning path.
 */
export default function LearningDashboard({ currentMode, onSelectTopic, onModeChange }) {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboard(currentMode);
  }, [currentMode]);

  const loadDashboard = async (mode) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getDashboard(mode);
      setDashboard(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = async (mode) => {
    try {
      const data = await setLearningMode(mode);
      setDashboard(data);
      onModeChange?.(mode);
    } catch {
      // Fallback
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full mx-auto mb-3"
          />
          <p className="text-xs text-gray-600 font-mono">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-red-400 font-mono">{error}</p>
        <button
          onClick={() => loadDashboard(currentMode)}
          className="mt-3 px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const modes = [
    { id: 'beginner', label: 'Beginner', icon: '🌱' },
    { id: 'intermediate', label: 'Intermediate', icon: '🌿' },
    { id: 'advanced', label: 'Advanced', icon: '🌳' },
  ];

  const categoryIcons = {
    introduction: '🚀', 'physical-layer': '⚡', 'data-link-layer': '🔗',
    'network-layer': '🌐', 'transport-layer': '📦', 'application-layer': '💻',
    routing: '🗺️', security: '🔒', troubleshooting: '🔧', labs: '🧪', quizzes: '📝',
  };

  const categoryNames = {
    introduction: 'Introduction', 'physical-layer': 'Physical Layer',
    'data-link-layer': 'Data Link Layer', 'network-layer': 'Network Layer',
    'transport-layer': 'Transport Layer', 'application-layer': 'Application Layer',
    routing: 'Routing', security: 'Security', troubleshooting: 'Troubleshooting',
    labs: 'Labs', quizzes: 'Quizzes',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-white mb-1">
          Learning <span className="heading-gradient">Dashboard</span>
        </h1>
        <p className="text-sm text-gray-500">Track your networking education journey</p>
      </motion.div>

      {/* Learning Mode Selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <h3 className="text-xs font-semibold text-gray-400 mb-3 font-mono uppercase tracking-wider">Learning Mode</h3>
        <div className="flex gap-2">
          {modes.map((mode) => {
            const isActive = dashboard.current_mode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => handleModeChange(mode.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'bg-[#060612] text-gray-600 border border-[#1a1a4e]/40 hover:text-gray-400 hover:border-gray-700/50'
                }`}
              >
                <span>{mode.icon}</span>
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3"
      >
        {[
          { label: 'Total Topics', value: dashboard.total_topics, icon: '📚' },
          { label: 'Completed', value: `${dashboard.progress_percentage.toFixed(0)}%`, icon: '✅' },
          { label: 'Current Mode', value: dashboard.current_mode, icon: '🎯' },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className="p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center"
          >
            <span className="text-lg block mb-1">{stat.icon}</span>
            <span className="text-lg font-bold font-mono text-white block">{stat.value}</span>
            <span className="text-[9px] font-mono text-gray-600">{stat.label}</span>
          </div>
        ))}
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-gray-400 font-mono uppercase tracking-wider">Overall Progress</h3>
          <span className="text-[10px] font-mono text-gray-600">
            {dashboard.topics_explored}/{dashboard.total_topics} explored
          </span>
        </div>
        <div className="h-2 rounded-full bg-[#060612] border border-[#1a1a4e]/40 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${dashboard.progress_percentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500"
          />
        </div>
      </motion.div>

      {/* Category Progress */}
      {Object.keys(dashboard.category_progress || {}).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
        >
          <h3 className="text-xs font-semibold text-gray-400 mb-3 font-mono uppercase tracking-wider">Categories</h3>
          <div className="space-y-2">
            {Object.entries(dashboard.category_progress).slice(0, 8).map(([catId, progress]) => (
              <div key={catId} className="flex items-center gap-3">
                <span className="text-sm">{categoryIcons[catId] || '📚'}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-mono text-gray-400 truncate">{categoryNames[catId] || catId}</span>
                    <span className="text-[9px] font-mono text-gray-600">{progress.toFixed(0)}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-[#060612] border border-[#1a1a4e]/30 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                      className="h-full rounded-full bg-indigo-500/60"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recommended Topics */}
      {dashboard.recommended_topics?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <h3 className="text-xs font-semibold text-gray-400 mb-3 font-mono uppercase tracking-wider">Recommended for You</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dashboard.recommended_topics.map((topic, i) => (
              <button
                key={topic.id}
                onClick={() => onSelectTopic?.(topic.id)}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60
                           hover:border-indigo-500/30 transition-all text-left group"
              >
                <span className="text-lg">{topic.icon || '📖'}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-medium text-gray-200 group-hover:text-white transition-colors block truncate">
                    {topic.title}
                  </span>
                  <span className="text-[9px] font-mono text-gray-600">
                    {topic.estimated_read_time_minutes} min
                  </span>
                </div>
                <span className="text-gray-700 group-hover:text-indigo-400 transition-colors text-xs">→</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Learning Path */}
      {dashboard.learning_path?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
        >
          <h3 className="text-xs font-semibold text-gray-400 mb-3 font-mono uppercase tracking-wider">Learning Path</h3>
          <div className="relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-indigo-500 to-cyan-500/30" />
            <div className="space-y-3">
              {dashboard.learning_path.slice(0, 10).map((topicId, i) => (
                <button
                  key={topicId}
                  onClick={() => onSelectTopic?.(topicId)}
                  className="relative flex items-center gap-3 pl-6 group"
                >
                  <div className={`absolute left-0 w-[15px] h-[15px] rounded-full border-2 flex items-center justify-center
                    ${i === 0
                      ? 'bg-indigo-500/30 border-indigo-400'
                      : 'bg-[#060612] border-[#1a1a4e]/60 group-hover:border-indigo-500/50'
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-indigo-400' : 'bg-gray-700 group-hover:bg-indigo-400/50'}`} />
                  </div>
                  <span className="text-[9px] font-mono text-gray-700 w-5 flex-shrink-0">{i + 1}</span>
                  <span className="text-xs text-gray-400 group-hover:text-gray-200 transition-colors truncate">
                    {topicId.replace(/-/g, ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Recent topics */}
      {dashboard.recent_topics?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
        >
          <h3 className="text-xs font-semibold text-gray-400 mb-3 font-mono uppercase tracking-wider">Recent Topics</h3>
          <div className="flex gap-2 flex-wrap">
            {dashboard.recent_topics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => onSelectTopic?.(topic.id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40
                           hover:border-indigo-500/30 transition-all text-[10px] font-mono text-gray-500 hover:text-gray-300"
              >
                <span>{topic.icon || '📖'}</span>
                <span>{topic.title}</span>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
