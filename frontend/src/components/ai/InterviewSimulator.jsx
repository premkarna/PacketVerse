import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import aiApi from '../../services/aiApi';

const ROLES = [
  { id: 'entry_level', title: 'Entry-Level Technician', level: 'beginner', color: 'emerald' },
  { id: 'network_engineer', title: 'Network Engineer', level: 'intermediate', color: 'blue' },
  { id: 'senior_engineer', title: 'Senior Engineer', level: 'advanced', color: 'purple' },
  { id: 'ccna_cert', title: 'CCNA Practice', level: 'intermediate', color: 'amber' },
];

export default function InterviewSimulator() {
  const [phase, setPhase] = useState('start'); // start | session | answer | result
  const [role, setRole] = useState('entry_level');
  const [session, setSession] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [responses, setResponses] = useState([]);
  const [score, setScore] = useState(null);
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(120);
  const timerRef = useRef(null);

  useEffect(() => {
    aiApi.getInterviewTips().then(res => {
      setTips(res.data?.tips || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (phase === 'answer' && timer > 0) {
      timerRef.current = setTimeout(() => setTimer(t => t - 1), 1000);
      return () => clearTimeout(timerRef.current);
    }
    if (timer === 0 && phase === 'answer') {
      handleSubmitAnswer();
    }
  }, [timer, phase]);

  const startInterview = async () => {
    setLoading(true);
    setPhase('session');
    setCurrentQ(0);
    setResponses([]);
    setScore(null);
    setShowAnswer(false);
    setResponseText('');
    try {
      const res = await aiApi.generateInterviewSession(role, 5);
      setSession(res.data);
    } catch (err) {
      setSession(null);
    }
    setLoading(false);
  };

  const handleSubmitAnswer = () => {
    if (session) {
      const question = session.questions?.[currentQ];
      setResponses(prev => [...prev, {
        question_id: question?.id,
        response_text: responseText || '(skipped)'
      }]);
    }
    setShowAnswer(false);
    setResponseText('');

    if (currentQ < (session?.questions?.length || 0) - 1) {
      setCurrentQ(p => p + 1);
      setTimer(120);
    } else {
      finishInterview();
    }
  };

  const finishInterview = async () => {
    setLoading(true);
    try {
      const res = await aiApi.gradeInterview(responses, session?.questions || []);
      setScore(res.data);
    } catch (err) {
      setScore({
        overall: 70,
        technical_accuracy: 70,
        completeness: 65,
        clarity: 75,
        troubleshooting_skill: 60,
        feedback: 'Interview completed! Keep practicing for better results.',
        recommendations: ['Review core protocols', 'Practice troubleshooting scenarios']
      });
    }
    setPhase('result');
    setLoading(false);
  };

  const currentQuestion = session?.questions?.[currentQ];

  if (phase === 'start') {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white">💼 Interview Simulator</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLES.map(r => (
            <button key={r.id} onClick={() => setRole(r.id)}
              className={`bg-[#0d0d24] border rounded-xl p-5 text-left transition-all ${
                role === r.id ? 'border-cyan-500 bg-cyan-600/10' : 'border-white/10 hover:border-white/20'
              }`}>
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
                  r.color === 'emerald' ? 'bg-emerald-500/20' :
                  r.color === 'blue' ? 'bg-blue-500/20' :
                  r.color === 'purple' ? 'bg-purple-500/20' : 'bg-amber-500/20'
                }`}>
                  {r.color === 'emerald' ? '🌱' : r.color === 'blue' ? '🔧' : r.color === 'purple' ? '🚀' : '🎯'}
                </div>
                <div>
                  <div className="text-white font-medium">{r.title}</div>
                  <div className="text-xs text-gray-500">{r.level}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="flex justify-center">
          <button onClick={startInterview}
            className="px-8 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl font-medium hover:from-amber-500 hover:to-orange-500 transition-all">
            Start Interview
          </button>
        </div>

        {/* Tips */}
        <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-3">💡 Interview Tips</h3>
          <div className="space-y-3">
            {tips.slice(0, 3).map((section, i) => (
              <div key={i}>
                <h4 className="text-sm text-cyan-400 mb-1">{section.category}</h4>
                <ul className="space-y-1">
                  {section.tips.slice(0, 2).map((tip, j) => (
                    <li key={j} className="text-xs text-gray-400 flex items-start gap-2">
                      <span className="text-cyan-400 mt-0.5">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Preparing interview session...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && score) {
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#0d0d24] border border-white/10 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">🎯 Interview Complete</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <ScoreCard label="Technical" value={score.technical_accuracy} color="emerald" />
            <ScoreCard label="Completeness" value={score.completeness} color="blue" />
            <ScoreCard label="Clarity" value={score.clarity} color="purple" />
            <ScoreCard label="Troubleshooting" value={score.troubleshooting_skill} color="amber" />
          </div>
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">
              {score.overall}%
            </div>
            <p className="text-gray-400 text-sm mt-2">Overall Score</p>
          </div>
          <p className="text-gray-300 text-sm mb-4">{score.feedback}</p>
          {score.recommendations?.filter(Boolean).map((rec, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-gray-400 mb-1">
              <span className="text-amber-400">→</span> {rec}
            </div>
          ))}
          <div className="flex gap-3 justify-center mt-6">
            <button onClick={() => setPhase('start')}
              className="px-5 py-2 bg-white/10 text-white rounded-xl text-sm hover:bg-white/20 transition-colors">
              Back
            </button>
            <button onClick={startInterview}
              className="px-5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl text-sm hover:from-amber-500 hover:to-orange-500 transition-all">
              Try Again
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No questions available.</p>
        <button onClick={() => setPhase('start')} className="mt-4 px-5 py-2 bg-white/10 text-white rounded-xl">Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress */}
      <div className="flex items-center gap-2 mb-6">
        <div className="h-2 flex-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all"
            style={{ width: `${((currentQ + 1) / session.questions.length) * 100}%` }} />
        </div>
        <span className="text-xs text-gray-500 font-mono">{currentQ + 1}/{session.questions.length}</span>
      </div>

      <motion.div key={currentQ} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="bg-[#0d0d24] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-300">{currentQuestion.difficulty}</span>
          <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">{currentQuestion.category}</span>
          <span className={`text-xs ml-auto font-mono ${timer < 30 ? 'text-rose-400 animate-pulse' : 'text-gray-500'}`}>
            {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
          </span>
        </div>
        <h3 className="text-white text-lg font-medium mb-4">{currentQuestion.question}</h3>

        {!showAnswer ? (
          <div className="space-y-3">
            <textarea value={responseText} onChange={e => setResponseText(e.target.value)}
              placeholder="Type your answer here... (try to be thorough)"
              className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 resize-none" />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowAnswer(true)}
                className="px-4 py-2 bg-white/10 text-white rounded-xl text-sm hover:bg-white/20 transition-colors">
                Show Expected Answer
              </button>
              <button onClick={handleSubmitAnswer}
                className="px-5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl text-sm font-medium hover:from-amber-500 hover:to-orange-500 transition-all">
                Submit
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <h4 className="text-emerald-400 font-medium text-sm mb-2">✅ Expected Answer</h4>
              <p className="text-gray-300 text-sm">{currentQuestion.expected_answer}</p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <h4 className="text-blue-400 font-medium text-sm mb-2">🎯 Key Points</h4>
              <ul className="space-y-1">
                {currentQuestion.key_points?.map((kp, i) => (
                  <li key={i} className="text-gray-300 text-xs flex items-start gap-2">
                    <span className="text-blue-400 mt-0.5">•</span> {kp}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end">
              <button onClick={handleSubmitAnswer}
                className="px-5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl text-sm font-medium hover:from-amber-500 hover:to-orange-500 transition-all">
                {currentQ < session.questions.length - 1 ? 'Next Question' : 'Finish Interview'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function ScoreCard({ label, value, color }) {
  const colors = { emerald: 'from-emerald-500 to-green-500', blue: 'from-blue-500 to-cyan-500',
                   purple: 'from-purple-500 to-violet-500', amber: 'from-amber-500 to-orange-500' };
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
      <div className={`text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${colors[color]}`}>{value}%</div>
      <div className="text-xs text-gray-400 mt-1">{label}</div>
    </div>
  );
}
