import React from 'react';
import { motion } from 'framer-motion';
import { downloadCSV, downloadJSON } from '../utils/helpers';

const DownloadCenter = ({ analysisData }) => {
  const handleDownload = (format) => {
    if (!analysisData) return;

    switch (format) {
      case 'csv':
        if (analysisData.composition) {
          const csvData = analysisData.composition.map(a => ({
            AminoAcid: a.aa,
            Name: a.name,
            Count: a.count,
            Percentage: a.percentage,
            Hydrophobicity: a.hydrophobicity,
          }));
          downloadCSV(csvData, 'protein_composition.csv');
        }
        break;
      case 'json':
        downloadJSON(analysisData, 'protein_analysis.json');
        break;
      case 'pdf':
        const { jsPDF } = require('jspdf');
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('Protein Analyzer AI - Report', 20, 20);
        doc.setFontSize(12);
        doc.text(`Sequence Length: ${analysisData.sequenceLength || 'N/A'}`, 20, 40);
        doc.text(`Molecular Weight: ${analysisData.molecularWeight || 'N/A'} Da`, 20, 50);
        doc.text(`Isoelectric Point: ${analysisData.isoelectricPoint || 'N/A'}`, 20, 60);
        doc.text(`Instability Index: ${analysisData.instabilityIndex || 'N/A'}`, 20, 70);
        doc.text(`Aliphatic Index: ${analysisData.aliphaticIndex || 'N/A'}`, 20, 80);
        doc.text(`GRAVY Score: ${analysisData.gravyScore || 'N/A'}`, 20, 90);

        if (analysisData.predictions) {
          doc.text('Functional Predictions:', 20, 110);
          analysisData.predictions.forEach((p, i) => {
            doc.text(`${p.name}: ${p.score}% confidence`, 25, 125 + i * 10);
          });
        }
        doc.save('protein_analysis_report.pdf');
        break;
    }
  };

  return (
    <section id="download" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">Download Center</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Export analysis results</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="metric-card"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              format: 'pdf',
              label: 'PDF Report',
              desc: 'Comprehensive analysis report',
              icon: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z',
              color: 'from-red-500 to-red-600',
              disabled: !analysisData,
            },
            {
              format: 'csv',
              label: 'CSV Spreadsheet',
              desc: 'Tabular data export',
              icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
              color: 'from-green-500 to-green-600',
              disabled: !analysisData,
            },
            {
              format: 'json',
              label: 'Export JSON',
              desc: 'Raw data for developers',
              icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
              color: 'from-purple-500 to-purple-600',
              disabled: !analysisData,
            },
          ].map(({ format, label, desc, icon, color, disabled }) => (
            <motion.button
              key={format}
              whileHover={disabled ? {} : { scale: 1.02 }}
              whileTap={disabled ? {} : { scale: 0.98 }}
              onClick={() => handleDownload(format)}
              disabled={disabled}
              className={`relative p-6 rounded-2xl text-left transition-all group ${
                disabled
                  ? 'bg-gray-50 dark:bg-gray-800/30 opacity-50 cursor-not-allowed'
                  : 'bg-gray-50 dark:bg-gray-800/50 hover:shadow-lg cursor-pointer'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                </svg>
              </div>
              <h4 className="font-semibold text-dark dark:text-white mb-1">{label}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p>
              <div className={`absolute inset-0 rounded-2xl ring-1 ring-inset ${disabled ? 'ring-gray-200 dark:ring-gray-700' : 'ring-transparent group-hover:ring-primary/30'} transition-all`} />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default DownloadCenter;
