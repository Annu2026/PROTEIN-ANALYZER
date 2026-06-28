import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from './Sidebar';
import ProteinInputCard from './ProteinInputCard';
import ProteinOverview from './ProteinOverview';
import AminoAcidComposition from './AminoAcidComposition';
import HydrophobicityAnalysis from './HydrophobicityAnalysis';
import MotifDetection from './MotifDetection';
import DomainArchitecture from './DomainArchitecture';
import SequenceViewer from './SequenceViewer';
import StructureViewer from './StructureViewer';
import MutationAnalysis from './MutationAnalysis';
import FunctionalPrediction from './FunctionalPrediction';
import DownloadCenter from './DownloadCenter';
import DNALoader from './DNALoader';
import { analyzeProtein, analyzeDemo } from '../utils/api';
import {
  calculateComposition, calculateMolecularWeight, calculateIsoelectricPoint,
  calculateInstabilityIndex, calculateAliphaticIndex, calculateGRAVY,
  generateHydrophobicityData, findMotifs, predictFunctions, detectDomains,
} from '../utils/helpers';

const scrollToSection = (sectionId) => {
  const el = document.getElementById(sectionId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const Dashboard = ({ demoTrigger }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [sequence, setSequence] = useState('');
  const [pdbViewId, setPdbViewId] = useState(null);

  useEffect(() => {
    if (demoTrigger > 0) handleAnalyze('demo', null);
  }, [demoTrigger]);

  const handleSectionChange = useCallback((sectionId) => {
    setActiveSection(sectionId);
    setSidebarOpen(false);
    scrollToSection(sectionId);
  }, []);

  const handleAnalyze = useCallback(async (type, value) => {
    setIsLoading(true);
    const toastId = toast.loading('Analyzing protein sequence...');
    try {
      let result = null;

      if (type === 'demo') {
        result = await analyzeDemo();
      } else if (type === 'sequence') {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 30000);
          result = await analyzeProtein.bySequence(value, controller.signal);
          clearTimeout(timeout);
        } catch (fetchErr) {
          if (fetchErr.name === 'AbortError') throw new Error('Request timed out');
          const composition = calculateComposition(value);
          result = {
            sequenceLength: value.length,
            molecularWeight: calculateMolecularWeight(composition),
            isoelectricPoint: calculateIsoelectricPoint(composition),
            instabilityIndex: calculateInstabilityIndex(composition),
            aliphaticIndex: calculateAliphaticIndex(composition),
            gravyScore: calculateGRAVY(composition),
            composition,
            hydrophobicityData: generateHydrophobicityData(value),
            motifs: findMotifs(value),
            predictions: predictFunctions(value),
            domains: detectDomains(value),
            sequence: value,
            isOffline: true,
          };
          toast.warning('Backend unavailable — using offline analysis');
        }
      } else if (type === 'uniprot') {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 30000);
          result = await analyzeProtein.byUniProt(value, controller.signal);
          clearTimeout(timeout);
        } catch (fetchErr) {
          throw new Error(`Failed to fetch UniProt ID "${value}": ${fetchErr.message}`);
        }
      } else if (type === 'pdb') {
        setPdbViewId(value);
        analyzeProtein.byPDB(value).then((r) => {
          if (!r) return;
          setAnalysisData(r);
          if (r.sequence) setSequence(r.sequence);
          toast.update(toastId, {
            render: `Analysis complete — ${r.sequenceLength || 0} residues`,
            type: 'success', isLoading: false, autoClose: 3000,
          });
        }).catch(() => {
          toast.update(toastId, {
            render: `Showing 3D structure for PDB ${value}`,
            type: 'info', isLoading: false, autoClose: 3000,
          });
        });
        setIsLoading(false);
        return;
      } else if (type === 'file') {
        result = await analyzeProtein.byFile(value);
      }

      if (result) {
        setSequence(result.sequence || value);
        setAnalysisData(result);
        toast.update(toastId, {
          render: `Analysis complete — ${result.sequenceLength || result.sequence?.length || 0} residues`,
          type: 'success',
          isLoading: false,
          autoClose: 3000,
        });
        setTimeout(() => scrollToSection('overview'), 100);
      }
    } catch (err) {
      toast.update(toastId, {
        render: err.message || 'Analysis failed',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sections = [
    { id: 'overview', label: 'Overview', component: <ProteinOverview key="overview" data={analysisData} /> },
    { id: 'composition', label: 'Composition', component: <AminoAcidComposition key="composition" composition={analysisData?.composition} /> },
    { id: 'hydrophobicity', label: 'Hydrophobicity', component: <HydrophobicityAnalysis key="hydrophobicity" data={analysisData?.hydrophobicityData} /> },
    { id: 'motifs', label: 'Motifs', component: <MotifDetection key="motifs" motifs={analysisData?.motifs} sequence={sequence} /> },
    { id: 'domains', label: 'Domains', component: <DomainArchitecture key="domains" domains={analysisData?.domains} sequenceLength={analysisData?.sequenceLength || sequence.length} /> },
    { id: 'sequence', label: 'Sequence', component: <SequenceViewer key="sequence" sequence={sequence} /> },
    { id: 'structure', label: '3D Structure', component: <StructureViewer key="structure" pdbId={analysisData?.pdbId || pdbViewId} /> },
    { id: 'mutation', label: 'Mutation', component: <MutationAnalysis key="mutation" sequence={sequence} /> },
    { id: 'prediction', label: 'Prediction', component: <FunctionalPrediction key="prediction" predictions={analysisData?.predictions} /> },
    { id: 'download', label: 'Download', component: <DownloadCenter key="download" analysisData={{ ...analysisData, sequence }} /> },
  ];

  return (
    <section id="dashboard" className="scroll-mt-24 relative">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        style={{ zIndex: 9999 }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-dark dark:text-white">Analysis Dashboard</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {analysisData
                ? `Analysis complete — ${analysisData.sequenceLength || sequence.length} residues${analysisData.isOffline ? ' (offline mode)' : ''}${analysisData.proteinName ? ` — ${analysisData.proteinName}` : ''}`
                : 'Enter a protein sequence to begin'}
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        <div className="flex gap-8">
          <div className="hidden lg:block flex-shrink-0">
            <div className="sticky top-24 w-[220px]">
              <Sidebar
                activeSection={activeSection}
                onSectionChange={handleSectionChange}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
              />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-10">
            <ProteinInputCard onAnalyze={handleAnalyze} isLoading={isLoading} />

            {isLoading && (
              <div className="metric-card">
                <DNALoader text="Analyzing protein sequence..." />
              </div>
            )}

            {!isLoading && analysisData && (
              <AnimatePresence mode="wait">
                {sections.map(s => (
                  <motion.div
                    key={s.id}
                    id={s.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="scroll-mt-24"
                  >
                    {s.component}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}

            {!isLoading && !analysisData && pdbViewId && (
              <div id="structure" className="scroll-mt-24">
                <StructureViewer pdbId={pdbViewId} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
