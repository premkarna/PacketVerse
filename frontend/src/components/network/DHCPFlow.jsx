import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { simulateDHCP } from '../../services/networkLayerApi';

const iconMap = { discover: '🔍', offer: '📨', request: '📝', ack: '✅' };
const colorMap = { discover: '#6366f1', offer: '#22d3ee', request: '#f59e0b', ack: '#22c55e' };

/**
 * DHCPFlow — Animated visualization of the DHCP DORA process.
 */
export default function DHCPFlow() {
  const [requestedIp, setRequestedIp] = useState('');
  const [flow, setFlow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);

  const runDHCP = useCallback(async () => {
    setLoading(true);
    try {
      const res = await simulateDHCP({ requested_ip: requestedIp });
      setFlow(res);
      setActiveStep(-1);
      // Animate through steps
      const steps = ['discover', 'offer', 'request', 'ack'];
      steps.forEach((_, i) => {
        setTimeout(() => setActiveStep(i), (i + 1) * 600);
      });
    } catch { /* ignore */ }
    setLoading(false);
  }, [requestedIp]);

  useEffect(() => { runDHCP(); }, []);

  const steps = flow ? [
    { type: 'discover', msg: flow.discover },
    { type: 'offer', msg: flow.offer },
    { type: 'request', msg: flow.request },
    { type: 'ack', msg: flow.ack },
  ] : [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> DHCP DORA Process
      </h3>

      <div className="flex gap-2 mb-4">
        <input value={requestedIp} onChange={(e) => setRequestedIp(e.target.value)}
          placeholder="Requested IP (optional)"
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-cyan-500/50" />
        <button onClick={runDHCP}
          className="px-3 py-2 rounded-lg bg-cyan-600/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono hover:bg-cyan-600/20 transition-all">
          🔄 Start DORA
        </button>
      </div>

      {/* DORA Animation */}
      <div className="space-y-3">
        {steps.map((step, i) => (
          <motion.div key={step.type}
            initial={{ opacity: 0, x: -20 }}
            animate={{
              opacity: activeStep >= i ? 1 : 0.3,
              x: activeStep >= i ? 0 : -10,
              scale: activeStep === i ? 1.02 : 1,
            }}
            transition={{ duration: 0.3 }}
            className={`p-3 rounded-lg border transition-all ${
              activeStep === i
                ? 'bg-indigo-600/10 border-indigo-500/30'
                : activeStep > i
                  ? 'bg-green-500/5 border-green-500/20'
                  : 'bg-[#060612] border-[#1a1a4e]/40'
            }`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{iconMap[step.type]}</span>
              <span className="text-[10px] font-mono font-semibold"
                style={{ color: colorMap[step.type] }}>
                DHCP{step.type.charAt(0).toUpperCase() + step.type.slice(1)}
              </span>
              {activeStep === i && (
                <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.6, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-indigo-400 ml-auto" />
              )}
            </div>
            <p className="text-[9px] font-mono text-gray-400">{step.msg.description}</p>
            {step.msg.offered_ip && (
              <p className="text-[8px] font-mono text-green-400 mt-1">
                Offered IP: {step.msg.offered_ip}
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {flow && (
        <div className="mt-4 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
          <p className="text-[10px] font-mono text-green-300">
            ✅ IP {flow.assigned_ip} assigned in {flow.total_time_ms}ms
          </p>
        </div>
      )}
    </motion.div>
  );
}
