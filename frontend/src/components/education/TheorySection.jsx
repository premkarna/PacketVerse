import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * TheorySection — Renders educational theory content with rich formatting.
 * Supports expandable sections and syntax-highlighted code blocks.
 */
export default function TheorySection({ block }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isExpandable = block.metadata?.expandable;
  const shouldTruncate = isExpandable && !isExpanded && block.content.length > 300;

  const renderContent = (text) => {
    // Render markdown-like formatting to JSX
    const lines = text.split('\n');
    const elements = [];
    let inTable = false;
    let tableRows = [];

    lines.forEach((line, i) => {
      // Table row detection
      if (line.startsWith('|') && line.endsWith('|')) {
        const cells = line.split('|').filter(c => c.trim());
        if (cells.length > 0) {
          inTable = true;
          // Check if it's a separator row (|---|)
          if (cells.every(c => /^[-:\s]+$/.test(c.trim()))) {
            tableRows.push({ type: 'separator', cells });
          } else {
            tableRows.push({ type: 'row', cells });
          }
          return;
        }
      } else if (inTable) {
        // Render accumulated table
        elements.push(renderTable(tableRows, i));
        tableRows = [];
        inTable = false;
      }

      // Bold headings
      if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
        const text = line.trim().replace(/^\*\*|\*\*$/g, '');
        elements.push(
          <p key={i} className="text-xs font-semibold text-gray-300 mt-3 mb-1.5">{text}</p>
        );
        return;
      }

      // Bullet points
      if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
        elements.push(
          <div key={i} className="flex items-start gap-2 text-[11px] text-gray-400 ml-1 mb-1">
            <span className="text-indigo-400 mt-0.5">▸</span>
            <span className="leading-relaxed">{renderInline(line.replace(/^[•-]\s*/, ''))}</span>
          </div>
        );
        return;
      }

      // Numbered lists
      const numMatch = line.trim().match(/^\d+\.\s+/);
      if (numMatch) {
        elements.push(
          <div key={i} className="flex items-start gap-2 text-[11px] text-gray-400 ml-1 mb-1">
            <span className="text-cyan-400 font-mono text-[10px] mt-0.5 w-4 flex-shrink-0">{numMatch[0]}</span>
            <span className="leading-relaxed">{renderInline(line.replace(/^\d+\.\s+/, ''))}</span>
          </div>
        );
        return;
      }

      // Regular text
      if (line.trim()) {
        elements.push(
          <p key={i} className="text-[11px] text-gray-400 leading-relaxed mb-1.5">
            {renderInline(line)}
          </p>
        );
      } else {
        elements.push(<div key={i} className="h-2" />);
      }
    });

    if (inTable && tableRows.length > 0) {
      elements.push(renderTable(tableRows, lines.length));
    }

    return elements;
  };

  const renderInline = (text) => {
    // Bold: **text**
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-gray-300 font-semibold">{part.slice(2, -2)}</strong>;
      }
      // Code: `text`
      const codeParts = part.split(/(`[^`]+`)/g);
      return codeParts.map((cp, j) => {
        if (cp.startsWith('`') && cp.endsWith('`')) {
          return (
            <code key={`${i}-${j}`} className="px-1 py-0.5 rounded text-[10px] font-mono bg-[#1a1a4e]/40 text-cyan-300 border border-[#1a1a4e]/60">
              {cp.slice(1, -1)}
            </code>
          );
        }
        return cp;
      });
    });
  };

  const renderTable = (rows, key) => {
    const isSeparator = (r) => r.type === 'separator';
    const headerRow = rows.find(r => !isSeparator(r));
    const dataRows = rows.filter(r => r !== headerRow && !isSeparator(r));

    return (
      <div key={key} className="overflow-x-auto my-3">
        <table className="w-full text-[11px] font-mono border-collapse">
          <thead>
            <tr>
              {(headerRow?.cells || []).map((cell, ci) => (
                <th key={ci} className="px-2 py-1.5 text-left text-gray-300 font-semibold border-b border-[#1a1a4e]/60 bg-[#0a0a1a]/50">
                  {cell.trim()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, ri) => (
              <tr key={ri} className="border-b border-[#1a1a4e]/30 hover:bg-indigo-500/5">
                {(row.cells || []).map((cell, ci) => (
                  <td key={ci} className="px-2 py-1.5 text-gray-400">{cell.trim()}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      {block.title && (
        <h4 className="text-sm font-semibold text-gray-200 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
          {block.title}
        </h4>
      )}

      <div className={shouldTruncate ? 'relative' : ''}>
        {shouldTruncate ? (
          <>
            <div className="overflow-hidden" style={{ maxHeight: isExpanded ? 'none' : '200px' }}>
              {renderContent(block.content)}
            </div>
            {!isExpanded && (
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#0a0a1a] to-transparent" />
            )}
          </>
        ) : (
          renderContent(block.content)
        )}

        {isExpandable && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-[10px] font-mono text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            {isExpanded ? '▲ Show less' : '▼ Read more'}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * CodeBlock — Syntax-highlighted code display.
 */
export function CodeBlock({ code, language, title }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="rounded-xl overflow-hidden border border-[#1a1a4e]/60">
      {title && (
        <div className="flex items-center justify-between px-4 py-2 bg-[#0a0a1a] border-b border-[#1a1a4e]/40">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-gray-600">{title}</span>
            {language && (
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {language}
              </span>
            )}
          </div>
          <button
            onClick={handleCopy}
            className="text-[10px] font-mono text-gray-600 hover:text-gray-400 transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}
      <pre className="p-4 bg-[#060612] overflow-x-auto">
        <code className="text-[11px] font-mono text-gray-300 leading-relaxed whitespace-pre">
          {code}
        </code>
      </pre>
    </div>
  );
}
