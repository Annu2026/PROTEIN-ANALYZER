import React, { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { AMINO_ACIDS } from '../utils/helpers';

const PROPERTY_COLORS = {
  nonpolar: { bg: '#DBEAFE', text: '#1E40AF', label: 'Nonpolar' },
  polar: { bg: '#FEF3C7', text: '#92400E', label: 'Polar' },
  basic: { bg: '#DBEAFE', text: '#1E40AF', label: 'Basic' },
  acidic: { bg: '#FEE2E2', text: '#991B1B', label: 'Acidic' },
};

const SequenceViewer = ({ sequence = '' }) => {
  const [searchPos, setSearchPos] = useState('');
  const [colorMode, setColorMode] = useState('property');
  const [copied, setCopied] = useState(false);
  const [selectedRange, setSelectedRange] = useState(null);
  const containerRef = useRef();

  const lineLength = 60;

  const lines = useMemo(() => {
    const result = [];
    for (let i = 0; i < sequence.length; i += lineLength) {
      result.push({
        start: i + 1,
        end: Math.min(i + lineLength, sequence.length),
        residues: sequence.slice(i, i + lineLength).split(''),
      });
    }
    return result;
  }, [sequence]);

  const getColor = (aa) => {
    const info = AMINO_ACIDS[aa];
    if (!info) return { bg: '#F3F4F6', text: '#9CA3AF' };
    if (colorMode === 'property') return PROPERTY_COLORS[info.category] || { bg: '#F3F4F6', text: '#9CA3AF' };
    if (colorMode === 'hydrophobicity') {
      const h = info.hydrophobicity;
      if (h > 2) return { bg: '#DBEAFE', text: '#1E40AF' };
      if (h > 0) return { bg: '#E0E7FF', text: '#3730A3' };
      if (h > -2) return { bg: '#FEF3C7', text: '#92400E' };
      return { bg: '#FEE2E2', text: '#991B1B' };
    }
    return { bg: '#F3F4F6', text: '#9CA3AF' };
  };

  const isSelected = (lineIdx, residueIdx) => {
    if (!selectedRange) return false;
    const globalIdx = lineIdx * lineLength + residueIdx;
    return globalIdx >= selectedRange[0] && globalIdx < selectedRange[1];
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(sequence);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSearch = () => {
    const pos = parseInt(searchPos);
    if (isNaN(pos) || pos < 1 || pos > sequence.length) return;
    const lineIdx = Math.floor((pos - 1) / lineLength);
    if (containerRef.current) {
      const el = containerRef.current.querySelector(`[data-pos="${pos}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (!sequence) {
    return (
      <section id="sequence" className="scroll-mt-24">
        <h2 className="section-title">Sequence Viewer</h2>
        <div className="metric-card text-center py-12">
          <svg className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm text-gray-500 dark:text-gray-400">No sequence loaded.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="sequence" className="scroll-mt-24">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="section-title">Sequence Viewer</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{sequence.length} residues</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={colorMode}
            onChange={(e) => setColorMode(e.target.value)}
            className="px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 outline-none focus:border-primary/50"
          >
            <option value="property">By Property</option>
            <option value="hydrophobicity">By Hydrophobicity</option>
          </select>

          <div className="flex items-center gap-1">
            <input
              value={searchPos}
              onChange={(e) => setSearchPos(e.target.value.replace(/\D/, ''))}
              placeholder="Position"
              className="w-20 px-2 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 outline-none focus:border-primary/50"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} className="p-1.5 text-gray-400 hover:text-primary transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:border-primary/50 transition-all"
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </motion.button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(PROPERTY_COLORS).map(([key, val]) => (
          <span key={key} className="flex items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400">
            <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: val.bg, border: `1px solid ${val.text}20` }} />
            {val.label}
          </span>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="metric-card overflow-hidden"
      >
        <div
          ref={containerRef}
          className="overflow-x-auto overflow-y-auto max-h-[500px] font-mono text-xs leading-relaxed scrollbar-hide"
        >
          <table className="w-full">
            <tbody>
              {lines.map((line, lineIdx) => (
                <tr key={line.start} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="text-gray-400 dark:text-gray-600 text-[10px] pr-3 py-0.5 text-right select-none w-12 align-baseline">
                    {line.start}
                  </td>
                  <td className="py-0.5 whitespace-nowrap">
                    {line.residues.map((aa, rIdx) => {
                      const globalPos = line.start + rIdx;
                      const colors = getColor(aa);
                      const selected = isSelected(lineIdx, rIdx);
                      return (
                        <span
                          key={rIdx}
                          data-pos={globalPos}
                          className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-sm text-[10px] font-medium cursor-default transition-all hover:scale-125"
                          style={{
                            backgroundColor: selected ? '#8B5CF6' : colors.bg,
                            color: selected ? '#fff' : colors.text,
                          }}
                          title={`${aa} - Position ${globalPos}${AMINO_ACIDS[aa] ? ` (${AMINO_ACIDS[aa].name})` : ''}`}
                        >
                          {aa}
                        </span>
                      );
                    })}
                  </td>
                  <td className="text-gray-400 dark:text-gray-600 text-[10px] pl-3 py-0.5 text-right select-none w-12 align-baseline">
                    {line.end}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </section>
  );
};

export default SequenceViewer;
