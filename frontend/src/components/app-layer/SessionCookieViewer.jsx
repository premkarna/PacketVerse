import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getSessionManagement,
  getCookieFlow,
  getAuthenticationBasics,
  getSecurityHeaders,
} from '../../services/appLayerApi';

const COLORS = {
  bg: '#0a0a1a',
  card: '#12122a',
  border: '#2a2a5a',
  accent: '#7c3aed',
  accentLight: '#a78bfa',
  text: '#e2e8f0',
  textMuted: '#94a3b8',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  neon: '#6366f1',
};

// ─── Session Timeline ───
function SessionTimeline({ session }) {
  const [time, setTime] = useState(0);
  const maxTime = 100;
  const phases = [
    { label: 'Initiate', start: 0, end: 15, icon: '🤝', color: COLORS.info },
    { label: 'Authenticate', start: 15, end: 35, icon: '🔐', color: COLORS.accent },
    { label: 'Active Session', start: 35, end: 75, icon: '⚡', color: COLORS.success },
    { label: 'Idle', start: 75, end: 90, icon: '💤', color: COLORS.warning },
    { label: 'Expire/Terminate', start: 90, end: 100, icon: '🚪', color: COLORS.error },
  ];

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      setTime((t) => (t >= maxTime ? 0 : t + 0.5));
    }, 80);
    return () => clearInterval(interval);
  }, [session]);

  const currentPhase = phases.find((p) => time >= p.start && time < p.end) || phases[0];
  const progress = (time / maxTime) * 100;

  return (
    <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
      <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
        🔄 Session Lifecycle: <span style={{ color: COLORS.accent }}>{session?.name || 'Web Session'}</span>
      </h3>

      <div className="mb-6">
        <div className="relative h-4 rounded-full overflow-hidden" style={{ background: COLORS.bg }}>
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: `linear-gradient(90deg, ${currentPhase.color}, ${COLORS.accentLight})` }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
          {phases.map((p, i) => (
            <div
              key={i}
              className="absolute top-0 h-full w-px"
              style={{ left: `${p.start}%`, background: COLORS.border, opacity: 0.8 }}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1 text-xs" style={{ color: COLORS.textMuted }}>
          <span>0s</span>
          <span>{maxTime}s</span>
        </div>
      </div>

      <div className="flex items-center gap-4 p-4 rounded-lg mb-4" style={{ background: COLORS.bg }}>
        <span className="text-3xl">{currentPhase.icon}</span>
        <div>
          <div className="text-lg font-medium" style={{ color: currentPhase.color }}>
            {currentPhase.label}
          </div>
          <div className="text-sm" style={{ color: COLORS.textMuted }}>
            Time: {Math.round(time)}s / {maxTime}s
          </div>
        </div>
        <div className="ml-auto text-right">
          <div className="text-sm font-mono" style={{ color: COLORS.accent }}>
            session_id: {session?.sessionId || 'abc123xyz'}
          </div>
          <div className="text-xs" style={{ color: COLORS.textMuted }}>
            Token: {session?.tokenType || 'Bearer JWT'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg" style={{ background: COLORS.bg }}>
          <div className="text-xs" style={{ color: COLORS.textMuted }}>TTL</div>
          <div className="text-lg font-mono" style={{ color: COLORS.accent }}>{session?.ttl || '3600s'}</div>
        </div>
        <div className="p-3 rounded-lg" style={{ background: COLORS.bg }}>
          <div className="text-xs" style={{ color: COLORS.textMuted }}>State</div>
          <div className="text-lg font-mono" style={{ color: currentPhase.color }}>
            {currentPhase.label === 'Expire/Terminate' ? 'TERMINATED' : currentPhase.label === 'Active Session' ? 'ACTIVE' : currentPhase.label.toUpperCase()}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Cookie Jar ───
function CookieJar({ cookies }) {
  if (!cookies || cookies.length === 0) {
    return (
      <div className="p-6 rounded-xl text-center" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
        <div className="text-4xl mb-3">🍪</div>
        <p style={{ color: COLORS.textMuted }}>No cookies set yet</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
      <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
        🍪 Cookie Jar <span className="text-sm font-normal" style={{ color: COLORS.textMuted }}>({cookies.length} cookies)</span>
      </h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {cookies.map((cookie, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 rounded-lg"
            style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}` }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cookie.secure ? 'bg-green-400' : 'bg-yellow-400'}`} />
                <span className="font-medium font-mono text-sm" style={{ color: COLORS.accent }}>{cookie.name}</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded" style={{
                background: cookie.httpOnly ? `${COLORS.info}20` : `${COLORS.warning}20`,
                color: cookie.httpOnly ? COLORS.info : COLORS.warning,
              }}>
                {cookie.httpOnly ? 'HttpOnly' : 'Accessible'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs" style={{ color: COLORS.textMuted }}>
              <span>Value: <span className="font-mono" style={{ color: COLORS.text }}>{cookie.value}</span></span>
              <span>Domain: {cookie.domain}</span>
              <span>Path: {cookie.path}</span>
            </div>
            {cookie.flags && (
              <div className="flex flex-wrap gap-2 mt-2">
                {cookie.flags.map((flag, fi) => (
                  <span key={fi} className="text-xs px-2 py-0.5 rounded" style={{
                    background: `${COLORS.accent}15`,
                    color: COLORS.accentLight,
                    border: `1px solid ${COLORS.accent}30`,
                  }}>
                    {flag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Security Header Inspector ───
function SecurityHeaderInspector({ headers }) {
  if (!headers || headers.length === 0) return null;

  const severityColor = (severity) => {
    switch (severity) {
      case 'critical': return COLORS.error;
      case 'important': return COLORS.warning;
      case 'recommended': return COLORS.info;
      default: return COLORS.success;
    }
  };

  return (
    <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
      <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
        🛡️ Security Headers
      </h3>
      <div className="space-y-3">
        {headers.map((h, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 rounded-lg"
            style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}` }}
          >
            <div className="flex items-center justify-between mb-2">
              <code className="text-sm font-mono" style={{ color: COLORS.accent }}>
                {h.name}
              </code>
              <span className="text-xs px-2 py-0.5 rounded" style={{
                background: `${severityColor(h.severity)}20`,
                color: severityColor(h.severity),
              }}>
                {h.severity}
              </span>
            </div>
            <p className="text-sm" style={{ color: COLORS.textMuted }}>{h.description}</p>
            <div className="mt-2 text-xs font-mono" style={{ color: COLORS.success }}>
              Value: {h.example}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ───
export default function SessionCookieViewer() {
  const [activeTab, setActiveTab] = useState('sessions');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({});

  const tabs = [
    { id: 'sessions', label: 'Sessions', icon: '🔄' },
    { id: 'cookies', label: 'Cookies', icon: '🍪' },
    { id: 'auth', label: 'Authentication', icon: '🔐' },
    { id: 'headers', label: 'Security Headers', icon: '🛡️' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sessionData, cookieData, authData, headerData] = await Promise.all([
        getSessionManagement(),
        getCookieFlow(),
        getAuthenticationBasics(),
        getSecurityHeaders(),
      ]);
      setData({
        sessions: sessionData,
        cookies: cookieData,
        auth: authData,
        headers: headerData,
      });
    } catch (err) {
      setError('Failed to load session and security data');
      setData(fallbackData);
    } finally {
      setLoading(false);
    }
  };

  const fallbackData = {
    sessions: {
      name: 'Web Session',
      sessionId: 'sess_abc123',
      ttl: '3600s',
      tokenType: 'JWT Bearer Token',
      lifecycle: [
        { phase: 'Initiation', step: 'Client connects to server', state: 'init' },
        { phase: 'Handshake', step: 'TLS handshake + session ID exchange', state: 'handshaking' },
        { phase: 'Authentication', step: 'Credential verification + token issue', state: 'authenticating' },
        { phase: 'Active', step: 'Request/response with session cookie', state: 'active' },
        { phase: 'Termination', step: 'Session timeout or explicit logout', state: 'terminated' },
      ],
    },
    cookies: [
      { name: 'session_id', value: 'abc123def456', domain: '.packetverse.app', path: '/', secure: true, httpOnly: true, flags: ['Secure', 'HttpOnly', 'SameSite=Lax'] },
      { name: 'csrf_token', value: 'token_xyz789', domain: '.packetverse.app', path: '/api', secure: true, httpOnly: false, flags: ['Secure', 'SameSite=Strict'] },
      { name: 'user_pref', value: 'theme=dark', domain: '.packetverse.app', path: '/', secure: false, httpOnly: false, flags: [] },
      { name: '_ga', value: 'GA1.2.12345', domain: '.packetverse.app', path: '/', secure: false, httpOnly: false, flags: ['Third-party'] },
    ],
    auth: {
      methods: ['Session-Cookie', 'JWT Bearer', 'OAuth 2.0', 'API Key'],
      flows: [
        { step: 1, action: 'Client sends credentials', status: 'pending' },
        { step: 2, action: 'Server validates credentials', status: 'pending' },
        { step: 3, action: 'Server issues session token', status: 'pending' },
        { step: 4, action: 'Client stores token (cookie/storage)', status: 'pending' },
        { step: 5, action: 'Client includes token in subsequent requests', status: 'pending' },
      ],
    },
    headers: [
      { name: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains', severity: 'critical', description: 'Enforces HTTPS connections only' },
      { name: 'Content-Security-Policy', value: "default-src 'self'", severity: 'critical', description: 'Prevents XSS by controlling resource sources' },
      { name: 'X-Content-Type-Options', value: 'nosniff', severity: 'important', description: 'Prevents MIME type sniffing' },
      { name: 'X-Frame-Options', value: 'DENY', severity: 'important', description: 'Prevents clickjacking' },
      { name: 'Referrer-Policy', value: 'strict-origin-when-cross-origin', severity: 'recommended', description: 'Controls referrer header information' },
      { name: 'Permissions-Policy', value: 'geolocation=(), camera=()', severity: 'recommended', description: 'Restricts browser feature access' },
    ],
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-10 h-10 rounded-full border-2 border-t-transparent"
          style={{ borderColor: `${COLORS.accent}`, borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: COLORS.text }}>
              🛡️ Sessions, Cookies & Authentication
            </h2>
            <p className="text-sm" style={{ color: COLORS.textMuted }}>
              How web applications manage state, identity, and security
            </p>
          </div>
          <button
            onClick={loadData}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105"
            style={{ background: COLORS.accent, color: 'white' }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab(tab.id)}
            className="px-5 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
            style={{
              background: activeTab === tab.id ? COLORS.accent : COLORS.card,
              color: activeTab === tab.id ? 'white' : COLORS.textMuted,
              border: `1px solid ${activeTab === tab.id ? COLORS.accent : COLORS.border}`,
            }}
          >
            {tab.icon} {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'sessions' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SessionTimeline session={data.sessions} />
              <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
                  📋 Session Lifecycle Steps
                </h3>
                <div className="space-y-3">
                  {(data.sessions?.lifecycle || fallbackData.sessions.lifecycle).map((step, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-4 p-3 rounded-lg"
                      style={{ background: COLORS.bg }}
                    >
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ background: `${COLORS.accent}20`, color: COLORS.accent }}>
                        {i + 1}
                      </div>
                      <div>
                        <div className="text-sm font-medium" style={{ color: COLORS.text }}>{step.phase}</div>
                        <div className="text-xs" style={{ color: COLORS.textMuted }}>{step.step}</div>
                      </div>
                      <div className="ml-auto">
                        <span className="text-xs px-2 py-1 rounded" style={{
                          background: step.state === 'active' || step.state === 'terminated'
                            ? `${COLORS.success}20` : `${COLORS.warning}20`,
                          color: step.state === 'active' || step.state === 'terminated'
                            ? COLORS.success : COLORS.warning,
                        }}>
                          {step.state}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cookies' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CookieJar cookies={data.cookies || fallbackData.cookies} />
              <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
                  🔐 Cookie Security Flags
                </h3>
                <div className="space-y-4">
                  {[
                    { flag: 'Secure', desc: 'Only sent over HTTPS', icon: '🔒', severity: 'critical' },
                    { flag: 'HttpOnly', desc: 'Inaccessible to JavaScript (prevents XSS)', icon: '🛡️', severity: 'critical' },
                    { flag: 'SameSite=Lax', desc: 'Sent for top-level navigations', icon: '⚖️', severity: 'important' },
                    { flag: 'SameSite=Strict', desc: 'Only sent for same-site requests', icon: '🔐', severity: 'important' },
                    { flag: 'SameSite=None', desc: 'Sent for all requests (needs Secure)', icon: '🌐', severity: 'recommended' },
                    { flag: 'Domain', desc: 'Restricts cookie to specific domain', icon: '📌', severity: 'important' },
                    { flag: 'Path', desc: 'Restricts cookie to URL path', icon: '📁', severity: 'recommended' },
                    { flag: 'Expires/Max-Age', desc: 'Sets cookie lifetime', icon: '⏰', severity: 'recommended' },
                  ].map((flag, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: COLORS.bg }}>
                      <span className="text-lg mt-0.5">{flag.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <code className="text-sm font-mono" style={{ color: COLORS.accent }}>{flag.flag}</code>
                          <span className="text-xs px-1.5 py-0.5 rounded" style={{
                            background: flag.severity === 'critical' ? `${COLORS.error}20` : `${COLORS.warning}20`,
                            color: flag.severity === 'critical' ? COLORS.error : COLORS.warning,
                          }}>
                            {flag.severity}
                          </span>
                        </div>
                        <div className="text-xs mt-1" style={{ color: COLORS.textMuted }}>{flag.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'auth' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
                  🔑 Authentication Methods
                </h3>
                <div className="space-y-3">
                  {(data.auth?.methods || fallbackData.auth.methods).map((method, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3 p-4 rounded-lg"
                      style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}` }}
                    >
                      <span className="text-2xl">
                        {method.includes('Session') ? '🍪' : method.includes('JWT') ? '🔖' : method.includes('OAuth') ? '🔑' : '🔌'}
                      </span>
                      <span className="text-sm font-medium" style={{ color: COLORS.text }}>{method}</span>
                      <span className="ml-auto text-xs px-2 py-0.5 rounded" style={{
                        background: `${COLORS.success}20`,
                        color: COLORS.success,
                      }}>
                        {['Popular', 'Modern', 'Standard', 'Common'][i]}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl" style={{ background: COLORS.card, border: `1px solid ${COLORS.border}` }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.text }}>
                  📋 Authentication Flow
                </h3>
                <div className="space-y-3">
                  {(data.auth?.flows || fallbackData.auth.flows).map((flow, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="flex items-center gap-3 p-3 rounded-lg"
                      style={{ background: COLORS.bg }}
                    >
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: `${COLORS.accent}20`, color: COLORS.accent }}>
                        {flow.step}
                      </div>
                      <span className="text-sm" style={{ color: COLORS.text }}>{flow.action}</span>
                      {flow.status === 'completed' && <span className="ml-auto text-sm">✅</span>}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'headers' && (
            <SecurityHeaderInspector headers={data.headers || fallbackData.headers} />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Educational Notes */}
      <div className="p-6 rounded-xl" style={{ background: `linear-gradient(135deg, ${COLORS.accent}10, ${COLORS.info}10)`, border: `1px solid ${COLORS.border}` }}>
        <h3 className="text-lg font-semibold mb-3" style={{ color: COLORS.text }}>
          📚 Understanding Web Security
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm" style={{ color: COLORS.textMuted }}>
          <div className="p-3 rounded-lg" style={{ background: COLORS.bg }}>
            <strong style={{ color: COLORS.text }}>Sessions</strong>
            <p className="mt-1">HTTP is stateless — sessions add state via server-stored data linked by a session ID in cookies or URLs.</p>
          </div>
          <div className="p-3 rounded-lg" style={{ background: COLORS.bg }}>
            <strong style={{ color: COLORS.text }}>Cookies</strong>
            <p className="mt-1">Small pieces of data stored by the browser. Always use Secure + HttpOnly flags for sensitive cookies.</p>
          </div>
          <div className="p-3 rounded-lg" style={{ background: COLORS.bg }}>
            <strong style={{ color: COLORS.text }}>Authentication vs Authorization</strong>
            <p className="mt-1">AuthN verifies identity ("who you are"). AuthZ verifies permissions ("what you can do"). Both are critical.</p>
          </div>
          <div className="p-3 rounded-lg" style={{ background: COLORS.bg }}>
            <strong style={{ color: COLORS.text }}>Defense in Depth</strong>
            <p className="mt-1">Layer security headers, secure cookies, token validation, and rate limiting to protect applications.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
