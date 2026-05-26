import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import aiApi from '../../services/aiApi';

const LEVELS = [
  { id: 'beginner', label: '🌱 Beginner', color: 'text-emerald-400' },
  { id: 'intermediate', label: '📈 Intermediate', color: 'text-blue-400' },
  { id: 'advanced', label: '🚀 Advanced', color: 'text-purple-400' },
  { id: 'ccna_prep', label: '🎯 CCNA Prep', color: 'text-amber-400' },
  { id: 'interview_prep', label: '💼 Interview Prep', color: 'text-rose-400' },
];

const SUGGESTED_TOPICS = [
  'OSI Model', 'TCP/IP', 'Subnetting', 'DNS', 'HTTP',
  'TCP vs UDP', 'Routing Protocols', 'NAT', 'DHCP', 'VLANs'
];

export default function AIChatPanel() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your AI Networking Tutor. Ask me anything about networking — I'll explain it clearly at your chosen level. Try clicking a topic below!" }
  ]);
  const [input, setInput] = useState('');
  const [level, setLevel] = useState('beginner');
  const [loading, setLoading] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [concepts, setConcepts] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    aiApi.getConcepts().then(res => {
      const conceptsData = res.data?.concepts || res.data?.data?.concepts || [];
      setConcepts(conceptsData.slice(0, 10));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (topic) => {
    const queryText = input.trim() || topic;
    if (!queryText || loading) return;

    setMessages(prev => [...prev, { role: 'user', content: queryText }]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiApi.askTutor(queryText, 'Explain this concept', level);
      const response = res.data?.response || res.data?.data?.response;

      if (response) {
        let content = response.explanation || '';
        if (response.simplified) {
          content += '\n\n---\n📘 **Simplified:** ' + response.simplified;
        }
        if (response.advanced) {
          content += '\n\n---\n📕 **Advanced:** ' + response.advanced;
        }
        if (response.troubleshooting_hints?.length) {
          content += '\n\n---\n🔧 **Troubleshooting:** ' + response.troubleshooting_hints.join('\n');
        }
        if (response.suggested_topics?.length) {
          content += '\n\n---\n📚 **Explore next:** ' + response.suggested_topics.join(', ');
        }
        setMessages(prev => [...prev, { role: 'assistant', content }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "I couldn't find information on that topic. Try asking about another networking concept!" }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Sorry, I had trouble answering that. Please try again.' }]);
    }
    setLoading(false);
  };

  const currentLevel = LEVELS.find(l => l.id === level);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chat Panel */}
      <div className="lg:col-span-2 bg-[#0d0d24] border border-white/10 rounded-2xl overflow-hidden">
        {/* Level Selector */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-white/5">
          <div className="relative">
            <button
              onClick={() => setShowLevels(!showLevels)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${currentLevel?.color} bg-white/5 hover:bg-white/10 transition-colors`}
            >
              <span>{currentLevel?.label}</span>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <AnimatePresence>
              {showLevels && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                  className="absolute top-full mt-1 left-0 bg-[#1a1a3e] border border-white/10 rounded-xl py-1 z-20 w-48 shadow-2xl"
                >
                  {LEVELS.map(l => (
                    <button key={l.id} onClick={() => { setLevel(l.id); setShowLevels(false); }}
                      className={`w-full text-left px-4 py-2 text-sm ${l.color} hover:bg-white/10 transition-colors`}>
                      {l.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span className="text-xs text-gray-500 font-mono">AI Tutor v1.0</span>
        </div>

        {/* Messages */}
        <div className="h-[400px] overflow-y-auto p-5 space-y-4 scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white'
                    : 'bg-white/5 border border-white/10 text-gray-300'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div className="text-sm leading-relaxed whitespace-pre-line font-mono text-[13px]">
                      {msg.content}
                    </div>
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-white/10 p-4">
          <div className="flex gap-3">
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask about any networking concept..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 transition-colors"
            />
            <button onClick={handleSend} disabled={loading || !input.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl text-sm font-medium hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 transition-all">
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        {/* Quick Topics */}
        <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">📚 Quick Topics</h3>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TOPICS.map(topic => (
              <button key={topic} onClick={() => handleSend(topic)}
                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300 hover:bg-cyan-600/20 hover:border-cyan-500/30 transition-all">
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* Level Info */}
        <div className="bg-[#0d0d24] border border-white/10 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-3">🎯 Learning Levels</h3>
          <div className="space-y-2">
            {LEVELS.map(l => (
              <div key={l.id} className={`flex items-center gap-2 text-sm ${l.color} ${level === l.id ? 'opacity-100' : 'opacity-60'}`}>
                <span className={`w-2 h-2 rounded-full ${level === l.id ? 'bg-current' : 'bg-gray-600'}`} />
                <span>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
