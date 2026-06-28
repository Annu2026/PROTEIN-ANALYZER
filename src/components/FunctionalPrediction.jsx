import React from 'react';
import { motion } from 'framer-motion';

const FunctionalPrediction = ({ predictions }) => {
  if (!predictions || !predictions.length) {
    return (
      <section id="prediction" className="scroll-mt-24">
        <h2 className="section-title">Functional Prediction</h2>
        <div className="metric-card text-center py-12">
          <svg className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <p className="text-sm text-gray-500 dark:text-gray-400">Submit a sequence to see functional predictions.</p>
        </div>
      </section>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 70) return 'from-green-500 to-green-600';
    if (score >= 40) return 'from-yellow-500 to-yellow-600';
    return 'from-red-500 to-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 70) return 'bg-green-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <section id="prediction" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Functional Prediction</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">AI-powered function prediction</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {predictions.map((pred, idx) => (
          <motion.div
            key={pred.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.15 }}
            className="metric-card group"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl bg-gradient-to-br ${getScoreColor(pred.score)} shadow-lg`}>
                {pred.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-dark dark:text-white">{pred.name}</h4>
                  <span className="text-lg font-bold text-dark dark:text-white">{pred.score}%</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{pred.description}</p>
              </div>
            </div>

            <div className="relative h-3 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pred.score}%` }}
                transition={{ duration: 1.5, delay: idx * 0.15, ease: 'easeOut' }}
                className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${getScoreColor(pred.score)}`}
              />
              <motion.div
                className="absolute inset-y-0 left-0 w-full flex items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 + idx * 0.15 }}
              >
                <motion.div
                  className="h-full w-2 rounded-full bg-white/40"
                  animate={{ x: ['0%', '1000%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
              </motion.div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs">
              <span className={`px-2 py-0.5 rounded-full font-medium ${
                pred.score >= 70 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                pred.score >= 40 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {pred.score >= 70 ? 'High Confidence' : pred.score >= 40 ? 'Medium Confidence' : 'Low Confidence'}
              </span>
              <span className="text-gray-400">AI Prediction</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default FunctionalPrediction;
