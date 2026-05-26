// frontend/src/components/auth/UserSettings.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getSettings, updateSettings, getProfile, updateProfile } from '../../services/authApi';
import { getToken } from '../../services/authApi';
import { useNavigate } from 'react-router-dom';

const LEARNING_MODES = [
  { value: 'beginner', label: '🌱 Beginner', desc: 'Start from the basics' },
  { value: 'intermediate', label: '📈 Intermediate', desc: 'Build on fundamentals' },
  { value: 'advanced', label: '🚀 Advanced', desc: 'Deep technical dive' },
  { value: 'ccnaprep', label: '🎯 CCNA Prep', desc: 'CCNA certification focus' },
  { value: 'interviewprep', label: '💼 Interview Prep', desc: 'Interview-focused learning' },
];

export default function UserSettings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    preferred_learning_mode: 'beginner', theme: 'dark', notifications_enabled: true, auto_save_labs: true,
  });
  const [profile, setProfile] = useState({ username: '', email: '', avatar: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { navigate('/login'); return; }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [s, p] = await Promise.all([getSettings(), getProfile()]);
      if (s?.settings) setSettings(s.settings);
      if (p?.user) setProfile(p.user);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  const handleSaveSettings = async () => {
    try {
      await updateSettings(settings);
      setMessage({ type: 'success', text: 'Settings saved!' });
    } catch { setMessage({ type: 'error', text: 'Failed to save settings.' }); }
  };

  const handleSaveProfile = async () => {
    try {
      const res = await updateProfile({ username: profile.username, email: profile.email, avatar: profile.avatar });
      if (res?.user) setProfile(res.user);
      setMessage({ type: 'success', text: 'Profile updated!' });
    } catch { setMessage({ type: 'error', text: 'Failed to update profile.' }); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-cyan-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">⚙️ Settings</h1>
        <p className="text-gray-400 mb-8">Customize your learning experience.</p>

        {message.text && (
          <div className={`mb-4 p-3 rounded-xl text-sm ${message.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
            {message.text}
            <button onClick={() => setMessage({ type: '', text: '' })} className="ml-2 text-gray-500">✕</button>
          </div>
        )}

        {/* Profile Section */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800 mb-6">
          <h2 className="text-xl font-semibold mb-4">👤 Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Username</label>
              <input type="text" value={profile.username || ''}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-cyan-500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input type="email" value={profile.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-cyan-500" />
            </div>
            <button onClick={handleSaveProfile}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl text-sm font-medium hover:from-cyan-500 hover:to-blue-500 transition-all">
              Save Profile
            </button>
          </div>
        </div>

        {/* Learning Mode */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800 mb-6">
          <h2 className="text-xl font-semibold mb-4">🎯 Learning Mode</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LEARNING_MODES.map((mode) => (
              <button key={mode.value} onClick={() => setSettings({ ...settings, preferred_learning_mode: mode.value })}
                className={`p-4 rounded-xl border text-left transition-all ${
                  settings.preferred_learning_mode === mode.value
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                }`}
              >
                <p className="font-medium">{mode.label}</p>
                <p className="text-xs text-gray-400 mt-1">{mode.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800 mb-6">
          <h2 className="text-xl font-semibold mb-4">🔧 Preferences</h2>
          <div className="space-y-4">
            <ToggleRow label="🔔 Notifications" desc="Receive learning reminders and updates"
              enabled={settings.notifications_enabled}
              onChange={(v) => setSettings({ ...settings, notifications_enabled: v })} />
            <ToggleRow label="💾 Auto-Save Labs" desc="Automatically save lab progress"
              enabled={settings.auto_save_labs}
              onChange={(v) => setSettings({ ...settings, auto_save_labs: v })} />
          </div>
        </div>

        <button onClick={handleSaveSettings}
          className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl font-medium hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/20">
          Save All Settings
        </button>
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, enabled, onChange }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
      <button onClick={() => onChange(!enabled)}
        className={`w-12 h-6 rounded-full transition-all relative ${enabled ? 'bg-cyan-500' : 'bg-gray-700'}`}
      >
        <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-all ${enabled ? 'left-6' : 'left-0.5'}`} />
      </button>
    </div>
  );
}
