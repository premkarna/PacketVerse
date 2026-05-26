import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import aiApi from '../../services/aiApi';

export default function AdaptiveQuiz() {
  const [session, setSession] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('start'); // start | quiz | result

  const startAdaptiveQuiz = async () => {
    setLoading(true);
    setPhase('quiz');
    setAnswers({});
    setCurrentQ(0);
    try {
      const sessionRes = await aiApi.getAdaptiveSession(results);
      setSession(sessionRes.data);
      const quizRes = await aiApi.getAdaptiveQuiz();
      setQuiz(quizRes.data);
    } catch (err) {
      setQuiz(null);
    }
    setLoading(false);
  };

  const handleAnswer = (questionId, selected) => {
    setAnswers(prev => ({ ...prev, [questionId]: selected }));
  };

  const handleNext = async () => {
    if (currentQ < (quiz?.questions?.length || 0) - 1) {
      setCurrentQ(p => p + 1);
    } else {
      // Grade
      const correct = quiz.questions.filter(q =>
        (answers[q.id] || '').toLowerCase() === (q.correct_answer || '').toLowerCase()
      ).length;
      const pct = Math.round((correct / quiz.questions.length) * 100);
      const newResult = {
        percentage: pct,
        weak_topics: pct < 60 ? ['General'] : [],
        strong_topics: pct >= 80 ? ['General'] : []
      };
      setResults(prev => [...prev, newResult]);
      setPhase('result');
    }
  };

  if (phase === 'start') {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="text-6xl mb-4">🧠</div>
        <h2 className="text-2xl font-bold text-white mb-3">Adaptive Quiz</h2>
        <p className="text-gray-400 mb-6">
          This quiz adapts to your skill level. Questions get harder as you answer correctly,
          and easier when you struggle. It identifies your weak areas for focused study.
        </p>
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-[#0d0d24] border border-white/10 rounded-xl p-4">
            <div className="text-2xl mb-1">🌱</div>
            <div className="text-xs text-gray-400">Starts Easy</div>
          </div>
          <div className="bg-[#0d0d24] border border-white/10 rounded-xl p-4">
            <div className="text-2xl mb-1">📈</div>
            <div className="text-xs text-gray-400">Adapts to You</div>
          </div>
          <div className="bg-[#0d0d24] border border-white/10 rounded-xl p-4">
            <div className="text-2xl mb-1">🎯</div>
            <div className="text-xs text-gray-400">Finds Weak Spots</div>
          </div>
        </div>
        <button onClick={startAdaptiveQuiz}
          className="px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-medium hover:from-violet-500 hover:to-purple-500 transition-all">
          Start Adaptive Quiz
        </button>
      </div>
    );
  }

  if (phase === 'result') {
    const lastResult = results[results.length - 1];
    return (
      <div className="max-w-lg mx-auto text-center py-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl mb-4">
          {lastResult.percentage >= 80 ? '🌟' : lastResult.percentage >= 60 ? '💪' : '📚'}
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">Session Complete</h2>
        <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400 mb-4">
          {lastResult.percentage}%
        </div>
        <p className="text-gray-400 mb-2">{results.length} session{results.length > 1 ? 's' : ''} completed</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => setPhase('start')}
            className="px-5 py-2 bg-white/10 text-white rounded-xl text-sm hover:bg-white/20 transition-colors">
            Dashboard
          </button>
          <button onClick={startAdaptiveQuiz}
            className="px-5 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl text-sm hover:from-violet-500 hover:to-purple-500 transition-all">
            Next Round
          </button>
        </div>
      </div>
    );
  }

  if (loading || !quiz) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-400 rounded-full animate-spin" />
      </div>
    );
  }

  const question = quiz.questions?.[currentQ];
  const selected = answers[question?.id] || '';
  const progress = ((currentQ + 1) / (quiz.questions?.length || 1)) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }} />
        </div>
        <span className="text-xs text-gray-500">{currentQ + 1}/{quiz.questions?.length}</span>
      </div>

      {question && (
        <motion.div key={currentQ} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#0d0d24] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-xs px-2 py-1 rounded ${
              question.difficulty === 'easy' ? 'bg-emerald-500/20 text-emerald-300' :
              question.difficulty === 'hard' ? 'bg-rose-500/20 text-rose-300' :
              'bg-amber-500/20 text-amber-300'
            }`}>{question.difficulty}</span>
            <span className="text-xs text-gray-500">{question.topic}</span>
          </div>
          <h3 className="text-white text-lg font-medium mb-6">{question.question}</h3>
          <div className="space-y-3">
            {question.options?.map((opt, i) => (
              <button key={i} onClick={() => handleAnswer(question.id, opt)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                  selected === opt
                    ? 'border-violet-500 bg-violet-600/20 text-violet-300'
                    : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20'
                }`}>
                {opt}
              </button>
            ))}
          </div>
          {selected && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-xs text-gray-400 italic">{question.explanation}</p>
            </div>
          )}
        </motion.div>
      )}

      {selected && (
        <div className="flex justify-end mt-4">
          <button onClick={handleNext}
            className="px-6 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl text-sm font-medium hover:from-violet-500 hover:to-purple-500 transition-all">
            {currentQ < (quiz.questions?.length || 0) - 1 ? 'Next →' : 'See Results'}
          </button>
        </div>
      )}
    </div>
  );
}
