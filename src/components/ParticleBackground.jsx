import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const PARTICLE_TYPES = [
  { symbol: 'C', color: '#2563EB', size: 3 },
  { symbol: 'H', color: '#14B8A6', size: 2 },
  { symbol: 'O', color: '#EF4444', size: 3 },
  { symbol: 'N', color: '#8B5CF6', size: 2 },
  { symbol: 'S', color: '#F59E0B', size: 3 },
  { symbol: 'P', color: '#EC4899', size: 2 },
];

const ParticleBackground = () => {
  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      type: PARTICLE_TYPES[i % PARTICLE_TYPES.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 15 + Math.random() * 25,
      delay: Math.random() * 10,
      amplitudeX: 20 + Math.random() * 40,
      amplitudeY: 20 + Math.random() * 40,
      opacity: 0.15 + Math.random() * 0.25,
    })), []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full flex items-center justify-center text-[8px] font-bold"
          style={{
            left: `${p.x}%`, top: `${p.y}%`,
            width: p.type.size * 3, height: p.type.size * 3,
            backgroundColor: p.type.color,
            opacity: p.opacity,
            boxShadow: `0 0 ${p.type.size * 2}px ${p.type.color}40`,
          }}
          animate={{
            x: [0, p.amplitudeX, 0, -p.amplitudeX, 0],
            y: [0, p.amplitudeY, 0, -p.amplitudeY, 0],
            scale: [1, 1.2, 0.8, 1.1, 1],
            opacity: [p.opacity, p.opacity * 1.5, p.opacity * 0.5, p.opacity * 1.3, p.opacity],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        >
          {p.type.symbol}
        </motion.div>
      ))}
    </div>
  );
};

export default ParticleBackground;
