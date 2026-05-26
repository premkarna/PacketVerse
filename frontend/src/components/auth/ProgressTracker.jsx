// frontend/src/components/auth/ProgressTracker.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getProgress, getProgressSummary } from '../../services/userApi';
import { getToken } from '../../services/authApi';
import { useNavigate } from 'react-router-dom';

export default function ProgressTracker() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { navigate('/login'); return; }
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const [p, s] = await Promise.all([getProgress(), getProgressSummary()]);
      setProgress(p.progress || []);
      setSummary(s);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-cyan-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const topicData = summary?.topic_progress ? Object.entries(summary.topic_progress) : [];

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">📊 Learning Progress</h1>
        <p className="text-gray-400 mb-8">Track your journey through networking concepts.</p>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-cyan-400">{summary?.completion_rate || 0}%</p>
            <p className="text-xs text-gray-400 mt-1">Overall Completion</p>
          </div>
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-green-400">{summary?.completed_records || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Topics Completed</p>
          </div>
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-purple-400">{summary?.total_records || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Total Records</p>
          </div>
          <div className="bg-gray-900/80 rounded-2xl p-5 border border-gray-800">
            <p className="text-2xl font-bold text-yellow-400">{summary?.topics_viewed || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Topics Viewed</p>
          </div>
        </div>

        {/* Topic Progress */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
          <h2 className="text-xl font-semibold mb-6">Topic Breakdown</h2>
          {topicData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No progress recorded yet. Start exploring topics!</p>
          ) : (
            <div className="space-y-5">
              {topicData.map(([topic, data]) => {
                const pct = data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
                return (
                  <motion.div key={topic} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{topic}</span>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>{data.completed}/{data.total} modules</span>
                        <span className={data.best_score >= 80 ? 'text-green-400' : data.best_score >= 50 ? 'text-yellow-400' : 'text-red-400'}>
                          Best: {data.best_score}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${pct >= 80 ? 'bg-green-500' : pct >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      />
                    </div>
                    <p className="text-right text-xs text-gray-500 mt-1">{pct}% complete</p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detailed Records */}
        {progress.length > 0 && (
          <div className="mt-8 bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Detailed Records</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-800">
                    <th className="text-left py-2 px-3">Topic</th>
                    <th className="text-left py-2 px-3">Module</th>
                    <th className="text-center py-2 px-3">Completed</th>
                    <th className="text-center py-2 px-3">Score</th>
                    <th className="text-center py-2 px-3">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.slice(0, 20).map((r) => (
                    <tr key={r.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                      <td className="py-3 px-3">{r.topic}</td>
                      <td className="py-3 px-3 text-gray-400">{r.module || '—'}</td>
                      <td className="py-3 px-3 text-center">{r.completed ? '✅' : '⏳'}</td>
                      <td className="py-3 px-3 text-center">{r.score > 0 ? `${r.score}%` : '—'}</td>
                      <td className="py-3 px-3 text-center text-gray-400">{r.time_spent_minutes || 0}m</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
