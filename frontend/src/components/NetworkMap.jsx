import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * NetworkMap — Visualizes the geographic journey of packets across the world.
 * Shows source, destination, and intermediate hops on a stylized map with
 * animated packet flow between locations.
 */
export default function NetworkMap({ hops }) {
  const [activeSegment, setActiveSegment] = useState(null);

  if (!hops || hops.length === 0) return null;

  // Filter hops with valid geo data
  const geoHops = hops.filter(
    (h) => h.geo && h.geo.country !== 'Unknown' && h.ip_address
  );

  if (geoHops.length < 2) {
    // Not enough geo data to show a map
    return (
      <div className="p-8 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
        <span className="text-3xl block mb-3">🌍</span>
        <p className="text-sm text-gray-500">
          Not enough geolocation data to render the network map.
          {hops.filter((h) => h.status === 'timeout').length > 0 &&
            ' Timeout hops have no location data.'}
        </p>
      </div>
    );
  }

  // Normalize geo coordinates for the map projection
  const normalizeLon = (lon) => ((lon + 180) / 360) * 100;
  const normalizeLat = (lat) => ((90 - lat) / 180) * 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300">
          🌍 Geographic Network Journey
        </h3>
        <span className="text-[10px] font-mono text-gray-600">
          {geoHops.length} locations &middot; {geoHops.length - 1} segments
        </span>
      </div>

      {/* Stylized World Map */}
      <div className="relative rounded-xl bg-[#060612] border border-[#1a1a4e]/60 overflow-hidden">
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]" 
          style={{
            backgroundImage: `
              linear-gradient(rgba(99,102,241,1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} 
        />

        <svg viewBox="0 0 100 50" className="w-full" preserveAspectRatio="xMidYMid meet">
          {/* Map background - simplified continent outlines */}
          {/* North America */}
          <path d="M8,18 L12,15 L15,16 L17,14 L20,15 L22,18 L23,22 L20,25 L16,26 L12,24 L8,22 Z" 
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.12)" strokeWidth="0.3" />
          {/* South America */}
          <path d="M20,28 L23,27 L25,29 L25,35 L23,38 L20,39 L18,36 L18,31 Z" 
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.12)" strokeWidth="0.3" />
          {/* Europe */}
          <path d="M45,15 L48,14 L51,15 L52,17 L50,19 L47,20 L44,19 L43,17 Z" 
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.12)" strokeWidth="0.3" />
          {/* Africa */}
          <path d="M46,22 L49,21 L52,22 L53,26 L52,32 L49,35 L46,36 L44,33 L43,28 L44,24 Z" 
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.12)" strokeWidth="0.3" />
          {/* Asia */}
          <path d="M55,14 L60,12 L65,13 L70,14 L73,17 L74,21 L72,24 L68,25 L63,24 L58,23 L55,20 L54,17 Z" 
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.12)" strokeWidth="0.3" />
          {/* Australia */}
          <path d="M72,35 L76,34 L79,35 L80,38 L78,41 L74,42 L71,40 L70,37 Z" 
            fill="rgba(99,102,241,0.06)" stroke="rgba(99,102,241,0.12)" strokeWidth="0.3" />

          {/* Connection lines between geo hops */}
          {geoHops.slice(0, -1).map((hop, i) => {
            const nextHop = geoHops[i + 1];
            const x1 = normalizeLon(hop.geo.longitude);
            const y1 = normalizeLat(hop.geo.latitude);
            const x2 = normalizeLon(nextHop.geo.longitude);
            const y2 = normalizeLat(nextHop.geo.latitude);
            const isActive = activeSegment === i;

            return (
              <g key={`line-${i}`}>
                {/* Great circle arc */}
                <path
                  d={`M${x1},${y1} Q${(x1 + x2) / 2 + 5},${(y1 + y2) / 2 - 5 - (i % 3) * 3} ${x2},${y2}`}
                  fill="none"
                  stroke={isActive ? 'rgba(99,102,241,0.6)' : 'rgba(99,102,241,0.2)'}
                  strokeWidth={isActive ? '0.6' : '0.4'}
                  strokeDasharray={isActive ? 'none' : '3 3'}
                />

                {/* Animated packet dot */}
                <motion.circle
                  r="1.2"
                  fill="#6366f1"
                  initial={{ opacity: 0 }}
                  animate={{
                    offsetDistance: ['0%', '100%'],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: 3 + i * 0.5,
                    repeat: Infinity,
                    delay: i * 0.8,
                    ease: 'linear',
                  }}
                  style={{
                    offsetPath: `path("M${x1},${y1} Q${(x1 + x2) / 2 + 5},${(y1 + y2) / 2 - 5 - (i % 3) * 3} ${x2},${y2}")`,
                  }}
                />
              </g>
            );
          })}

          {/* Node dots */}
          {geoHops.map((hop, i) => {
            const x = normalizeLon(hop.geo.longitude);
            const y = normalizeLat(hop.geo.latitude);
            const isDest = hop.is_destination;
            const isFirst = i === 0;

            return (
              <g
                key={`node-${i}`}
                onClick={() => setActiveSegment(activeSegment === i ? null : i)}
                style={{ cursor: 'pointer' }}
              >
                {/* Glow */}
                <circle
                  cx={x} cy={y}
                  r={isDest ? 4 : isFirst ? 3 : 2.5}
                  fill={isDest ? 'rgba(34,197,94,0.2)' : isFirst ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.15)'}
                  stroke="none"
                />
                {/* Core dot */}
                <circle
                  cx={x} cy={y}
                  r={isDest ? 2 : 1.5}
                  fill={isDest ? '#22c55e' : isFirst ? '#6366f1' : '#818cf8'}
                  stroke={isDest ? 'rgba(34,197,94,0.5)' : 'rgba(99,102,241,0.4)'}
                  strokeWidth="0.5"
                />
                {/* Label */}
                <text
                  x={x} y={y + (isDest ? 5 : 4)}
                  textAnchor="middle"
                  fill={isDest ? 'rgba(34,197,94,0.7)' : 'rgba(148,163,184,0.6)'}
                  fontSize="2.5"
                  fontFamily="monospace"
                >
                  {i === 0 ? 'You' : isDest ? hop.geo.city?.split(' ')[0] || 'Dest' : hop.geo.city?.split(' ')[0] || `H${i + 1}`}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend overlay */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span className="text-[8px] font-mono text-gray-600">Source</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-[8px] font-mono text-gray-600">Dest</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-300" />
              <span className="text-[8px] font-mono text-gray-600">Hop</span>
            </div>
          </div>
          <span className="text-[8px] font-mono text-gray-700">
            {geoHops[0].geo.city} → {geoHops[geoHops.length - 1].geo.city}
          </span>
        </div>
      </div>

      {/* Location timeline */}
      <div className="space-y-1.5">
        {geoHops.map((hop, i) => {
          const lat = hop.geo.latitude;
          const lon = hop.geo.longitude;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-2 text-[11px]"
            >
              <span className="flex-shrink-0">{hop.geo.flag}</span>
              <span className="text-gray-400 min-w-[80px]">{hop.geo.city}</span>
              <span className="text-gray-600 min-w-[100px] truncate">{hop.geo.country}</span>
              <span className="text-gray-600 font-mono">{hop.geo.isp}</span>
              {hop.latency_ms !== null && (
                <span className="text-cyan-400 font-mono ml-auto">{hop.latency_ms.toFixed(1)}ms</span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
