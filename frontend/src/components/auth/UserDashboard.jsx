// frontend/src/components/auth/UserDashboard.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getDashboard } from '../../services/userApi';
import { getToken } from '../../services/authApi';
import { useNavigate, Link } from 'react-router-dom';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      navigate('/login');
      return;
    }
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await getDashboard();
      setData(res);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">Could not load dashboard data.</p>
      </div>
    );
  }

  const { profile, progress_summary, recent_activity, weak_topics, quiz_analytics, bookmarks, learning_patterns } = data;
  const user = profile?.user || {};
  const stats = profile?.stats || {};

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {user.username || 'Captain'} 👋</h1>
          <p className="text-gray-400 mt-1">Your learning dashboard — track progress, review weak areas, and continue learning.</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Topics Completed" value={`${stats.completed_topics || 0}/${stats.total_topics || 0}`} icon="📚" color="cyan" />
          <StatCard label="Completion Rate" value={`${stats.completion_rate || 0}%`} icon="🎯" color="green" />
          <StatCard label="Quizzes Taken" value={stats.total_quizzes || 0} icon="🧠" color="purple" />
          <StatCard label="Avg Quiz Score" value={`${stats.average_quiz_score || 0}%`} icon="⭐" color="yellow" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">📋 Recent Activity</h2>
            {recent_activity?.length > 0 ? (
              <div className="space-y-3">
                {recent_activity.map((act, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <div>
                      <p className="text-sm font-medium">{act.topic} — {act.module}</p>
                      <p className="text-xs text-gray-500">{act.action} | Score: {act.score}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${act.action === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
                      {act.action}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No activity yet. Start learning!</p>
            )}
          </div>

          {/* Weak Topics / Learning Patterns */}
          <div className="space-y-6">
            <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4">⚠️ Weak Areas</h2>
              {weak_topics?.length > 0 ? (
                <div className="space-y-2">
                  {weak_topics.map((w, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-red-500/10 rounded-lg">
                      <span className="text-sm">{w.topic}</span>
                      <span className="text-xs text-red-400">{w.score}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-4">No weak areas detected!</p>
              )}
            </div>

            <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4">🧠 Learning Style</h2>
              <p className="text-sm text-gray-400">Preferred mode: <span className="text-cyan-400 font-medium capitalize">{learning_patterns?.preferred_mode || 'beginner'}</span></p>
              <p className="text-sm text-gray-400 mt-2">Total interactions: {learning_patterns?.total_interactions || 0}</p>
              {learning_patterns?.topics_explored?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-2">Topics explored:</p>
                  <div className="flex flex-wrap gap-1">
                    {learning_patterns.topics_explored.slice(0, 5).map((t, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-800 rounded-lg text-xs text-gray-300">{t}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/learn" className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl font-medium hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20">
            📚 Continue Learning
          </Link>
          <Link to="/ai-tutor" className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-medium hover:from-purple-500 hover:to-pink-500 transition-all shadow-lg shadow-purple-500/20">
            🤖 Ask AI Tutor
          </Link>
          <Link to="/lab" className="px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 rounded-xl font-medium hover:from-green-500 hover:to-teal-500 transition-all shadow-lg shadow-green-500/20">
            🔬 Open Lab
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  const gradients = { cyan: 'from-cyan-500/20 to-blue-500/10', green: 'from-green-500/20 to-emerald-500/10', purple: 'from-purple-500/20 to-pink-500/10', yellow: 'from-yellow-500/20 to-orange-500/10' };
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      className={`bg-gradient-to-br ${gradients[color] || gradients.cyan} rounded-2xl p-5 border border-gray-800 backdrop-blur-sm`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{label}</p>
    </motion.div>
  );
}
