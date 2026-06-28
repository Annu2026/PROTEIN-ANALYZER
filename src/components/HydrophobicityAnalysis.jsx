import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

const HydrophobicityAnalysis = ({ data }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!data || !data.length) return null;

  const labels = data.map(d => d.position);
  const scores = data.map(d => d.score);
  const highlightColors = data.map(d => d.score > 0 ? 'rgba(37,99,235,0.15)' : 'rgba(20,184,166,0.15)');

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Hydrophobicity Score',
        data: scores,
        borderColor: '#2563EB',
        backgroundColor: (ctx) => {
          const canvas = ctx.chart.canvas;
          const gradient = canvas.getContext('2d').createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(37,99,235,0.3)');
          gradient.addColorStop(1, 'rgba(37,99,235,0.02)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 6,
        pointBackgroundColor: '#2563EB',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#2563EB',
        pointHoverBorderWidth: 3,
        borderWidth: 2.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.9)',
        titleFont: { size: 13, family: 'Inter' },
        bodyFont: { size: 12, family: 'Inter' },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          title: (items) => `Position ${items[0].label}`,
          label: (ctx) => [
            `Score: ${ctx.parsed.y.toFixed(3)}`,
            `Residue: ${data[ctx.dataIndex]?.residue || ''}`,
            `Region: ${ctx.parsed.y > 0 ? 'Hydrophobic' : 'Hydrophilic'}`,
          ],
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10, family: 'Inter' }, maxTicksLimit: 20 },
        title: { display: true, text: 'Residue Position', font: { size: 11, family: 'Inter' } },
      },
      y: {
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: { font: { size: 10, family: 'Inter' } },
        title: { display: true, text: 'Hydrophobicity Score', font: { size: 11, family: 'Inter' } },
      },
    },
  };

  return (
    <section id="hydrophobicity" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Hydrophobicity Analysis</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Kyte-Doolittle hydropathy plot</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-primary" /> Hydrophobic
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-secondary" /> Hydrophilic
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="metric-card"
      >
        <div className="h-[400px]">
          <Line data={chartData} options={options} />
        </div>

        <div className="mt-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Summary</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <span className="text-xs text-gray-500 dark:text-gray-400">Hydrophobic Regions</span>
              <p className="text-sm font-semibold text-dark dark:text-white">{scores.filter(s => s > 0).length}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 dark:text-gray-400">Hydrophilic Regions</span>
              <p className="text-sm font-semibold text-dark dark:text-white">{scores.filter(s => s <= 0).length}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 dark:text-gray-400">Average Score</span>
              <p className="text-sm font-semibold text-dark dark:text-white">{(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(3)}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default HydrophobicityAnalysis;
