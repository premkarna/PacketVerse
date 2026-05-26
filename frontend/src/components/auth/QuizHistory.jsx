// frontend/src/components/auth/QuizHistory.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getQuizHistory, getQuizAnalytics } from '../../services/userApi';
import { getToken } from '../../services/authApi';
import { useNavigate } from 'react-router-dom';

export default function QuizHistory() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { navigate('/login'); return; }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [h, a] = await Promise.all([getQuizHistory(), getQuizAnalytics()]);
      setHistory(h.history || []);
      setAnalytics(a);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-cyan-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const { topic_breakdown = {}, difficulty_breakdown = {} } = analytics || {};

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">🧠 Quiz History</h1>
        <p className="text-gray-400 mb-8">Track your quiz performance across all topics.</p>

        {/* Analytics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-cyan-400">{analytics?.total_attempts || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Total Attempts</p>
          </div>
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-green-400">{analytics?.average_score || 0}%</p>
            <p className="text-xs text-gray-400 mt-1">Average Score</p>
          </div>
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-yellow-400">{analytics?.best_score || 0}%</p>
            <p className="text-xs text-gray-400 mt-1">Best Score</p>
          </div>
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-purple-400">{analytics?.total_questions_answered || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Questions Answered</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Topic Breakdown */}
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
            <h2 className="text-lg font-semibold mb-4">📊 By Topic</h2>
            {Object.keys(topic_breakdown).length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-6">No quiz data yet.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(topic_breakdown).map(([topic, data]) => (
                  <div key={topic}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{topic}</span>
                      <span className={`font-medium ${data.avg_score >= 80 ? 'text-green-400' : data.avg_score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {data.avg_score}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className={`h-2 rounded-full ${data.avg_score >= 80 ? 'bg-green-500' : data.avg_score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${data.avg_score}%` }} />
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{data.attempts} attempts</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Difficulty Breakdown */}
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
            <h2 className="text-lg font-semibold mb-4">🎯 By Difficulty</h2>
            {Object.keys(difficulty_breakdown).length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-6">No quiz data yet.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(difficulty_breakdown).map(([diff, data]) => (
                  <div key={diff} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span className="capitalize text-sm">{diff}</span>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${data.avg_score >= 80 ? 'text-green-400' : data.avg_score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {data.avg_score}%
                      </p>
                      <p className="text-xs text-gray-500">{data.attempts} attempts</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Attempt History */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-4">📝 Attempt History</h2>
          {history.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">No quiz attempts yet.</p>
          ) : (
            <div className="space-y-2">
              {history.map((h, i) => (
                <motion.div key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="flex items-center justify-between p-3 bg-gray-800/30 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      h.score >= 80 ? 'bg-green-500/20 text-green-400' : h.score >= 50 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {h.score}%
                    </span>
                    <div>
                      <p className="text-sm">{h.topic}</p>
                      <p className="text-xs text-gray-500">{h.correct_answers}/{h.total_questions} correct · {h.difficulty}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{h.completed_at ? new Date(h.completed_at).toLocaleDateString() : ''}</span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
