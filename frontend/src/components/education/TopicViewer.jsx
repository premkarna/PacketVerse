import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTopicDetail } from '../../services/educationApi';
import TheorySection, { CodeBlock } from './TheorySection';
import DiagramBlock from './DiagramBlock';
import AnimationBlock from './AnimationBlock';
import Loader from '../Loader';

/**
 * TopicViewer — Renders full educational topic content with sections and related topics.
 * Handles loading states, errors, and displays content through reusable blocks.
 */
export default function TopicViewer({ topicId, mode = 'beginner', onSelectTopic }) {
  const [detail, setDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [showRelated, setShowRelated] = useState(false);

  useEffect(() => {
    if (!topicId) return;

    setIsLoading(true);
    setError(null);
    setDetail(null);
    setActiveSection(null);
    setShowRelated(false);

    getTopicDetail(topicId, mode)
      .then((data) => {
        setDetail(data);
        if (data.topic?.sections?.length > 0) {
          setActiveSection(data.topic.sections[0].id);
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load topic');
      })
      .finally(() => setIsLoading(false));
  }, [topicId, mode]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader message="Loading educational content..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
          <span className="text-2xl">⚠️</span>
        </div>
        <h2 className="text-sm font-semibold text-red-400 mb-2">Topic Load Error</h2>
        <p className="text-xs text-gray-500 font-mono max-w-md mx-auto">{error}</p>
      </div>
    );
  }

  if (!detail?.topic) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/50 border border-gray-700/50 flex items-center justify-center">
          <span className="text-2xl">📖</span>
        </div>
        <h2 className="text-sm font-semibold text-gray-400 mb-2">Select a Topic</h2>
        <p className="text-xs text-gray-600 max-w-md mx-auto">
          Choose a topic from the sidebar to start learning.
        </p>
      </div>
    );
  }

  const { topic, related_topics } = detail;
  const currentSection = topic.sections.find((s) => s.id === activeSection) || topic.sections[0];

  const difficultyColors = {
    beginner: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'Beginner' },
    intermediate: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', label: 'Intermediate' },
    advanced: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'Advanced' },
  };
  const diff = difficultyColors[topic.difficulty] || difficultyColors.beginner;

  const renderBlock = (block) => {
    switch (block.type) {
      case 'theory':
        return <TheorySection key={`${block.type}-${block.title}`} block={block} />;
      case 'diagram':
        return <DiagramBlock key={`${block.type}-${block.title}`} block={block} />;
      case 'animation':
        return <AnimationBlock key={`${block.type}-${block.title}`} block={block} />;
      case 'code':
        return (
          <CodeBlock
            key={`code-${block.title}`}
            code={block.content}
            language={block.language}
            title={block.title}
          />
        );
      case 'quiz':
        return <QuizBlock key={`quiz-${block.title}`} block={block} />;
      default:
        return (
          <div key={`block-${block.type}`} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <p className="text-xs text-gray-500">{block.content}</p>
          </div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto"
    >
      {/* Topic header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          {topic.icon && <span className="text-2xl">{topic.icon}</span>}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">{topic.title}</h1>
            {topic.subtitle && (
              <p className="text-sm text-gray-500 mt-1">{topic.subtitle}</p>
            )}
          </div>
        </div>

        {/* Meta badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${diff.bg} ${diff.text} ${diff.border} border`}>
            {diff.label}
          </span>
          <span className="text-[10px] font-mono text-gray-600">
            ⏱️ {topic.estimated_read_time_minutes} min read
          </span>
          {topic.prerequisites?.length > 0 && (
            <span className="text-[10px] font-mono text-gray-600">
              📚 Prerequisites: {topic.prerequisites.map((p) => p.replace(/-/g, ' ')).join(', ')}
            </span>
          )}
          {topic.tags?.map((tag) => (
            <span key={tag} className="px-1.5 py-0.5 rounded bg-[#1a1a4e]/30 text-[8px] text-gray-600 font-mono">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Section navigation (tabs) */}
      {topic.sections.length > 1 && (
        <div className="flex flex-wrap items-center gap-1 mb-6 p-1 rounded-xl bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
          {topic.sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 shadow-sm'
                    : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800/20'
                }`}
              >
                {section.title}
                {isActive && (
                  <motion.div
                    layoutId="section-indicator"
                    className="h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full mt-0.5"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Current section content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSection.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {/* Section header */}
          {currentSection.title && (
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                {currentSection.title}
              </h2>
              {currentSection.subtitle && (
                <p className="text-xs text-gray-600 mt-1 ml-4">{currentSection.subtitle}</p>
              )}
            </div>
          )}

          {/* Content blocks */}
          {currentSection.content_blocks.map(renderBlock)}
        </motion.div>
      </AnimatePresence>

      {/* Section navigation (prev/next) */}
      {topic.sections.length > 1 && (
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#1a1a4e]/40">
          <SectionNavButton
            direction="prev"
            sections={topic.sections}
            activeSection={activeSection}
            onSelect={setActiveSection}
          />
          <SectionNavButton
            direction="next"
            sections={topic.sections}
            activeSection={activeSection}
            onSelect={setActiveSection}
          />
        </div>
      )}

      {/* Related topics */}
      {related_topics?.length > 0 && (
        <div className="mt-10 pt-6 border-t border-[#1a1a4e]/40">
          <button
            onClick={() => setShowRelated(!showRelated)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors mb-4"
          >
            <span>📚 Related Topics</span>
            <motion.span
              animate={{ rotate: showRelated ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              ▼
            </motion.span>
          </button>

          <AnimatePresence>
            {showRelated && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {related_topics.map((rt) => {
                    const rDiff = difficultyColors[rt.difficulty] || difficultyColors.beginner;
                    return (
                      <button
                        key={rt.id}                      onClick={() => onSelectTopic?.(rt.id)}
                        className="p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-indigo-500/30
                                   transition-all text-left group"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{rt.icon || '📖'}</span>
                          <span className="text-xs font-medium text-gray-200 group-hover:text-white transition-colors truncate">
                            {rt.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[9px] font-mono">
                          <span className={`${rDiff.text}`}>{rDiff.label}</span>
                          <span className="text-gray-700">·</span>
                          <span className="text-gray-600">{rt.estimated_read_time_minutes} min</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

/**
 * SectionNavButton — Previous / Next section navigation.
 */
function SectionNavButton({ direction, sections, activeSection, onSelect }) {
  const currentIdx = sections.findIndex((s) => s.id === activeSection);
  const isPrev = direction === 'prev';
  const targetIdx = isPrev ? currentIdx - 1 : currentIdx + 1;
  const isDisabled = isPrev ? currentIdx <= 0 : currentIdx >= sections.length - 1;

  if (isDisabled) return <div />;

  const target = sections[targetIdx];

  return (
    <button
      onClick={() => onSelect(target.id)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-medium
                  text-gray-500 hover:text-gray-300 hover:bg-gray-800/20 transition-all group ${
                    isPrev ? 'flex-row' : 'flex-row-reverse'
                  }`}
    >
      <span className="text-xs text-gray-700 group-hover:text-gray-500 transition-colors">
        {isPrev ? '←' : '→'}
      </span>
      <div className={`text-right ${isPrev ? '' : 'text-left'}`}>
        <span className="text-[9px] text-gray-700 block">
          {isPrev ? 'Previous' : 'Next'}
        </span>
        <span className="text-xs text-gray-400 group-hover:text-gray-200 transition-colors">
          {target.title}
        </span>
      </div>
    </button>
  );
}

/**
 * QuizBlock — Simple inline quiz component.
 */
function QuizBlock({ block }) {
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const quizData = block.quiz_data;

  if (!quizData) return null;

  const handleSelect = (idx) => {
    if (showResult) return;
    setSelected(idx);
  };

  const handleCheck = () => {
    if (selected === null) return;
    setShowResult(true);
  };

  const isCorrect = showResult && selected === quizData.correct;
  const isWrong = showResult && selected !== null && !isCorrect;

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm">📝</span>
        <h4 className="text-xs font-semibold text-gray-200">{block.title || 'Quick Quiz'}</h4>
      </div>

      <p className="text-[11px] text-gray-300 mb-3">{quizData.question}</p>

      <div className="space-y-1.5">
        {(quizData.options || []).map((option, i) => {
          let variant = 'default';
          if (showResult && i === quizData.correct) variant = 'correct';
          else if (showResult && i === selected && i !== quizData.correct) variant = 'wrong';

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={showResult}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-[11px] transition-all ${
                variant === 'correct'
                  ? 'bg-green-500/10 border border-green-500/30 text-green-400'
                  : variant === 'wrong'
                    ? 'bg-red-500/10 border border-red-500/30 text-red-400'
                    : selected === i
                      ? 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-300'
                      : 'bg-[#060612] border border-[#1a1a4e]/40 text-gray-500 hover:border-gray-700/50 hover:text-gray-400'
              }`}
            >
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[8px] font-mono ${
                selected === i ? 'border-indigo-500 text-indigo-400' : 'border-gray-700'
              }`}>
                {String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1">{option}</span>
              {showResult && i === quizData.correct && <span className="text-xs">✓</span>}
              {isWrong && i === selected && <span className="text-xs">✗</span>}
            </button>
          );
        })}
      </div>

      {!showResult && (
        <button
          onClick={handleCheck}
          disabled={selected === null}
          className={`mt-3 px-4 py-1.5 rounded-lg text-[10px] font-medium font-mono transition-all ${
            selected !== null
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30'
              : 'bg-gray-800/30 text-gray-700 border border-gray-800/30 cursor-not-allowed'
          }`}
        >
          Check Answer
        </button>
      )}

      {showResult && quizData.explanation && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-3 p-2 rounded-lg border text-[10px] leading-relaxed ${
            isCorrect
              ? 'bg-green-500/5 border-green-500/20 text-green-400'
              : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
          }`}
        >
          <span className="font-semibold">{isCorrect ? '✓ Correct! ' : '✗ Not quite. '}</span>
          {quizData.explanation}
        </motion.div>
      )}
    </div>
  );
}
