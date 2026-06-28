import React, { useState } from 'react';
import { motion } from 'framer-motion';

const DomainArchitecture = ({ domains: propDomains, sequenceLength = 170 }) => {
  const [hoveredDomain, setHoveredDomain] = useState(null);
  const [zoomStart, setZoomStart] = useState(0);
  const [zoomEnd, setZoomEnd] = useState(sequenceLength);
  const [isZoomed, setIsZoomed] = useState(false);

  const domains = (propDomains && propDomains.length ? propDomains : []).sort((a, b) => a.start - b.start);
  const totalLength = zoomEnd - zoomStart;

  const handleZoom = (start, end) => {
    setZoomStart(start);
    setZoomEnd(end);
    setIsZoomed(true);
  };

  const resetZoom = () => {
    setZoomStart(0);
    setZoomEnd(sequenceLength);
    setIsZoomed(false);
  };

  return (
    <section id="domains" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Domain Architecture</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Protein domain organization</p>
        </div>
        <div className="flex items-center gap-2">
          {isZoomed && (
            <button onClick={resetZoom} className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              Reset Zoom
            </button>
          )}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="metric-card"
      >
        <div className="relative py-8">
          <div className="relative h-20 bg-gray-50 dark:bg-gray-800/50 rounded-xl overflow-hidden" style={{ marginLeft: 60, marginRight: 60 }}>
            <div className="absolute inset-0 flex">
              {domains.filter(d => d.start >= zoomStart && d.end <= zoomEnd).map((domain) => {
                const left = ((domain.start - zoomStart) / totalLength) * 100;
                const width = ((domain.end - domain.start) / totalLength) * 100;
                return (
                  <motion.div
                    key={domain.name}
                    className="absolute top-0 bottom-0 flex items-center justify-center cursor-pointer transition-all"
                    style={{ left: `${left}%`, width: `${width}%`, minWidth: 20 }}
                    onMouseEnter={() => setHoveredDomain(domain)}
                    onMouseLeave={() => setHoveredDomain(null)}
                    whileHover={{
                      scale: 1.05,
                      zIndex: 10,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                    }}
                  >
                    <div
                      className="w-full h-full rounded-md flex items-center justify-center transition-all"
                      style={{
                        backgroundColor: domain.color + '30',
                        border: `2px solid ${domain.color}`,
                      }}
                    >
                      {width > 8 && (
                        <span className="text-[10px] font-semibold text-dark dark:text-white truncate px-1">
                          {domain.name}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 py-1">
              <span className="text-[10px] text-gray-400">{zoomStart + 1}</span>
              <span className="text-[10px] text-gray-400">{zoomEnd}</span>
            </div>
          </div>

          <div className="mt-4 flex justify-center gap-2">
            <button onClick={() => handleZoom(0, Math.min(100, sequenceLength))} className="px-3 py-1 text-xs rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              1-100
            </button>
            <button onClick={() => handleZoom(Math.max(0, sequenceLength - 100), sequenceLength)} className="px-3 py-1 text-xs rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              Last 100
            </button>
            <button onClick={resetZoom} className="px-3 py-1 text-xs rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
              Full Length
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {domains.map((domain) => (
            <div
              key={domain.name}
              className={`p-3 rounded-xl transition-all cursor-pointer ${
                hoveredDomain?.name === domain.name ? 'bg-gray-100 dark:bg-gray-700 scale-105' : 'bg-gray-50 dark:bg-gray-800/50'
              }`}
              onMouseEnter={() => setHoveredDomain(domain)}
              onMouseLeave={() => setHoveredDomain(null)}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: domain.color }} />
                <span className="text-xs font-semibold text-dark dark:text-white">{domain.name}</span>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">{domain.start}-{domain.end}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{domain.description}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default DomainArchitecture;
