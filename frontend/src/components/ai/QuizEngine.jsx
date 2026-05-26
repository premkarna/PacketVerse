import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import aiApi from '../../services/aiApi';

const DIFFICULTIES = [
  { id: null, label: 'All', icon: '🎯' },
  { id: 'easy', label: 'Easy', icon: '🌱', color: 'text-emerald-400' },
  { id: 'medium', label: 'Medium', icon: '📈', color: 'text-amber-400' },
  { id: 'hard', label: 'Hard', icon: '🚀', color: 'text-rose-400' },
];

export default function QuizEngine() {
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [difficulty, setDifficulty] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    aiApi.getQuizTopics().then(res => {
      const data = res.data?.topics || res.data?.data?.topics || [];
      setTopics(data);
    }).catch(() => {});
  }, []);

  const startQuiz = async (topicId, diff) => {
    setLoading(true);
    setSelectedTopic(topicId);
    setDifficulty(diff);
    setResult(null);
    setAnswers({});
    setCurrentQ(0);
    try {
      const res = await aiApi.getQuizByTopic(topicId, diff, 5);
      setQuiz(res.data);
    } catch (err) {
      // Fallback: use mock quiz
      setQuiz({ quiz_id: 'mock', title: 'Topic Quiz', questions: [], total_questions: 0 });
    }
    setLoading(false);
  };

  const handleAnswer = (questionId, selected) => {
    setAnswers(prev => ({ ...prev, [questionId]: selected }));
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitting(true);
    const answerList = quiz.questions.map(q => ({
      question_id: q.id,
      selected_answer: answers[q.id] || '',
      is_correct: (answers[q.id] || '').toLowerCase() === (q.correct_answer || '').toLowerCase(),
      time_taken_seconds: 0
    }));

    try {
      const res = await aiApi.gradeQuiz(quiz.quiz_id, answerList, quiz.questions);
      setResult(res.data);
    } catch (err) {
      // Fallback grading
      const correct = answerList.filter(a => a.is_correct).length;
      setResult({
        quiz_id: quiz.quiz_id,
        score: correct,
        total: quiz.questions.length,
        percentage: Math.round((correct / quiz.questions.length) * 100),
        correct_answers: correct,
        wrong_answers: quiz.questions.length - correct,
        weak_topics: [],
        strong_topics: [],
        recommendations: []
      });
    }
    setSubmitting(false);
  };

  const handleMixedQuiz = async (level = 'beginner') => {
    setLoading(true);
    setSelectedTopic('mixed');
    setResult(null);
    setAnswers({});
    setCurrentQ(0);
    try {
      const res = await aiApi.getMixedQuiz(level, 5);
      setQuiz(res.data);
    } catch (err) {
      setQuiz(null);
    }
    setLoading(false);
  };

  if (!selectedTopic) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">📝 Quiz Topics</h2>
          <div className="flex gap-2">
            {['beginner', 'intermediate', 'advanced'].map(level => (
              <button key={level} onClick={() => handleMixedQuiz(level)}
                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300 hover:bg-cyan-600/20 transition-all">
                {level.charAt(0).toUpperCase() + level.slice(1)} Mix
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {topics.filter(t => t.count > 0).map(topic => (
            <button key={topic.id} onClick={() => startQuiz(topic.id, difficulty)}
              className="bg-[#0d0d24] border border-white/10 rounded-xl p-4 text-left hover:border-cyan-500/30 transition-all group">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{topic.icon}</span>
                <span className="text-white font-medium text-sm">{topic.name}</span>
              </div>
              <p className="text-xs text-gray-500">{topic.count} questions</p>
              <div className="flex gap-1 mt-2">
                {DIFFICULTIES.filter(d => d.id).map(d => (
                  <span key={d.id} className={`text-[10px] px-1.5 py-0.5 rounded ${d.color} bg-white/5`}>{d.id}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (result) {
    const pct = result.percentage || 0;
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0d0d24] border border-white/10 rounded-2xl p-8 text-center">
          <div className="text-6xl mb-4">{pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚'}</div>
          <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
          <div className="relative w-32 h-32 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
              <circle cx="50" cy="50" r="40" fill="none" stroke={pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444'} strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 40}`} strokeDashoffset={`${2 * Math.PI * 40 * (1 - pct / 100)}`}
                strokeLinecap="round" className="transition-all duration-1000" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-white">{pct}%</span>
            </div>
          </div>
          <p className="text-gray-400 mb-2">{result.correct_answers} / {result.total} correct</p>
          {result.weak_topics?.length > 0 && (
            <p className="text-rose-400 text-sm mb-4">Focus on: {result.weak_topics.join(', ')}</p>
          )}
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setSelectedTopic(null); setResult(null); setQuiz(null); }}
              className="px-5 py-2 bg-white/10 text-white rounded-xl text-sm hover:bg-white/20 transition-colors">
              Back to Topics
            </button>
            <button onClick={() => { setResult(null); setAnswers({}); setCurrentQ(0); }}
              className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl text-sm hover:from-cyan-500 hover:to-blue-500 transition-all">
              Retry
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Generating quiz...</p>
        </div>
      </div>
    );
  }

  const question = quiz?.questions?.[currentQ];
  const selected = answers[question?.id] || '';
  const isLast = currentQ === (quiz?.questions?.length || 0) - 1;
  const allAnswered = quiz?.questions?.every(q => answers[q.id]);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="flex items-center gap-3 mb-6">
        {quiz?.questions?.map((q, i) => (
          <div key={i} className={`flex-1 h-1.5 rounded-full transition-colors ${
            i === currentQ ? 'bg-cyan-400' : answers[q.id] ? 'bg-emerald-500' : 'bg-white/10'
          }`} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {question && (
          <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="bg-[#0d0d24] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">{question.difficulty}</span>
              <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">{question.type}</span>
              <span className="text-xs text-gray-500 ml-auto">Q{currentQ + 1}/{quiz?.questions?.length}</span>
            </div>
            <h3 className="text-white text-lg font-medium mb-6">{question.question}</h3>
            <div className="space-y-3">
              {question.options?.map((opt, i) => (
                <button key={i} onClick={() => handleAnswer(question.id, opt)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                    selected === opt
                      ? 'border-cyan-500 bg-cyan-600/20 text-cyan-300'
                      : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
                  }`}>
                  <div className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs ${
                      selected === opt ? 'border-cyan-500 bg-cyan-600 text-white' : 'border-white/20 text-transparent'
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span>{opt}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button onClick={() => setCurrentQ(p => Math.max(0, p - 1))} disabled={currentQ === 0}
          className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-300 hover:bg-white/10 disabled:opacity-30 transition-all">
          ← Previous
        </button>
        {isLast ? (
          <button onClick={handleSubmit} disabled={submitting || !allAnswered}
            className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl text-sm font-medium hover:from-emerald-500 hover:to-green-500 disabled:opacity-50 transition-all">
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <button onClick={() => setCurrentQ(p => p + 1)}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl text-sm font-medium hover:from-cyan-500 hover:to-blue-500 transition-all">
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
