import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DEVICE_ICONS = {
  pc: '🖥️', router: '📡', switch: '🔗', server: '🖥️',
  firewall: '🛡️', access_point: '📶', cloud: '☁️',
};

const DEVICE_COLORS = {
  pc: 'from-blue-600 to-blue-800', router: 'from-indigo-600 to-purple-800',
  switch: 'from-cyan-600 to-teal-800', server: 'from-emerald-600 to-green-800',
  firewall: 'from-red-600 to-rose-800', access_point: 'from-amber-600 to-orange-800',
  cloud: 'from-gray-600 to-slate-800',
};

/**
 * TopologyBuilder — Drag-and-drop network topology builder.
 * Includes a device palette and an interactive canvas area.
 */
export default function TopologyBuilder({ deviceTemplates = [], selectedDevice, onSelectDevice, onAddEvent }) {
  const [canvasDevices, setCanvasDevices] = useState([]);
  const [nextId, setNextId] = useState(1);
  const [dragOver, setDragOver] = useState(null);
  const [mode, setMode] = useState('select'); // select | link | delete
  const [linking, setLinking] = useState(null);
  const [links, setLinks] = useState([]);

  const handleDragStart = (e, template) => {
    e.dataTransfer.setData('text/plain', JSON.stringify(template));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(null);
    try {
      const template = JSON.parse(e.dataTransfer.getData('text/plain'));
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left - 40;
      const y = e.clientY - rect.top - 30;
      const newDevice = {
        id: `dev-${nextId}`,
        name: `${template.name}-${nextId}`,
        type: template.type,
        icon: DEVICE_ICONS[template.type] || '📦',
        x: Math.max(10, Math.min(x, rect.width - 80)),
        y: Math.max(10, Math.min(y, rect.height - 60)),
        ip: template.default_ip || '',
        subnet: '255.255.255.0',
        gateway: '',
        mac: Array.from({length: 6}, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase()).join(':'),
        interfaces: template.interfaces || 1,
      };
      setCanvasDevices((prev) => [...prev, newDevice]);
      setNextId((id) => id + 1);
      onAddEvent?.({ type: 'device_added', message: `${newDevice.name} placed on canvas` });
    } catch { /* ignore */ }
  };

  const handleCanvasClick = (e) => {
    if (e.target === e.currentTarget) {
      onSelectDevice?.(null);
    }
  };

  const handleDeviceClick = (device) => {
    if (mode === 'link') {
      if (!linking) {
        setLinking(device);
      } else if (linking.id !== device.id) {
        const linkId = `link-${linking.id}-${device.id}`;
        setLinks((prev) => [...prev, {
          id: linkId, source: linking.id, target: device.id,
          label: `${linking.name} ↔ ${device.name}`,
        }]);
        setLinking(null);
        onAddEvent?.({ type: 'link_added', message: `Link: ${linking.name} ↔ ${device.name}` });
      }
    } else if (mode === 'delete') {
      setCanvasDevices((prev) => prev.filter((d) => d.id !== device.id));
      setLinks((prev) => prev.filter((l) => l.source !== device.id && l.target !== device.id));
      onSelectDevice?.(null);
      onAddEvent?.({ type: 'device_removed', message: `${device.name} removed` });
    } else {
      onSelectDevice?.(device);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(null);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          {['select', 'link', 'delete'].map((m) => (
            <button key={m} onClick={() => { setMode(m); setLinking(null); }}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono transition-all ${
                mode === m ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'
              }`}>
              {m === 'select' ? '🔍 Select' : m === 'link' ? '🔗 Link' : '🗑️ Delete'}
            </button>
          ))}
        </div>
        {linking && (
          <span className="text-[10px] text-cyan-400 font-mono">
            Click another device to link
          </span>
        )}
        <div className="flex-1" />
        <button onClick={() => { setCanvasDevices([]); setLinks([]); onSelectDevice?.(null); }}
          className="px-3 py-1.5 rounded-lg text-[10px] text-red-400 hover:bg-red-500/10 font-mono transition-all">
          Clear Canvas
        </button>
      </div>

      {/* Device Palette */}
      <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <span className="text-[10px] text-gray-600 font-mono self-center mr-2">Device Palette:</span>
        {deviceTemplates.map((t) => (
          <div key={t.id} draggable onDragStart={(e) => handleDragStart(e, t)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 cursor-grab active:cursor-grabbing hover:border-indigo-500/40 transition-all group">
            <span className="text-lg">{DEVICE_ICONS[t.type] || '📦'}</span>
            <div>
              <p className="text-[11px] font-medium text-gray-300">{t.name}</p>
              <p className="text-[8px] text-gray-600 font-mono">{t.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Canvas */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleCanvasClick}
        className={`relative w-full h-[500px] rounded-xl border-2 border-dashed transition-all overflow-hidden ${
          dragOver ? 'border-indigo-500/60 bg-indigo-500/5' : 'border-[#1a1a4e]/40 bg-[#060612]'
        }`}
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(99,102,241,0.08) 1px, transparent 0)`,
          backgroundSize: '24px 24px',
        }}
      >
        {canvasDevices.length === 0 && !dragOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 pointer-events-none">
            <span className="text-4xl mb-3">🔬</span>
            <p className="text-sm font-mono">Drag devices from the palette onto the canvas</p>
            <p className="text-[10px] font-mono mt-1">Or load a pre-built topology</p>
          </div>
        )}

        {/* Render Links */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-[1]">
          {links.map((link) => {
            const src = canvasDevices.find((d) => d.id === link.source);
            const tgt = canvasDevices.find((d) => d.id === link.target);
            if (!src || !tgt) return null;
            return (
              <line key={link.id}
                x1={src.x + 40} y1={src.y + 30}
                x2={tgt.x + 40} y2={tgt.y + 30}
                stroke="rgba(99,102,241,0.5)" strokeWidth="2"
                strokeDasharray="6 3" />
            );
          })}
        </svg>

        {/* Render Devices */}
        {canvasDevices.map((device) => (
          <motion.div key={device.id} initial={{ scale: 0 }} animate={{ scale: 1 }}
            onClick={(e) => { e.stopPropagation(); handleDeviceClick(device); }}
            style={{ left: device.x, top: device.y, position: 'absolute' }}
            className={`absolute w-20 h-[60px] rounded-xl cursor-pointer flex flex-col items-center justify-center z-10 transition-all ${
              linking?.id === device.id ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-[#060612]' :
              selectedDevice?.id === device.id ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-[#060612]' : ''
            }`}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${DEVICE_COLORS[device.type] || 'from-gray-600 to-gray-800'} flex items-center justify-center shadow-lg shadow-black/30`}>
              <span className="text-lg">{device.icon}</span>
            </div>
            <p className="text-[8px] text-gray-400 font-mono mt-1 truncate max-w-[80px] text-center">{device.name}</p>
          </motion.div>
        ))}

        {/* Link mode indicator */}
        {linking && (
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
            <p className="text-[10px] text-cyan-400 font-mono">
              Linking from: <strong>{linking.name}</strong>
            </p>
          </div>
        )}
      </div>

      {/* Stats */}
      {canvasDevices.length > 0 && (
        <div className="flex gap-4 text-[10px] text-gray-600 font-mono">
          <span>{canvasDevices.length} devices</span>
          <span>{links.length} links</span>
          <span>{canvasDevices.filter((d) => d.ip).length} configured</span>
        </div>
      )}
    </div>
  );
}
