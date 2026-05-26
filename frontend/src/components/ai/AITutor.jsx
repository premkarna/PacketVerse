import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import aiApi from '../../services/aiApi';
import AIChatPanel from './AIChatPanel';
import QuizEngine from './QuizEngine';
import AdaptiveQuiz from './AdaptiveQuiz';
import InterviewSimulator from './InterviewSimulator';
import TroubleshootingAssistant from './TroubleshootingAssistant';
import LearningPathDashboard from './LearningPathDashboard';
import ProgressAnalytics from './ProgressAnalytics';

const TABS = [
  { id: 'ask', label: 'AI Tutor', icon: '🤖', color: 'from-cyan-500 to-blue-600', activeClass: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20' },
  { id: 'quiz', label: 'Quizzes', icon: '📝', color: 'from-violet-500 to-purple-600', activeClass: 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/20' },
  { id: 'interview', label: 'Interview', icon: '💼', color: 'from-amber-500 to-orange-600', activeClass: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20' },
  { id: 'troubleshoot', label: 'Troubleshoot', icon: '🔧', color: 'from-rose-500 to-red-600', activeClass: 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/20' },
  { id: 'learn', label: 'Learn Paths', icon: '📚', color: 'from-emerald-500 to-green-600', activeClass: 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/20' },
  { id: 'progress', label: 'Progress', icon: '📊', color: 'from-indigo-500 to-blue-600', activeClass: 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20' },
];

export default function AITutor() {
  const [activeTab, setActiveTab] = useState('ask');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiApi.getOverview().then(res => {
      setOverview(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-mono">Initializing AI Tutor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-transparent to-purple-900/20" />
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold text-white mb-3">
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                AI Networking Tutor
              </span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl">
              Learn networking from beginner to advanced with AI-powered explanations, interactive quizzes,
              interview prep, and troubleshooting guidance.
            </p>
            {overview && (
              <div className="flex flex-wrap gap-4 mt-6">
                <StatBadge icon="📚" label="Topics" value={overview.data?.total_topics || overview.total_topics || 20} />
                <StatBadge icon="📝" label="Quizzes" value={overview.data?.total_quizzes || overview.total_quizzes || 45} />
                <StatBadge icon="💼" label="Questions" value={overview.data?.total_interview_questions || overview.total_interview_questions || 60} />
                <StatBadge icon="🔧" label="Scenarios" value={overview.data?.total_troubleshooting_scenarios || overview.total_troubleshooting_scenarios || 20} />
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? tab.activeClass
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'ask' && <AIChatPanel />}
            {activeTab === 'quiz' && <QuizEngine />}
            {activeTab === 'interview' && <InterviewSimulator />}
            {activeTab === 'troubleshoot' && <TroubleshootingAssistant />}
            {activeTab === 'learn' && <LearningPathDashboard />}
            {activeTab === 'progress' && <ProgressAnalytics />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatBadge({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2">
      <span>{icon}</span>
      <span className="text-gray-400 text-sm">{label}:</span>
      <span className="text-white font-bold">{value}</span>
    </div>
  );
}
