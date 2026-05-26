import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/education/Sidebar';
import TopicViewer from '../components/education/TopicViewer';
import TopicCard from '../components/education/TopicCard';
import SearchBar from '../components/education/SearchBar';
import LearningDashboard from '../components/education/LearningDashboard';
import { getCategories, getTopics, getTopicDetail } from '../services/educationApi';

/**
 * Education — Main education platform page.
 * Combines sidebar, search, topic browsing, and topic viewer.
 */
export default function Education() {
  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'browse' | 'topic'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [learningMode, setLearningMode] = useState('beginner');
  const [topicDetail, setTopicDetail] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const cats = await getCategories();
      setCategories(cats.categories || []);
      if (cats.categories?.length > 0) {
        setActiveCategory(cats.categories[0].id);
      }
    } catch (err) {
      console.warn('Failed to load categories:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCategory = useCallback(async (categoryId) => {
    setActiveCategory(categoryId);
    setActiveTopic(null);
    setView('browse');
    setSidebarOpen(false);
    try {
      const data = await getTopics(categoryId);
      setTopics(data.topics || []);
    } catch (err) {
      console.warn('Failed to load topics:', err.message);
      setTopics([]);
    }
  }, []);

  const handleSelectTopic = useCallback(async (topicId) => {
    setActiveTopic(topicId);
    setView('topic');
    setSidebarOpen(false);
    try {
      const detail = await getTopicDetail(topicId, learningMode);
      setTopicDetail(detail);
      // Update active category to match the topic's category
      if (detail?.topic?.category_id) {
        setActiveCategory(detail.topic.category_id);
      }
    } catch (err) {
      console.warn('Failed to load topic:', err.message);
    }
  }, [learningMode]);

  const handleSearchSelect = useCallback((topicId) => {
    handleSelectTopic(topicId);
  }, [handleSelectTopic]);

  const handleModeChange = useCallback((mode) => {
    setLearningMode(mode);
  }, []);

  const goToDashboard = useCallback(() => {
    setView('dashboard');
    setActiveTopic(null);
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Top bar with search and view controls */}
      <div className="sticky top-16 z-30 bg-[#060612]/80 backdrop-blur-xl border-b border-[#1a1a4e]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            {/* Mobile sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden w-8 h-8 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 flex items-center justify-center text-gray-500 hover:text-gray-300 transition-colors"
            >
              <span className="text-sm">{sidebarOpen ? '✕' : '☰'}</span>
            </button>

            {/* Breadcrumb */}
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-gray-600">
              <button
                onClick={goToDashboard}
                className={`hover:text-gray-300 transition-colors ${view === 'dashboard' ? 'text-indigo-400' : ''}`}
              >
                📚 Learn
              </button>
              {view === 'browse' && activeCategory && (
                <>
                  <span className="text-gray-800">/</span>
                  <span className="text-gray-400">
                    {categories.find((c) => c.id === activeCategory)?.title || activeCategory}
                  </span>
                </>
              )}
              {view === 'topic' && activeTopic && (
                <>
                  <span className="text-gray-800">/</span>
                  <button
                    onClick={() => {
                      setView('browse');
                      if (activeCategory) handleSelectCategory(activeCategory);
                    }}
                    className="hover:text-gray-300 transition-colors"
                  >
                    {categories.find((c) => c.id === activeCategory)?.title || 'Topics'}
                  </button>
                  <span className="text-gray-800">/</span>
                  <span className="text-indigo-400 truncate max-w-[200px]">
                    {topicDetail?.topic?.title || activeTopic?.replace(/-/g, ' ')}
                  </span>
                </>
              )}
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Search */}
            <SearchBar onSelectTopic={handleSearchSelect} />

            {/* View toggle */}
            <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: '📊' },
                { id: 'browse', label: 'Browse', icon: '📚' },
              ].map((v) => (
                <button
                  key={v.id}
                  onClick={() => {
                    setView(v.id);
                    if (v.id === 'browse' && activeCategory) handleSelectCategory(activeCategory);
                    if (v.id === 'dashboard') goToDashboard();
                  }}
                  className={`px-2 py-1 rounded text-[9px] font-mono transition-all ${
                    view === v.id
                      ? 'bg-indigo-600/20 text-indigo-300'
                      : 'text-gray-700 hover:text-gray-500'
                  }`}
                >
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main layout: sidebar + content */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar
          categories={categories}
          activeCategory={activeCategory}
          activeTopic={activeTopic}
          onSelectCategory={handleSelectCategory}
          onSelectTopic={handleSelectTopic}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Content */}
        <div className="flex-1 min-w-0 px-4 sm:px-6 py-8 max-w-5xl mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="w-10 h-10 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full mx-auto mb-4"
                />
                <p className="text-xs text-gray-600 font-mono">Loading education platform...</p>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {view === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <LearningDashboard
                    currentMode={learningMode}
                    onSelectTopic={handleSelectTopic}
                    onModeChange={handleModeChange}
                  />
                </motion.div>
              )}

              {view === 'browse' && (
                <motion.div
                  key={`browse-${activeCategory}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-6">
                    <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">
                      {categories.find((c) => c.id === activeCategory)?.title || 'Topics'}
                    </h1>
                    <p className="text-sm text-gray-500">
                      {categories.find((c) => c.id === activeCategory)?.description || ''}
                    </p>
                  </div>

                  {topics.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/50 border border-gray-700/50 flex items-center justify-center">
                        <span className="text-2xl">📚</span>
                      </div>
                      <h3 className="text-sm font-semibold text-gray-400 mb-1">
                        {activeCategory === 'labs' ? 'No Labs Available Yet' :
                         activeCategory === 'quizzes' ? 'No Quizzes Available Yet' :
                         'No Topics Yet'}
                      </h3>
                      <p className="text-xs text-gray-600 max-w-md mx-auto">
                        {activeCategory === 'labs'
                          ? 'Interactive networking labs are coming soon. Check back for hands-on simulations!'
                          : activeCategory === 'quizzes'
                            ? 'Knowledge quizzes are being prepared. Test your understanding soon!'
                            : 'Topics for this category are being prepared.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {topics.map((topic, i) => (
                        <TopicCard
                          key={topic.id}
                          topic={topic}
                          index={i}
                          onSelect={handleSelectTopic}
                        />
                      ))}
                    </div>
                  )}

                  {/* Quick stats */}
                  <div className="mt-6 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600">
                      <span>📚 {topics.length} topics</span>
                      <span className="text-gray-800">·</span>
                      <span>
                        ⏱️ ~{topics.reduce((acc, t) => acc + (t.estimated_read_time_minutes || 0), 0)} min total
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {view === 'topic' && activeTopic && (
                <motion.div
                  key={`topic-${activeTopic}-${learningMode}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <TopicViewer topicId={activeTopic} mode={learningMode} onSelectTopic={handleSelectTopic} />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
