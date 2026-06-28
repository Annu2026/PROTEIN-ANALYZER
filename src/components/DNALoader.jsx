import React from 'react';
import { motion } from 'framer-motion';

const DNA_LOADER_PAIRS = 12;

const DNALoader = ({ size = 60, text = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-12">
      <div className="relative" style={{ width: size * 1.8, height: size * 2.4 }}>
        {Array.from({ length: DNA_LOADER_PAIRS }, (_, i) => (
          <motion.div
            key={i}
            className="absolute left-1/2"
            style={{
              height: 2,
              width: size * 1.6,
              top: `${(i / DNA_LOADER_PAIRS) * 100}%`,
              x: '-50%',
            }}
          >
            <motion.div
              className="absolute h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: '#2563EB', left: 0 }}
              animate={{
                x: [0, size * 1.4, 0],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.08,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: '#14B8A6', right: 0 }}
              animate={{
                x: [0, -(size * 1.4), 0],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.08,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute h-px bg-gradient-to-r from-primary/40 via-accent/40 to-secondary/40"
              style={{ top: 1, left: 4, right: 4 }}
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.08 }}
            />
          </motion.div>
        ))}
      </div>
      <motion.p
        className="text-sm font-medium text-gray-500 dark:text-gray-400"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {text}
      </motion.p>
    </div>
  );
};

export default DNALoader;
