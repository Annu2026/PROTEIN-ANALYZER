import React from 'react';
import { motion } from 'framer-motion';

const METRICS = [
  {
    key: 'sequenceLength', label: 'Sequence Length', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4',
    tooltip: 'Total number of amino acid residues in the protein sequence', color: 'from-blue-500 to-blue-600',
  },
  {
    key: 'molecularWeight', label: 'Mol. Weight (Da)', icon: 'M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3',
    tooltip: 'Molecular mass calculated from amino acid composition', color: 'from-teal-500 to-teal-600',
  },
  {
    key: 'isoelectricPoint', label: 'Isoelectric Point (pI)', icon: 'M20.59 13.41l-7.17 7.17a4 4 0 01-5.66 0L3.59 16.1a4 4 0 010-5.66l7.17-7.17a4 4 0 015.66 0l4.17 4.17a4 4 0 010 5.66z',
    tooltip: 'pH at which the protein carries no net electrical charge', color: 'from-purple-500 to-purple-600',
  },
  {
    key: 'instabilityIndex', label: 'Instability Index', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z',
    tooltip: 'Predicts protein stability in vitro (≤40 = stable, >40 = unstable)', color: 'from-amber-500 to-amber-600',
  },
  {
    key: 'aliphaticIndex', label: 'Aliphatic Index', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
    tooltip: 'Relative volume occupied by aliphatic side chains (thermostability)', color: 'from-rose-500 to-rose-600',
  },
  {
    key: 'gravyScore', label: 'GRAVY Score', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
    tooltip: 'Grand Average of Hydropathicity (positive = hydrophobic, negative = hydrophilic)', color: 'from-cyan-500 to-cyan-600',
  },
];

const ProteinOverview = ({ data }) => {
  if (!data) return null;

  const getValue = (key) => {
    if (!data) return '—';
    switch (key) {
      case 'sequenceLength': return data.sequenceLength?.toLocaleString() || '—';
      case 'molecularWeight': return data.molecularWeight ? `${data.molecularWeight}` : '—';
      case 'isoelectricPoint': return data.isoelectricPoint || '—';
      case 'instabilityIndex': return data.instabilityIndex ? `${data.instabilityIndex} ${data.instabilityIndex <= 40 ? '(Stable)' : '(Unstable)'}` : '—';
      case 'aliphaticIndex': return data.aliphaticIndex || '—';
      case 'gravyScore': return data.gravyScore || '—';
      default: return '—';
    }
  };

  return (
    <section id="overview" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Protein Overview</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Key physicochemical properties</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {METRICS.map((metric, index) => (
          <motion.div
            key={metric.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="metric-card group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${metric.color} bg-opacity-10 shadow-lg`}>
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={metric.icon} />
                </svg>
              </div>
              <div className="relative group/tip">
                <svg className="w-4 h-4 text-gray-300 dark:text-gray-600 cursor-help" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="absolute right-0 top-6 w-56 p-3 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-xl shadow-xl opacity-0 invisible group-hover/tip:opacity-100 group-hover/tip:visible transition-all duration-200 z-10 pointer-events-none">
                  {metric.tooltip}
                </div>
              </div>
            </div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">{metric.label}</p>
            <p className="text-xl md:text-2xl font-bold text-dark dark:text-white group-hover:scale-105 transition-transform origin-left">
              {getValue(metric.key)}
            </p>
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${metric.color} scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default ProteinOverview;
