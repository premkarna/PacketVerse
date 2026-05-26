import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { compareMedia } from '../../services/physicalLayerApi';

/**
 * TransmissionMediaViewer — Interactive comparison of guided and unguided media types.
 * Shows speed, distance, latency, use cases, advantages, and disadvantages.
 */
export default function TransmissionMediaViewer() {
  const [data, setData] = useState(null);
  const [activeMedia, setActiveMedia] = useState(null);
  const [filterGuided, setFilterGuided] = useState('all'); // all, guided, unguided

  useEffect(() => {
    compareMedia()
      .then((res) => {
        setData(res);
        if (res.media?.length > 0) setActiveMedia(res.media[0]);
      })
      .catch(() => {});
  }, []);

  const filteredMedia = data?.media?.filter((m) => {
    if (filterGuided === 'guided') return m.is_guided;
    if (filterGuided === 'unguided') return !m.is_guided;
    return true;
  }) || [];

  const speedLabel = (speed) => {
    if (speed >= 1000) return `${(speed / 1000).toFixed(1)} Tbps`;
    if (speed >= 1) return `${speed.toFixed(0)} Gbps`;
    return `${(speed * 1000).toFixed(0)} Mbps`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Transmission Media Comparison
      </h3>

      {/* Filter */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        {[
          { id: 'all', label: 'All Media', icon: '📡' },
          { id: 'guided', label: 'Guided (Cables)', icon: '🔌' },
          { id: 'unguided', label: 'Unguided (Wireless)', icon: '📶' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterGuided(f.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[9px] font-mono transition-all ${
              filterGuided === f.id
                ? 'bg-indigo-600/20 text-indigo-300'
                : 'text-gray-700 hover:text-gray-500'
            }`}
          >
            <span>{f.icon}</span>
            {f.label}
          </button>
        ))}
      </div>

      {/* Media grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 mb-4">
        {filteredMedia.map((m) => (
          <button
            key={m.media_type}
            onClick={() => setActiveMedia(m)}
            className={`p-3 rounded-lg text-center transition-all ${
              activeMedia?.media_type === m.media_type
                ? 'bg-indigo-600/15 border border-indigo-500/40'
                : 'bg-[#060612] border border-[#1a1a4e]/40 hover:border-gray-700/60'
            }`}
          >
            <span className="text-xl block mb-1">{m.icon}</span>
            <p className="text-[9px] font-mono font-medium text-gray-300 truncate">{m.name}</p>
            <p className="text-[7px] font-mono text-gray-700">{speedLabel(m.max_speed_gbps)}</p>
            <span className={`text-[7px] font-mono ${m.is_guided ? 'text-indigo-500' : 'text-green-500'}`}>
              {m.is_guided ? '🔌 Guided' : '📶 Wireless'}
            </span>
          </button>
        ))}
      </div>

      {/* Active media detail */}
      {activeMedia && (
        <motion.div
          key={activeMedia.media_type}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lg bg-[#060612] border border-[#1a1a4e]/40"
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">{activeMedia.icon}</span>
            <div>
              <h4 className="text-sm font-semibold text-gray-200">{activeMedia.name}</h4>
              <p className="text-[9px] font-mono text-gray-600">{activeMedia.description}</p>
            </div>
          </div>

          {/* Specs */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            <SpecBox label="Max Speed" value={speedLabel(activeMedia.max_speed_gbps)} color="text-green-400" />
            <SpecBox label="Max Distance" value={activeMedia.max_distance_km >= 1000 ? `${(activeMedia.max_distance_km / 1000).toFixed(0)}k km` : `${activeMedia.max_distance_km} km`} color="text-cyan-400" />
            <SpecBox label="Latency/km" value={`${activeMedia.latency_per_km_ms} ms`} color="text-amber-400" />
          </div>

          {/* Use cases, advantages, disadvantages */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <p className="text-[9px] font-mono text-gray-600 mb-1">Use Cases</p>
              <ul className="space-y-0.5">
                {activeMedia.use_cases?.slice(0, 3).map((uc) => (
                  <li key={uc} className="text-[8px] font-mono text-gray-500 flex items-center gap-1">
                    <span className="text-indigo-400">▸</span> {uc}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[9px] font-mono text-green-500/60 mb-1">Advantages</p>
              <ul className="space-y-0.5">
                {activeMedia.advantages?.slice(0, 3).map((a) => (
                  <li key={a} className="text-[8px] font-mono text-gray-500 flex items-center gap-1">
                    <span className="text-green-400">+</span> {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[9px] font-mono text-red-500/60 mb-1">Disadvantages</p>
              <ul className="space-y-0.5">
                {activeMedia.disadvantages?.slice(0, 3).map((d) => (
                  <li key={d} className="text-[8px] font-mono text-gray-500 flex items-center gap-1">
                    <span className="text-red-400">−</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Summary */}
      {data?.recommendation && (
        <div className="mt-4 p-3 rounded-lg bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 border border-indigo-500/20">
          <p className="text-[9px] font-mono text-gray-500 leading-relaxed">{data.recommendation}</p>
        </div>
      )}
    </motion.div>
  );
}

function SpecBox({ label, value, color }) {
  return (
    <div className="p-2 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40 text-center">
      <p className="text-[7px] font-mono text-gray-700">{label}</p>
      <p className={`text-[10px] font-mono font-semibold ${color}`}>{value}</p>
    </div>
  );
}
