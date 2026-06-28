import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AMINO_ACIDS, simulateMutation } from '../utils/helpers';

const AA_OPTIONS = Object.entries(AMINO_ACIDS).map(([aa, info]) => ({ value: aa, label: `${aa} - ${info.name}` }));

const MutationAnalysis = ({ sequence }) => {
  const [position, setPosition] = useState('');
  const [original, setOriginal] = useState('');
  const [mutated, setMutated] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = () => {
    if (!position || !original || !mutated) { setError('Please fill all fields'); return; }
    const pos = parseInt(position);
    if (isNaN(pos) || pos < 1) { setError('Invalid position'); return; }
    if (sequence && (pos > sequence.length)) { setError(`Position exceeds sequence length (${sequence.length})`); return; }
    if (!AMINO_ACIDS[original.toUpperCase()]) { setError(`Invalid residue: ${original}`); return; }
    if (!AMINO_ACIDS[mutated.toUpperCase()]) { setError(`Invalid residue: ${mutated}`); return; }
    setError('');

    const simResult = simulateMutation(sequence || '', pos, original.toUpperCase(), mutated.toUpperCase());
    setResult(simResult);
  };

  return (
    <section id="mutation" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Mutation Analysis</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Analyze single-point mutations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="metric-card"
        >
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Original Residue</label>
              <select
                value={original}
                onChange={(e) => setOriginal(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800/50 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all dark:text-white"
              >
                <option value="">Select</option>
                {AA_OPTIONS.filter(a => a.value !== mutated).map(a => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Position</label>
              <input
                value={position}
                onChange={(e) => setPosition(e.target.value.replace(/\D/, ''))}
                placeholder="e.g., 6"
                className="w-full px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800/50 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Mutated Residue</label>
              <select
                value={mutated}
                onChange={(e) => setMutated(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800/50 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all dark:text-white"
              >
                <option value="">Select</option>
                {AA_OPTIONS.filter(a => a.value !== original).map(a => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAnalyze}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Analyze Mutation
          </motion.button>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-xs text-red-500 flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </motion.p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="metric-card"
        >
          {result ? (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-dark dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center">
                  <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                Mutation Impact Analysis
              </h3>

              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <h4 className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-3">Property Changes</h4>
                <div className="space-y-2">
                  {result.propertyChanges.map((change) => (
                    <div key={change.property} className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 dark:text-gray-400">{change.property}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-red-500">{change.original}</span>
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                        <span className="font-medium text-green-500">{change.mutated}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${parseFloat(change.change) > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {change.change}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stability</span>
                  <p className="text-sm font-semibold text-dark dark:text-white mt-1">{result.stabilityImpact}</p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</span>
                  <p className="text-sm font-semibold text-dark dark:text-white mt-1">{result.categoryChange}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center">
              <svg className="w-16 h-16 text-gray-200 dark:text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <p className="text-sm text-gray-500 dark:text-gray-400">Submit a mutation to see analysis results</p>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default MutationAnalysis;
