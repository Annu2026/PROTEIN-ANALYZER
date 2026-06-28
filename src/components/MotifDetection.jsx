import React, { useState } from 'react';
import { motion } from 'framer-motion';

const MotifDetection = ({ motifs, sequence }) => {
  const [selectedMotif, setSelectedMotif] = useState(null);

  if (!motifs || !motifs.length) {
    return (
      <section id="motifs" className="scroll-mt-24">
        <h2 className="section-title">Motif Detection</h2>
        <div className="metric-card text-center py-12">
          <svg className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
          <p className="text-sm text-gray-500 dark:text-gray-400">No motifs detected. Submit a sequence to analyze.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="motifs" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Motif Detection</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Found {motifs.length} functional motif{motifs.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="space-y-3">
        {motifs.map((motif, idx) => (
          <motion.div
            key={`${motif.name}-${motif.start}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`metric-card cursor-pointer transition-all ${
              selectedMotif === idx ? 'ring-2 ring-primary/50 shadow-lg' : ''
            }`}
            onClick={() => setSelectedMotif(selectedMotif === idx ? null : idx)}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm text-white"
                style={{ backgroundColor: motif.color }}
              >
                {motif.name.slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="font-semibold text-dark dark:text-white text-sm">{motif.name}</h4>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                    {motif.start}-{motif.end}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{motif.function}</p>
                <div className="mt-2 flex items-center gap-2">
                  <code className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-primary">{motif.match}</code>
                  <span className="text-xs text-gray-400">Position {motif.start}</span>
                </div>

                {selectedMotif === idx && sequence && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 overflow-x-auto"
                  >
                    <div className="flex items-center gap-1 text-xs font-mono whitespace-nowrap">
                      <span className="text-gray-400 mr-2">... </span>
                      {sequence.slice(Math.max(0, motif.start - 11), motif.start - 1).split('').map((r, i) => (
                        <span key={`pre-${i}`} className="text-gray-400">{r}</span>
                      ))}
                      <span className="px-1.5 py-0.5 rounded bg-primary text-white font-bold" style={{ backgroundColor: motif.color }}>
                        {motif.match}
                      </span>
                      {sequence.slice(motif.end - 1, motif.end + 9).split('').map((r, i) => (
                        <span key={`post-${i}`} className="text-gray-400">{r}</span>
                      ))}
                      <span className="text-gray-400 ml-2"> ...</span>
                    </div>
                  </motion.div>
                )}
              </div>
              <div className="flex-shrink-0">
                <svg className={`w-5 h-5 text-gray-300 dark:text-gray-600 transition-transform ${selectedMotif === idx ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default MotifDetection;
