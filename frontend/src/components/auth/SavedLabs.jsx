// frontend/src/components/auth/SavedLabs.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getLabs, deleteLab, exportLab, importLab } from '../../services/userApi';
import { getToken } from '../../services/authApi';
import { useNavigate } from 'react-router-dom';

export default function SavedLabs() {
  const navigate = useNavigate();
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [importJson, setImportJson] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!getToken()) { navigate('/login'); return; }
    loadLabs();
  }, []);

  const loadLabs = async () => {
    try {
      const res = await getLabs();
      setLabs(res.labs || []);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lab?')) return;
    try {
      await deleteLab(id);
      setLabs((prev) => prev.filter((l) => l.id !== id));
      setMessage({ type: 'success', text: 'Lab deleted.' });
    } catch { setMessage({ type: 'error', text: 'Failed to delete lab.' }); }
  };

  const handleExport = async (id) => {
    try {
      const res = await exportLab(id);
      const blob = new Blob([res.export], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `lab-${id}.json`; a.click();
      URL.revokeObjectURL(url);
    } catch { setMessage({ type: 'error', text: 'Export failed.' }); }
  };

  const handleImport = async () => {
    if (!importJson.trim()) return;
    try {
      const res = await importLab(importJson);
      setLabs((prev) => [...prev, { id: res.lab.id, name: res.lab.name, lab_type: res.lab.lab_type || 'custom' }]);
      setImportJson('');
      setShowImport(false);
      setMessage({ type: 'success', text: 'Lab imported successfully!' });
    } catch { setMessage({ type: 'error', text: 'Invalid lab data.' }); }
  };

  const TYPE_ICONS = { topology: '🗺️', routing: '🌐', switching: '🔗', troubleshooting: '🔧', custom: '🔬' };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">🔬 Saved Labs</h1>
            <p className="text-gray-400 mt-1">Your saved network topologies and configurations.</p>
          </div>
          <button onClick={() => setShowImport(!showImport)}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl text-sm font-medium hover:from-cyan-500 hover:to-blue-500 transition-all"
          >
            {showImport ? '✕ Cancel' : '📥 Import Lab'}
          </button>
        </div>

        {message.text && (
          <div className={`mb-4 p-3 rounded-xl text-sm ${message.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-green-500/10 text-green-400 border border-green-500/30'}`}>
            {message.text}
            <button onClick={() => setMessage({ type: '', text: '' })} className="ml-2 text-gray-500">✕</button>
          </div>
        )}

        {showImport && (
          <div className="mb-6 p-4 bg-gray-900/80 rounded-xl border border-gray-800">
            <textarea value={importJson} onChange={(e) => setImportJson(e.target.value)}
              className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm text-gray-300 font-mono focus:outline-none focus:border-cyan-500"
              placeholder="Paste exported lab JSON here..."
            />
            <button onClick={handleImport} disabled={!importJson.trim()}
              className="mt-3 px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 rounded-xl text-sm font-medium hover:from-green-500 hover:to-teal-500 disabled:opacity-50"
            >
              Import
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12"><div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto" /></div>
        ) : labs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-3">🔬</p>
            <p>No saved labs yet.</p>
            <p className="text-sm mt-1">Create and save labs from the Network Lab to see them here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {labs.map((lab, i) => (
              <motion.div key={lab.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-5 bg-gray-900/80 backdrop-blur-sm rounded-xl border border-gray-800 hover:border-gray-700 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{TYPE_ICONS[lab.lab_type] || '🔬'}</span>
                    <div>
                      <p className="font-medium">{lab.name}</p>
                      <span className="text-xs text-gray-500 capitalize">{lab.lab_type}</span>
                    </div>
                  </div>
                </div>
                {lab.description && <p className="text-sm text-gray-400 mb-3">{lab.description}</p>}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <span>🕐 {lab.updated_at ? new Date(lab.updated_at).toLocaleDateString() : '—'}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleExport(lab.id)} className="px-3 py-1.5 bg-gray-800 rounded-lg text-xs hover:bg-gray-700 transition-all">📥 Export</button>
                  <button onClick={() => handleDelete(lab.id)} className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs hover:bg-red-500/20 transition-all">🗑️ Delete</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
