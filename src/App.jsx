import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from './hooks/useTheme';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';

const FeaturesSection = () => {
  const features = [
    {
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      title: 'Sequence Analysis',
      desc: 'Comprehensive physicochemical property calculation including MW, pI, instability index, and GRAVY score.',
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z',
      title: 'Composition Analysis',
      desc: 'Detailed amino acid composition with interactive pie and bar charts for visualization.',
      color: 'from-teal-500 to-teal-600',
    },
    {
      icon: 'M13 10V3L4 14h7v7l9-11h-7z',
      title: 'Hydrophobicity Plot',
      desc: 'Kyte-Doolittle hydropathy analysis with hydrophobic region highlighting.',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4z',
      title: 'Motif Detection',
      desc: 'Automated identification of functional motifs and conserved patterns in sequences.',
      color: 'from-amber-500 to-amber-600',
    },
    {
      icon: 'M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5',
      title: '3D Structure',
      desc: 'Interactive protein structure viewer with Mol* integration for molecular visualization.',
      color: 'from-rose-500 to-rose-600',
    },
    {
      icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
      title: 'AI Predictions',
      desc: 'Machine learning-based functional prediction with confidence scoring and analysis.',
      color: 'from-cyan-500 to-cyan-600',
    },
  ];

  return (
    <section id="features" className="scroll-mt-24 py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Features</span>
          <h2 className="text-3xl md:text-5xl font-bold text-dark dark:text-white mt-3 mb-4">
            Powerful Analysis Tools
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Everything you need for comprehensive protein sequence analysis and structural bioinformatics
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
              className="metric-card group"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-dark dark:text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${feature.color} scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-b-2xl" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const DocsSection = () => {
  return (
    <section id="docs" className="scroll-mt-24 py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Documentation</span>
          <h2 className="text-3xl md:text-5xl font-bold text-dark dark:text-white mt-3 mb-4">
            API & Integration
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Integrate Protein Analyzer AI into your bioinformatics pipeline
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="metric-card"
          >
            <h3 className="text-lg font-bold text-dark dark:text-white mb-4">REST API Endpoints</h3>
            <div className="space-y-3">
              {[
                { method: 'POST', path: '/api/analyze/sequence', desc: 'Analyze protein sequence' },
                { method: 'POST', path: '/api/analyze/uniprot/{id}', desc: 'Fetch and analyze by UniProt ID' },
                { method: 'POST', path: '/api/analyze/pdb/{id}', desc: 'Fetch and analyze by PDB ID' },
                { method: 'POST', path: '/api/predict/function', desc: 'Predict protein function' },
                { method: 'POST', path: '/api/analyze/mutation', desc: 'Analyze point mutations' },
                { method: 'GET', path: '/api/structure/{pdbId}', desc: 'Get 3D structure data' },
              ].map((endpoint) => (
                <div key={endpoint.path} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    endpoint.method === 'GET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {endpoint.method}
                  </span>
                  <div>
                    <code className="text-xs font-mono text-primary">{endpoint.path}</code>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{endpoint.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="metric-card"
          >
            <h3 className="text-lg font-bold text-dark dark:text-white mb-4">Quick Start</h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gray-900 dark:bg-gray-800 text-gray-100 font-mono text-xs leading-relaxed">
                <div className="flex items-center gap-2 mb-2 text-gray-500">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="ml-2 text-[10px]">Terminal</span>
                </div>
                <div className="space-y-1">
                  <p className="text-green-400"># Install CLI</p>
                  <p className="text-white">npm install -g protein-analyzer-cli</p>
                  <p className="text-green-400 mt-2"># Analyze a sequence</p>
                  <p className="text-white">protein-analyzer analyze --sequence MVHLTPEEK...</p>
                  <p className="text-green-400 mt-2"># Analyze by UniProt ID</p>
                  <p className="text-white">protein-analyzer analyze --uniprot P68871</p>
                  <p className="text-green-400 mt-2"># Export results</p>
                  <p className="text-white">protein-analyzer export --format pdf --output report.pdf</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

function App() {
  const { darkMode, toggleTheme } = useTheme();
  const [demoTrigger, setDemoTrigger] = useState(0);

  const handleAnalyzeClick = () => {
    document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDemoClick = () => {
    handleAnalyzeClick();
    setTimeout(() => setDemoTrigger(t => t + 1), 600);
  };

  return (
    <div className="min-h-screen bg-surface dark:bg-gray-900 text-dark dark:text-white transition-colors duration-300 overflow-x-hidden">
      <ParticleBackground />
      <Navbar darkMode={darkMode} toggleTheme={toggleTheme} />

      <AnimatePresence mode="wait">
        <motion.main
          key="main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Hero onAnalyzeClick={handleAnalyzeClick} onDemoClick={handleDemoClick} />
          <FeaturesSection />
          <Dashboard demoTrigger={demoTrigger} />
          <DocsSection />
          <Footer />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

export default App;
