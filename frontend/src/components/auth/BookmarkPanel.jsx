// frontend/src/components/auth/BookmarkPanel.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getBookmarks, deleteBookmark } from '../../services/userApi';
import { getToken } from '../../services/authApi';
import { useNavigate } from 'react-router-dom';

const TYPE_ICONS = {
  topic: '📚', lab: '🔬', protocol: '📡', simulation: '🖥️', quiz: '🧠',
};
const TYPE_COLORS = {
  topic: 'bg-cyan-500/20 text-cyan-400', lab: 'bg-green-500/20 text-green-400',
  protocol: 'bg-blue-500/20 text-blue-400', simulation: 'bg-purple-500/20 text-purple-400',
  quiz: 'bg-yellow-500/20 text-yellow-400',
};

export default function BookmarkPanel() {
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { navigate('/login'); return; }
    loadBookmarks();
  }, [filter]);

  const loadBookmarks = async () => {
    try {
      const res = await getBookmarks(filter || undefined);
      setBookmarks(res.bookmarks || []);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  const handleRemove = async (id) => {
    try {
      await deleteBookmark(id);
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
    } catch { /* ignore */ }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">🔖 My Bookmarks</h1>
        <p className="text-gray-400 mb-6">Quick access to your saved topics, labs, and resources.</p>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['', 'topic', 'lab', 'protocol', 'simulation', 'quiz'].map((type) => (
            <button key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === type ? 'bg-cyan-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {type ? `${TYPE_ICONS[type] || '📌'} ${type.charAt(0).toUpperCase() + type.slice(1)}s` : '📋 All'}
            </button>
          ))}
        </div>

        {/* Bookmark List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-12"><div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto" /></div>
          ) : bookmarks.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-4xl mb-3">🔖</p>
              <p>No bookmarks yet.</p>
              <p className="text-sm mt-1">Bookmark topics and labs as you explore!</p>
            </div>
          ) : (
            bookmarks.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-4 bg-gray-900/80 backdrop-blur-sm rounded-xl border border-gray-800 hover:border-gray-700 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{TYPE_ICONS[b.resource_type] || '📌'}</span>
                  <div>
                    <p className="font-medium">{b.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLORS[b.resource_type] || 'bg-gray-700 text-gray-300'}`}>
                        {b.resource_type}
                      </span>
                      {b.description && <span className="text-xs text-gray-500">{b.description}</span>}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleRemove(b.id)}
                  className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  title="Remove bookmark"
                >
                  ✕
                </button>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
