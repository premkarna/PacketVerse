import { motion } from 'framer-motion';

/**
 * ImpairmentSimulator — Visualizes signal impairments (noise, attenuation, distortion, interference).
 * Shows original vs impaired signal waves side by side.
 */
export default function ImpairmentSimulator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Transmission Impairments
      </h3>

      <p className="text-[10px] font-mono text-gray-500 leading-relaxed mb-4">
        Signals degrade as they travel through transmission media. These impairments affect
        data integrity, reduce throughput, and cause errors.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ImpairmentCard
          icon="📢"
          title="Noise"
          description="Random electrical signals that distort the original signal."
          cause="Power lines, motors, fluorescent lights, other cables"
          effect="Bit errors, reduced SNR, retransmissions"
          mitigation="Shielded cables, twisted pair, error correction"
          color="from-red-500/10 to-red-500/5"
          border="border-red-500/30"
        />
        <ImpairmentCard
          icon="📉"
          title="Attenuation"
          description="Signal strength decreases with distance traveled."
          cause="Energy dissipation in the transmission medium"
          effect="Weak signal at receiver, potential data loss"
          mitigation="Amplifiers, repeaters, shorter cable runs"
          color="from-amber-500/10 to-amber-500/5"
          border="border-amber-500/30"
        />
        <ImpairmentCard
          icon="〰️"
          title="Distortion"
          description="Signal shape changes due to non-linear medium characteristics."
          cause="Capacitance, inductance in copper at high frequencies"
          effect="Timing errors, sync loss between sender and receiver"
          mitigation="Equalization, higher quality cabling, shorter distances"
          color="from-purple-500/10 to-purple-500/5"
          border="border-purple-500/30"
        />
        <ImpairmentCard
          icon="⚡"
          title="Interference"
          description="External electromagnetic signals disrupting transmission."
          cause="Radio transmitters, other network cables, industrial equipment"
          effect="Cross-talk, packet corruption, connection drops"
          mitigation="Proper shielding, physical separation, frequency planning"
          color="from-rose-500/10 to-rose-500/5"
          border="border-rose-500/30"
        />
      </div>

      <div className="mt-4 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        <p className="text-[9px] font-mono text-gray-500">
          <strong className="text-cyan-400">Real-World Example:</strong> If you've ever experienced
          slow internet during a thunderstorm, that's electromagnetic interference from lightning.
          Similarly, running an Ethernet cable next to power lines can introduce noise and reduce
          your connection speed.
        </p>
      </div>
    </motion.div>
  );
}

function ImpairmentCard({ icon, title, description, cause, effect, mitigation, color, border }) {
  return (
    <div className={`p-4 rounded-lg bg-gradient-to-br ${color} border ${border}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <h4 className="text-[11px] font-semibold text-gray-200">{title}</h4>
      </div>
      <p className="text-[9px] font-mono text-gray-500 mb-2">{description}</p>
      <div className="space-y-1 text-[8px] font-mono">
        <div className="flex items-start gap-1">
          <span className="text-red-400 mt-0.5">🔴</span>
          <span className="text-gray-600">Cause: {cause}</span>
        </div>
        <div className="flex items-start gap-1">
          <span className="text-amber-400 mt-0.5">🟡</span>
          <span className="text-gray-600">Effect: {effect}</span>
        </div>
        <div className="flex items-start gap-1">
          <span className="text-green-400 mt-0.5">🟢</span>
          <span className="text-gray-600">Mitigation: {mitigation}</span>
        </div>
      </div>
    </div>
  );
}
