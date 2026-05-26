import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const WEEKS = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'];
const MOCK_DATA = {
  quizzes_taken: 24,
  avg_score: 78,
  study_time: '12h 45m',
  topics_covered: 14,
  weekly_scores: [65, 70, 72, 78, 82, 79, 85, 88],
  topic_distribution: [
    { topic: 'Physical Layer', quizzes: 4, avg_score: 85 },
    { topic: 'Data Link Layer', quizzes: 3, avg_score: 72 },
    { topic: 'Network Layer', quizzes: 5, avg_score: 80 },
    { topic: 'Transport Layer', quizzes: 4, avg_score: 75 },
    { topic: 'Application Layer', quizzes: 3, avg_score: 82 },
    { topic: 'Routing', quizzes: 3, avg_score: 70 },
    { topic: 'Switching', quizzes: 2, avg_score: 78 },
  ],
  strengths: ['Physical Layer', 'Application Layer'],
  weak_areas: ['Routing', 'Data Link Layer'],
  streak: 7,
  last_active: '2 hours ago',
};

const StatCard = ({ icon, label, value, sub, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-gray-800/40 backdrop-blur-sm rounded-xl border border-gray-700/30 p-4"
  >
    <div className="flex items-center gap-3 mb-2">
      <span className="text-2xl">{icon}</span>
      <span className="text-sm text-gray-400">{label}</span>
    </div>
    <div className={`text-2xl font-bold text-${color || 'purple'}-400`}>{value}</div>
    {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
  </motion.div>
);

export default function ProgressAnalytics() {
  const [data] = useState(MOCK_DATA);
  const [selectedMetric, setSelectedMetric] = useState('score');
  const [animatedValues, setAnimatedValues] = useState({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValues({
        score: data.avg_score,
        quizzes: data.quizzes_taken,
        topics: data.topics_covered,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [data]);

  if (!data) {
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
              📊 Progress Analytics
            </h2>
            <p className="text-gray-400">
              Track your learning journey with detailed performance metrics
            </p>
          </div>
          <div className="flex items-center gap-2 bg-gray-700/30 rounded-lg px-3 py-1.5">
            <span className="text-yellow-400">🔥</span>
            <span className="text-white font-bold">{data.streak}</span>
            <span className="text-sm text-gray-400">day streak</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="📝" label="Quizzes Taken" value={data.quizzes_taken} sub="Total completed" />
        <StatCard icon="🎯" label="Avg Score" value={`${data.avg_score}%`} color="green" sub="Overall average" />
        <StatCard icon="⏱️" label="Study Time" value={data.study_time} sub="Total duration" />
        <StatCard icon="📚" label="Topics" value={data.topics_covered} sub="Covered" />
      </div>

      {/* Weekly Performance Chart */}
      <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">📈 Weekly Performance</h3>
          <div className="flex gap-2">
            {['score', 'progress'].map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMetric(m)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedMetric === m
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/30'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                {m === 'score' ? 'Score' : 'Progress'}
              </button>
            ))}
          </div>
        </div>
        <div className="relative h-48">
          <svg viewBox="0 0 800 200" className="w-full h-full">
            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map((val, i) => (
              <line
                key={i}
                x1="0"
                y1={200 - (val / 100) * 180}
                x2="800"
                y2={200 - (val / 100) * 180}
                stroke="#374151"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            ))}
            {/* Area gradient */}
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Area fill */}
            <motion.path
              initial={{ d: `M 0,200 L 800,200` }}
              animate={{
                d: `M ${data.weekly_scores.map((s, i) => `${(i / (data.weekly_scores.length - 1)) * 800},${200 - (s / 100) * 180}`).join(' L ')} L 800,200 L 0,200 Z`,
              }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              fill="url(#areaGrad)"
            />
            {/* Line */}
            <motion.path
              initial={{ d: `M 0,200 L 800,200` }}
              animate={{
                d: data.weekly_scores.map((s, i) =>
                  `${i === 0 ? 'M' : 'L'} ${(i / (data.weekly_scores.length - 1)) * 800},${200 - (s / 100) * 180}`
                ).join(' '),
              }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Points */}
            {data.weekly_scores.map((score, i) => (
              <motion.g key={i}>
                <circle
                  cx={(i / (data.weekly_scores.length - 1)) * 800}
                  cy={200 - (score / 100) * 180}
                  r="5"
                  fill="#8b5cf6"
                  stroke="#1f2937"
                  strokeWidth="2"
                />
                <text
                  x={(i / (data.weekly_scores.length - 1)) * 800}
                  y={200 - (score / 100) * 180 - 12}
                  textAnchor="middle"
                  fill="#9ca3af"
                  fontSize="11"
                >
                  {score}%
                </text>
              </motion.g>
            ))}
            {/* X-axis labels */}
            {WEEKS.map((week, i) => (
              <text
                key={i}
                x={(i / (WEEKS.length - 1)) * 800}
                y="195"
                textAnchor="middle"
                fill="#6b7280"
                fontSize="10"
              >
                {week}
              </text>
            ))}
          </svg>
        </div>
      </div>

      {/* Topic Distribution + Strengths/Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Topic Distribution */}
        <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
          <h3 className="text-lg font-bold text-white mb-4">📊 Topic Distribution</h3>
          <div className="space-y-3">
            {data.topic_distribution.map((item, idx) => (
              <div key={item.topic}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-300">{item.topic}</span>
                  <span className="text-xs text-gray-400">
                    {item.quizzes} quizzes · {item.avg_score}%
                  </span>
                </div>
                <div className="flex gap-1.5 h-2">
                  <div className="flex-1 bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-purple-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.quizzes / Math.max(...data.topic_distribution.map(t => t.quizzes))) * 100}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                    />
                  </div>
                  <div className="w-16 bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        item.avg_score >= 80 ? 'bg-green-500' : item.avg_score >= 65 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.avg_score}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="space-y-4">
          <div className="bg-gray-800/40 rounded-xl border border-green-500/20 p-6">
            <h3 className="text-lg font-bold text-green-400 mb-4">💪 Strengths</h3>
            <div className="space-y-2">
              {data.strengths.map((s) => (
                <div key={s} className="flex items-center gap-2 text-gray-300">
                  <span className="text-green-400">✓</span>
                  {s}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gray-800/40 rounded-xl border border-red-500/20 p-6">
            <h3 className="text-lg font-bold text-red-400 mb-4">⚠️ Areas to Improve</h3>
            <div className="space-y-2">
              {data.weak_areas.map((w) => (
                <div key={w} className="flex items-center gap-2 text-gray-300">
                  <span className="text-red-400">✗</span>
                  {w}
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-gray-400">
              💡 Focus on these topics with targeted quizzes and guided labs
            </p>
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-gray-800/40 rounded-xl border border-gray-700/30 p-6">
        <h3 className="text-lg font-bold text-white mb-4">🕐 Recent Activity</h3>
        <div className="text-sm text-gray-400">
          Last active: <span className="text-gray-300">{data.last_active}</span>
          <span className="mx-2">·</span>
          Current streak: <span className="text-yellow-400 font-bold">{data.streak} days</span>
        </div>
      </div>
    </div>
  );
}
