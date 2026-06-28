import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const PIE_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'right', labels: { padding: 12, usePointStyle: true, font: { size: 11, family: 'Inter' } } },
    tooltip: {
      backgroundColor: 'rgba(15,23,42,0.9)', titleFont: { size: 13 }, bodyFont: { size: 12 },
      padding: 12, cornerRadius: 8, displayColors: true,
      callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw}%` },
    },
  },
};

const BAR_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(15,23,42,0.9)', titleFont: { size: 13 }, bodyFont: { size: 12 },
      padding: 12, cornerRadius: 8,
      callbacks: { label: (ctx) => `Count: ${ctx.raw}` },
    },
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 10, family: 'Inter' } } },
    y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10, family: 'Inter' }, stepSize: 1 } },
  },
};

const AminoAcidComposition = ({ composition }) => {
  const pieRef = useRef();

  if (!composition || !composition.length) return null;

  const sorted = [...composition].sort((a, b) => b.percentage - a.percentage);
  const labels = sorted.map(a => `${a.aa} (${a.three})`);
  const percentages = sorted.map(a => parseFloat(a.percentage));
  const counts = sorted.map(a => a.count);
  const colors = sorted.map(a => a.color);

  const pieData = { labels, datasets: [{ data: percentages, backgroundColor: colors, borderColor: '#ffffff', borderWidth: 2 }] };
  const barData = { labels: sorted.map(a => a.aa), datasets: [{ data: counts, backgroundColor: colors, borderRadius: 6 }] };

  const downloadChart = (id) => {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section id="composition" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Amino Acid Composition</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Distribution of amino acid residues</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="metric-card"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Pie Chart</h3>
            <button onClick={() => downloadChart('pie-chart')} className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </button>
          </div>
          <div className="h-[320px] flex items-center justify-center">
            <Pie ref={pieRef} id="pie-chart" data={pieData} options={PIE_OPTIONS} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="metric-card"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Bar Chart</h3>
            <button onClick={() => downloadChart('bar-chart')} className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </button>
          </div>
          <div className="h-[320px] flex items-center justify-center">
            <Bar id="bar-chart" data={barData} options={BAR_OPTIONS} />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AminoAcidComposition;
