import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getLearningPaths,
  getRecommendations,
  getMasteryMap,
  getAdaptiveSession,
} from '../../services/aiApi';

const LEVEL_BADGES = {
  beginner: { label: 'Beginner', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  intermediate: { label: 'Intermediate', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  advanced: { label: 'Advanced', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  ccna: { label: 'CCNA Prep', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  interview: { label: 'Interview Prep', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
};

const TOPIC_ICONS = {
  'Physical Layer': '⚡',
  'Data Link Layer': '🔗',
  'Network Layer': '🌐',
  'Transport Layer': '🚚',
  'Application Layer': '📱',
  'Routing': '🗺️',
  'Switching': '🔀',
  'DNS': '📋',
  'HTTP/HTTPS': '🌍',
  'TLS': '🔒',
  'Subnetting': '🧮',
  'TCP/IP': '📦',
};

export default function LearningPathDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('paths');
  const [selectedPath, setSelectedPath] = useState(null);
  const [sessionState, setSessionState] = useState({
    currentConcept: null,
    sessionData: null,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pathsRes, masteryRes] = await Promise.all([
        getLearningPaths(),
        getMasteryMap(),
      ]);
      setData({ paths: pathsRes.data, mastery: masteryRes.data });
      if (pathsRes.data?.length > 0) {
        setSelectedPath(pathsRes.data[0]);
      }
    } catch (err) {
      console.error('Failed to load learning data:', err);
      setData({ paths: [], mastery: null });
    }
    setLoading(false);
  };

  const handleStartAdaptive = async (concept) => {
    try {
      const res = await getAdaptiveSession(concept);
      setSessionState({ currentConcept: concept, sessionData: res.data });
    } catch (err) {
      console.error('Failed to start adaptive session:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              📚 Learning Path Dashboard
            </h2>
            <p className="text-gray-400">
              Track your progress, discover recommended topics, and follow personalized learning paths
            </p>
          </div>
          <div className="flex items-center gap-2 bg-gray-700/30 rounded-lg px-3 py-1.5">
            <span className="text-sm text-gray-400">Mastery:</span>
            <span className="text-lg font-bold text-purple-400">
              {data?.mastery?.overall_percentage || 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-gray-800/30 rounded-xl p-1.5 border border-gray-700/30">
        {[
          { id: 'paths', label: '📋 Learning Paths' },
          { id: 'mastery', label: '🎯 Mastery Map' },
          { id: 'recommendations', label: '💡 Recommendations' },
          { id: 'adaptive', label: '🧠 Adaptive Session' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-purple-600/30 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:text-gray-300 hover:bg-gray-700/30'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'paths' && (
          <motion.div
            key="paths"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Path List */}
            <div className="lg:col-span-1 space-y-3">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Available Paths
              </h3>
              {data?.paths?.map((path, idx) => (
                <motion.button
                  key={path.id || idx}
                  onClick={() => setSelectedPath(path)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedPath?.id === path.id
                      ? 'bg-purple-600/20 border-purple-500/40'
                      : 'bg-gray-800/40 border-gray-700/30 hover:border-gray-600/50'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{path.icon || '📚'}</span>
                    <div>
                      <div className="text-white font-medium">{path.title}</div>
                      <div className="text-xs text-gray-400">
                        {path.modules?.length || 0} modules
                      </div>
                    </div>
                  </div>
                  {selectedPath?.id === path.id && (
                    <div className="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${path.progress || 0}%` }}
                      />
                    </div>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Path Detail */}
            <div className="lg:col-span-2 space-y-4">
              {selectedPath ? (
                <>
                  <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-3xl">{selectedPath.icon || '📚'}</span>
                      <div>
                        <h3 className="text-xl font-bold text-white">
                          {selectedPath.title}
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">
                          {selectedPath.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span>🎯 {selectedPath.difficulty || 'Beginner'}</span>
                      <span>⏱️ {selectedPath.estimated_hours || 'N/A'} hours</span>
                    </div>
                  </div>

                  {/* Modules */}
                  <div className="space-y-3">
                    {selectedPath.modules?.map((module, idx) => (
                      <motion.div
                        key={module.id || idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-gray-800/30 rounded-xl border border-gray-700/30 p-4 hover:border-gray-600/50 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-600/20 text-purple-400 text-sm font-bold">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="text-white font-medium">{module.title}</div>
                              <div className="text-xs text-gray-500">{module.topic}</div>
                            </div>
                          </div>
                          {module.completed && (
                            <span className="text-green-400">✅</span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm ml-11">{module.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-64 text-gray-500">
                  Select a learning path to view its modules
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'mastery' && (
          <motion.div
            key="mastery"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Overall Mastery', value: `${data?.mastery?.overall_percentage || 0}%`, color: 'purple' },
                { label: 'Topics Mastered', value: data?.mastery?.mastered_topics || 0, color: 'green' },
                { label: 'Topics in Progress', value: data?.mastery?.topics_in_progress || 0, color: 'yellow' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-4"
                >
                  <div className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</div>
                  <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Topic Mastery Bars */}
            <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Topic Mastery Breakdown
              </h3>
              <div className="space-y-4">
                {data?.mastery?.topics?.map((topic, idx) => (
                  <div key={topic.name || idx}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span>{TOPIC_ICONS[topic.name] || '📘'}</span>
                        <span className="text-white text-sm">{topic.name}</span>
                      </div>
                      <span className="text-sm text-gray-400">{topic.percentage}%</span>
                    </div>
                    <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          topic.percentage >= 80
                            ? 'bg-green-500'
                            : topic.percentage >= 50
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${topic.percentage}%` }}
                        transition={{ duration: 1, delay: idx * 0.1 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'recommendations' && (
          <motion.div
            key="recommendations"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <RecommendationsView />
          </motion.div>
        )}

        {activeTab === 'adaptive' && (
          <motion.div
            key="adaptive"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <AdaptiveSessionView
              sessionState={sessionState}
              onStartAdaptive={handleStartAdaptive}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecommendationsView() {
  const [recs, setRecs] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecommendations()
      .then((res) => setRecs(res.data))
      .catch(() => {
        setRecs({
          next_topics: [
            { name: 'Subnetting', priority: 'high', reason: 'Builds on IP addressing' },
            { name: 'OSPF Routing', priority: 'medium', reason: 'Advanced routing protocol' },
            { name: 'VLANs', priority: 'high', reason: 'Core switching concept' },
          ],
          weak_areas: ['Transport Layer', 'DNS Details'],
          suggested_exercises: ['Practice subnetting', 'Build a small network topology'],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12 text-gray-400">Loading recommendations...</div>;

  return (
    <div className="space-y-6">
      {/* Next Topics */}
      <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          📌 Recommended Next Topics
        </h3>
        <div className="space-y-3">
          {recs?.next_topics?.map((topic, idx) => (
            <motion.div
              key={topic.name || idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center justify-between p-3 bg-gray-700/20 rounded-lg border border-gray-700/30"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{TOPIC_ICONS[topic.name] || '📘'}</span>
                <div>
                  <div className="text-white font-medium">{topic.name}</div>
                  <div className="text-xs text-gray-400">{topic.reason}</div>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                topic.priority === 'high'
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {topic.priority}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Weak Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            ⚠️ Weak Areas
          </h3>
          <div className="space-y-2">
            {recs?.weak_areas?.map((area, idx) => (
              <div key={idx} className="flex items-center gap-2 text-gray-300">
                <span className="text-red-400">•</span>
                {area}
              </div>
            ))}
          </div>
        </div>
        <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
            💪 Suggested Exercises
          </h3>
          <div className="space-y-2">
            {recs?.suggested_exercises?.map((ex, idx) => (
              <div key={idx} className="flex items-center gap-2 text-gray-300">
                <span className="text-green-400">✦</span>
                {ex}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdaptiveSessionView({ sessionState, onStartAdaptive }) {
  const concepts = [
    'Physical Layer', 'Data Link Layer', 'Network Layer',
    'Transport Layer', 'Application Layer', 'Routing',
    'Switching', 'Subnetting',
  ];

  const colorClass = sessionState.currentConcept
    ? 'bg-purple-600/30 border-purple-500/50 text-purple-300'
    : 'bg-gray-700/30 border-gray-700/50 text-gray-300 hover:border-purple-500/30';

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
        <h3 className="text-lg font-bold text-white mb-2">
          🧠 Adaptive Learning Session
        </h3>
        <p className="text-gray-400 text-sm mb-6">
          Choose a concept for an AI-adaptive session that adjusts to your knowledge level
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {concepts.map((concept) => (
            <motion.button
              key={concept}
              onClick={() => onStartAdaptive(concept)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-4 rounded-xl border text-center transition-all ${
                sessionState.currentConcept === concept
                  ? 'bg-purple-600/30 border-purple-500/50 text-purple-300'
                  : 'bg-gray-700/30 border-gray-700/50 text-gray-300 hover:border-purple-500/30'
              }`}
            >
              <span className="text-2xl block mb-1">
                {TOPIC_ICONS[concept] || '📘'}
              </span>
              <span className="text-sm">{concept}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {sessionState.sessionData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/40 rounded-xl border border-purple-500/30 p-6"
        >
          <h4 className="text-lg font-bold text-purple-300 mb-4">
            🔄 Adaptive Session: {sessionState.currentConcept}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-700/20 rounded-lg p-4">
              <div className="text-sm text-gray-400 mb-2">Current Level</div>
              <div className="text-white font-medium capitalize">
                {sessionState.sessionData.current_level || 'Beginner'}
              </div>
            </div>
            <div className="bg-gray-700/20 rounded-lg p-4">
              <div className="text-sm text-gray-400 mb-2">Recommended Difficulty</div>
              <div className="text-white font-medium capitalize">
                {sessionState.sessionData.recommended_difficulty || 'Easy'}
              </div>
            </div>
            {sessionState.sessionData.mastered_topics?.length > 0 && (
              <div className="bg-gray-700/20 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-2">Mastered Topics</div>
                <div className="space-y-1">
                  {sessionState.sessionData.mastered_topics.map((t, i) => (
                    <div key={i} className="text-green-400 text-sm">✓ {t}</div>
                  ))}
                </div>
              </div>
            )}
            {sessionState.sessionData.struggling_topics?.length > 0 && (
              <div className="bg-gray-700/20 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-2">Need Review</div>
                <div className="space-y-1">
                  {sessionState.sessionData.struggling_topics.map((t, i) => (
                    <div key={i} className="text-yellow-400 text-sm">⚠ {t}</div>
                  ))}
                </div>
              </div>
            )}
            {sessionState.sessionData.session_id && (
              <div className="md:col-span-2 bg-gray-700/20 rounded-lg p-3">
                <div className="text-xs text-gray-500">Session ID: {sessionState.sessionData.session_id}</div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
