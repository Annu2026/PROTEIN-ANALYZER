import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { chargeAtPH, calculateComposition } from '../utils/helpers';

const REPRESENTATIONS = [
  { id: 'cartoon', label: 'Cartoon', icon: '🌀' },
  { id: 'ribbon', label: 'Ribbon', icon: '🎀' },
  { id: 'ball+stick', label: 'Ball & Stick', icon: '⚛' },
  { id: 'spacefill', label: 'Spacefill', icon: '🔮' },
  { id: 'surface', label: 'Surface', icon: '🌐' },
  { id: 'wireframe', label: 'Wireframe', icon: '📐' },
  { id: 'backbone', label: 'Backbone', icon: '📏' },
  { id: 'trace', label: 'Trace', icon: '✏️' },
];

const COLOR_SCHEMES = [
  { id: 'chain', label: 'Chain', icon: '🔗' },
  { id: 'residue', label: 'Residue Type', icon: '🧬' },
  { id: 'secondary', label: 'Secondary Struct', icon: '📊' },
  { id: 'hydrophobicity', label: 'Hydrophobicity', icon: '💧' },
  { id: 'bfactor', label: 'B-Factor', icon: '🌡' },
  { id: 'rainbow', label: 'Rainbow', icon: '🌈' },
  { id: 'entity', label: 'Entity', icon: '📦' },
  { id: 'charge', label: 'Charge', icon: '⚡' },
];

const _repLabels = {
  cartoon: 'Cartoon — secondary structure schematic (helices, sheets, loops)',
  ribbon: 'Ribbon — smooth backbone trace through Cα atoms',
  'ball+stick': 'Ball & Stick — atomic detail with colored atoms and bonds',
  spacefill: 'Spacefill — van der Waals radii spheres for each atom',
  surface: 'Surface — molecular solvent-accessible surface',
  wireframe: 'Wireframe — thin lines along covalent bonds',
  backbone: 'Backbone — thick trace along backbone atoms only',
  trace: 'Trace — Cα backbone trace with simple lines',
};

const _colorLabels = {
  chain: 'Color by chain — distinct colors per polypeptide chain',
  residue: 'Color by residue type — amino acid property-based colors',
  secondary: 'Color by secondary structure — helices/sheets/loops',
  hydrophobicity: 'Color by hydrophobicity — Kyte-Doolittle scale',
  bfactor: 'Color by B-factor — crystallographic temperature factor',
  rainbow: 'Color by position — N→C terminus gradient',
  entity: 'Color by molecular entity — distinct polymer molecules',
  charge: 'Color by electrostatic charge at selected pH — blue=positive, red=negative, gray=neutral',
};

const PK_VALUES = {
  Nterm: 7.50, Cterm: 3.55,
  D: 4.05, E: 4.45, C: 9.00, Y: 10.00, H: 5.98, K: 10.00, R: 12.00,
};

const CHARGE_TYPES = { D: -1, E: -1, C: -1, Y: -1, H: 1, K: 1, R: 1 };

const AA_TO_3LETTER = {
  A:'ALA',R:'ARG',N:'ASN',D:'ASP',C:'CYS',Q:'GLN',E:'GLU',G:'GLY',
  H:'HIS',I:'ILE',L:'LEU',K:'LYS',M:'MET',F:'PHE',P:'PRO',S:'SER',
  T:'THR',W:'TRP',Y:'TYR',V:'VAL',
};

function getChargeColor(chargeFraction, chargeType) {
  if (chargeType > 0) {
    const v = Math.round(chargeFraction * 200);
    return `rgb(${200 - v}, ${200 - v}, 255)`;
  }
  const v = Math.round(chargeFraction * 200);
  return `rgb(255, ${200 - v}, ${200 - v})`;
}

const StructureViewer = ({ pdbId }) => {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const compRef = useRef(null);

  const [activeRep, setActiveRep] = useState('cartoon');
  const [activeColor, setActiveColor] = useState('chain');
  const [selectedChains, setSelectedChains] = useState([]);
  const [availableChains, setAvailableChains] = useState([]);
  const [structureInfo, setStructureInfo] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(null);
  const [transparency, setTransparency] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [chargePH, setChargePH] = useState(7.0);
  const [chargeData, setChargeData] = useState(null);
  const [sequenceExtracted, setSequenceExtracted] = useState('');

  useEffect(() => {
    return () => {
      if (stageRef.current) {
        try { stageRef.current.dispose(); } catch (e) {}
        stageRef.current = null;
        compRef.current = null;
      }
    };
  }, []);

  const clearRepresentations = useCallback(() => {
    if (compRef.current) {
      compRef.current.removeAllRepresentations();
    }
  }, []);

  const applyChargeRepresentation = useCallback((repType, alpha, sel) => {
    const stage = stageRef.current;
    const comp = compRef.current;
    if (!stage || !comp || !sequenceExtracted) return;

    clearRepresentations();

    const repName = repType === 'ball+stick' ? 'ball+stick' : repType === 'wireframe' ? 'wireframe' : repType === 'backbone' ? 'backbone' : repType === 'trace' ? 'trace' : repType === 'ribbon' ? 'ribbon' : repType === 'spacefill' ? 'spacefill' : repType === 'surface' ? 'surface' : 'cartoon';

    const compo = calculateComposition(sequenceExtracted);
    const counts = {};
    compo.forEach(a => { counts[a.aa] = a.count; });

    const pH = chargePH;
    const chargeInfo = { positive: [], negative: [], partial: [], neutral: [] };
    const totalRes = sequenceExtracted.length;

    for (const [aa, pk] of Object.entries(PK_VALUES)) {
      if (aa === 'Nterm' || aa === 'Cterm') continue;
      const count = counts[aa] || 0;
      if (count === 0) continue;
      const ct = CHARGE_TYPES[aa];
      const frac = ct > 0
        ? 1.0 / (1.0 + Math.pow(10, pH - pk))
        : 1.0 / (1.0 + Math.pow(10, pk - pH));
      const charged = ct > 0 ? frac : frac;
      if (charged > 0.5) {
        chargeInfo[ct > 0 ? 'positive' : 'negative'].push({ aa, count, frac, ct });
      } else if (charged > 0.05) {
        chargeInfo.partial.push({ aa, count, frac, ct });
      } else {
        chargeInfo.neutral.push({ aa, count });
      }
    }

    const pCount = chargeInfo.positive.reduce((s, r) => s + r.count, 0);
    const nCount = chargeInfo.negative.reduce((s, r) => s + r.count, 0);
    const partCount = chargeInfo.partial.reduce((s, r) => s + r.count, 0);
    const neutCount = totalRes - pCount - nCount - partCount;
    setChargeData({
      pH,
      netCharge: chargeAtPH(pH, compo),
      positive: pCount,
      negative: nCount,
      partial: partCount,
      neutral: neutCount,
      totalRes,
      details: chargeInfo,
    });

    const baseParams = { opacity: alpha, quality: 'high' };
    try {
      if (chargeInfo.positive.length > 0) {
        const selStr = chargeInfo.positive.map(r => AA_TO_3LETTER[r.aa]).join(',');
        comp.addRepresentation(repName, { ...baseParams, sele: sel ? `${sel} and (${selStr})` : selStr, color: '#3B82F6' });
      }
      if (chargeInfo.negative.length > 0) {
        const selStr = chargeInfo.negative.map(r => AA_TO_3LETTER[r.aa]).join(',');
        comp.addRepresentation(repName, { ...baseParams, sele: sel ? `${sel} and (${selStr})` : selStr, color: '#EF4444' });
      }
      if (chargeInfo.partial.length > 0) {
        const selStr = chargeInfo.partial.map(r => AA_TO_3LETTER[r.aa]).join(',');
        comp.addRepresentation(repName, { ...baseParams, sele: sel ? `${sel} and (${selStr})` : selStr, color: '#F59E0B' });
      }
      const allCharged = [...chargeInfo.positive, ...chargeInfo.negative, ...chargeInfo.partial];
      let restSel;
      if (allCharged.length > 0) {
        const chargedSel = allCharged.map(r => AA_TO_3LETTER[r.aa]).join(',');
        restSel = sel ? `${sel} and not (${chargedSel})` : `not (${chargedSel})`;
      } else {
        restSel = sel || 'ALL';
      }
      comp.addRepresentation(repName, { ...baseParams, sele: restSel, color: '#6B7280' });
    } catch (e) {
      try {
        comp.addRepresentation(repName, { ...baseParams, sele: sel, color: 'residueType' });
      } catch (e2) {
        console.warn('Charge rep failed:', e2);
      }
    }
    stage.autoView();
  }, [clearRepresentations, selectedChains, chargePH, sequenceExtracted]);

  const applyRepresentation = useCallback((repType, colorScheme, alpha) => {
    const stage = stageRef.current;
    const comp = compRef.current;
    if (!stage || !comp) return;

    if (colorScheme === 'charge') {
      const sel = selectedChains.length > 0 ? `/${selectedChains.join(',')}` : undefined;
      applyChargeRepresentation(repType, alpha, sel);
      return;
    }

    clearRepresentations();

    const sel = selectedChains.length > 0 ? `/${selectedChains.join(',')}` : undefined;

    const repMap = {
      cartoon: 'cartoon', ribbon: 'ribbon', 'ball+stick': 'ball+stick',
      spacefill: 'spacefill', surface: 'surface', wireframe: 'wireframe',
      backbone: 'backbone', trace: 'trace',
    };

    const colorMap = {
      chain: 'chainIndex', residue: 'residueType', secondary: 'secondaryStructure',
      hydrophobicity: 'hydrophobicity', bfactor: 'bfactor', rainbow: 'rainbow',
      entity: 'entityIndex',
    };

    const repName = repMap[repType] || 'cartoon';
    const colorName = colorMap[colorScheme] || 'chainIndex';

    try {
      comp.addRepresentation(repName, {
        sele: sel,
        color: colorName,
        opacity: alpha,
        quality: 'high',
        smooth: repType === 'cartoon',
      });
    } catch (e) {
      try {
        comp.addRepresentation(repName, { sele: sel, color: colorName, opacity: alpha });
      } catch (e2) {
        console.warn('Representation failed:', e2);
      }
    }
    stage.autoView();
  }, [clearRepresentations, selectedChains, applyChargeRepresentation]);

  useEffect(() => {
    applyRepresentation(activeRep, activeColor, transparency);
  }, [activeRep, activeColor, transparency, selectedChains, applyRepresentation, chargePH]);

  useEffect(() => {
    if (!pdbId || !containerRef.current) return;
    setLoading(true);
    setError(null);
    setSequenceExtracted('');

    const loadStructure = async () => {
      try {
        const NGL = await import('ngl');
        if (stageRef.current) {
          try { stageRef.current.dispose(); } catch (e) {}
          stageRef.current = null;
          compRef.current = null;
        }

        while (containerRef.current.firstChild) {
          containerRef.current.removeChild(containerRef.current.firstChild);
        }

        const stage = new NGL.Stage(containerRef.current, {
          backgroundColor: 'black',
          impostor: true,
          clipNear: 0,
          clipFar: 100,
        });
        stageRef.current = stage;

        stage.setSpin(true);

        const onLoadDone = (comp) => {
          compRef.current = comp;
          const chains = [];
          let seq = '';
          if (comp.structure && comp.structure.chainList) {
            for (let i = 0; i < comp.structure.chainList.length; i++) {
              const name = comp.structure.chainList[i].chainName;
              if (name && !chains.includes(name)) chains.push(name);
              const residues = comp.structure.chainList[i].residueStore;
              if (residues) {
                for (let j = 0; j < residues.length; j++) {
                  const r = residues[j];
                  if (r && typeof r.residueName === 'string') {
                    const one = r.residueName;
                    const inv = Object.entries(AA_TO_3LETTER).find(([,v]) => v === one);
                    if (inv) seq += inv[0];
                  }
                }
              }
            }
          }
          setSequenceExtracted(seq);
          setAvailableChains(chains);
          if (chains.length > 0) setSelectedChains([chains[0]]);
          applyRepresentation(activeRep, activeColor, transparency);
          setLoading(false);
        };

        const tryLoad = (url) =>
          stage.loadFile(url, { defaultRepresentation: false, ext: 'pdb' })
            .then(onLoadDone);

        fetch(`http://localhost:8000/api/structure/pdb-file/${pdbId}.pdb`)
          .then((r) => { if (!r.ok) throw new Error(`proxy ${r.status}`); return r.text(); })
          .then((text) => {
            const blobUrl = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
            return tryLoad(blobUrl).then(() => URL.revokeObjectURL(blobUrl));
          })
          .catch(() => tryLoad(`https://files.rcsb.org/download/${pdbId}.pdb`))
          .catch(() => tryLoad(`rcsb://${pdbId}`))
          .catch((err) => {
            console.error('All load attempts failed:', err);
            setError(`Failed to load PDB ${pdbId}: ${err.message}`);
            setLoading(false);
          });

        try {
          const resp = await fetch(`http://localhost:8000/api/analyze/pdb/${pdbId}`, { method: 'POST' });
          if (resp.ok) {
            const data = await resp.json();
            setStructureInfo(data);
          }
        } catch (e) {
          try {
            const resp2 = await fetch(`http://localhost:8000/api/structure/${pdbId}`);
            if (resp2.ok) {
              const data2 = await resp2.json();
              setStructureInfo(data2);
            }
          } catch (e2) {}
        }
      } catch (err) {
        console.error('NGL init error:', err);
        setError('Failed to initialize 3D viewer');
        setLoading(false);
      }
    };

    loadStructure();
  }, [pdbId]);

  const handleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const handleScreenshot = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.makeImage({ factor: 2, antialias: true, transparent: false })
      .then((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `structure_${pdbId || 'protein'}.png`;
        a.click();
        URL.revokeObjectURL(blob);
      });
  }, [pdbId]);

  const handleReset = useCallback(() => {
    const stage = stageRef.current;
    if (stage) {
      stage.autoView();
      stage.setSpin(true);
    }
  }, []);

  const handleChainToggle = useCallback((chain) => {
    setSelectedChains((prev) =>
      prev.includes(chain) ? prev.filter((c) => c !== chain) : [...prev, chain]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedChains([...availableChains]);
  }, [availableChains]);

  const handleSelectNone = useCallback(() => {
    setSelectedChains([]);
  }, []);

  return (
    <section id="structure" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="section-title">3D Structure Viewer</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {pdbId ? `PDB: ${pdbId}` : 'Enter a PDB ID to visualize'} — NGL Viewer
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pdbId && (
            <button onClick={handleScreenshot} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:border-primary/50 transition-all">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>Screenshot
            </button>
          )}
          <button onClick={handleFullscreen} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:border-primary/50 transition-all">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isFullscreen ? 'M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25' : 'M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m0 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15'} /></svg>
            {isFullscreen ? 'Exit' : 'Fullscreen'}
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="metric-card">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <div ref={containerRef} className="relative bg-black rounded-2xl overflow-hidden" style={{ minHeight: isFullscreen ? '100vh' : 500, width: '100%' }} />
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-2xl z-10">
                <div className="text-center">
                  <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-gray-400">Loading structure...</p>
                </div>
              </div>
            )}
            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-2xl z-10">
                <div className="text-center max-w-sm px-6">
                  <p className="text-red-400 text-sm mb-2">{error}</p>
                  <p className="text-gray-500 text-xs">The PDB ID may be invalid or the server unreachable.</p>
                </div>
              </div>
            )}
            {!pdbId && !loading && !error && (
              <div className="absolute inset-0 flex items-center justify-center bg-black rounded-2xl z-10">
                <div className="text-center">
                  <div className="text-5xl mb-4">🧬</div>
                  <p className="text-gray-400 text-sm">Enter a PDB ID above to visualize</p>
                </div>
              </div>
            )}

            <div className="absolute bottom-4 left-4 flex gap-1.5 z-20">
              <button onClick={handleReset} className="px-3 py-1.5 text-[10px] font-medium rounded-lg bg-white/10 text-gray-300 backdrop-blur-sm hover:bg-white/20 transition-all" title="Reset view & auto-rotate">↺ Reset</button>
              <button onClick={() => { const s = stageRef.current; if (s) s.setSpin(!s.spin); }} className="px-3 py-1.5 text-[10px] font-medium rounded-lg bg-white/10 text-gray-300 backdrop-blur-sm hover:bg-white/20 transition-all" title="Toggle auto-rotation">⟳ Spin</button>
            </div>

            <div className="absolute top-4 left-4 flex flex-col gap-1 z-20">
              <button onClick={() => { const s = stageRef.current; if (s) s.zoom(0.8); }} className="w-8 h-8 rounded-lg bg-white/10 text-gray-300 backdrop-blur-sm hover:bg-white/20 flex items-center justify-center text-sm" title="Zoom in">+</button>
              <button onClick={() => { const s = stageRef.current; if (s) s.zoom(1.25); }} className="w-8 h-8 rounded-lg bg-white/10 text-gray-300 backdrop-blur-sm hover:bg-white/20 flex items-center justify-center text-sm" title="Zoom out">−</button>
            </div>
          </div>

          <div className="lg:w-72 space-y-3">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2.5 flex items-center gap-1.5">
                <span>Representation</span>
                <span className="w-3.5 h-3.5 rounded-full inline-flex items-center justify-center text-[8px] bg-gray-200 dark:bg-gray-600 text-gray-500 cursor-help" onMouseEnter={() => setShowTooltip('rep')} onMouseLeave={() => setShowTooltip(null)}>?</span>
              </h4>
              {showTooltip === 'rep' && <div className="mb-2 p-2 rounded bg-gray-900 text-white text-[10px] leading-relaxed">{_repLabels[activeRep]}</div>}
              <div className="grid grid-cols-4 gap-1">
                {REPRESENTATIONS.map((rep) => (
                  <button key={rep.id} onClick={() => setActiveRep(rep.id)} className={`flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-lg text-[10px] font-medium transition-all ${activeRep === rep.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`} title={rep.label}>
                    <span className="text-sm">{rep.icon}</span>
                    <span className="leading-tight">{rep.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2.5 flex items-center gap-1.5">
                <span>Color Scheme</span>
                <span className="w-3.5 h-3.5 rounded-full inline-flex items-center justify-center text-[8px] bg-gray-200 dark:bg-gray-600 text-gray-500 cursor-help" onMouseEnter={() => setShowTooltip('color')} onMouseLeave={() => setShowTooltip(null)}>?</span>
              </h4>
              {showTooltip === 'color' && <div className="mb-2 p-2 rounded bg-gray-900 text-white text-[10px] leading-relaxed">{_colorLabels[activeColor]}</div>}
              <div className="grid grid-cols-4 gap-1">
                {COLOR_SCHEMES.map((cs) => (
                  <button key={cs.id} onClick={() => setActiveColor(cs.id)} className={`flex flex-col items-center gap-0.5 px-1.5 py-1.5 rounded-lg text-[10px] font-medium transition-all ${activeColor === cs.id ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`} title={cs.label}>
                    <span className="text-sm">{cs.icon}</span>
                    <span className="leading-tight">{cs.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Chains</h4>
              {availableChains.length > 0 ? (
                <>
                  <div className="flex gap-1.5 mb-2">
                    <button onClick={handleSelectAll} className="px-2 py-0.5 text-[9px] rounded bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600">All</button>
                    <button onClick={handleSelectNone} className="px-2 py-0.5 text-[9px] rounded bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600">None</button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {availableChains.map((chain) => (
                      <button key={chain} onClick={() => handleChainToggle(chain)} className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${selectedChains.includes(chain) ? 'bg-primary text-white shadow-sm' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>{chain}</button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-[10px] text-gray-400 italic">{pdbId ? 'Loading chains...' : 'No PDB loaded'}</p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Display</h4>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500">Opacity</span>
                <input type="range" min="0.1" max="1" step="0.1" value={transparency} onChange={(e) => setTransparency(parseFloat(e.target.value))} className="w-24 h-1.5 rounded-full appearance-none bg-gray-200 dark:bg-gray-700 accent-primary" />
                <span className="text-[10px] text-gray-500 w-6 text-right">{Math.round(transparency * 100)}%</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-accent/20">
              <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2.5 flex items-center gap-1.5">
                <span>Charge Analyzer</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              </h4>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-gray-500">pH</span>
                    <span className="text-xs font-bold text-accent">{chargePH.toFixed(1)}</span>
                  </div>
                  <input type="range" min="0" max="14" step="0.1" value={chargePH} onChange={(e) => setChargePH(parseFloat(e.target.value))} className="w-full h-1.5 rounded-full appearance-none bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 accent-accent" />
                  <div className="flex justify-between text-[8px] text-gray-400 mt-0.5"><span>0</span><span>7</span><span>14</span></div>
                </div>
                {chargeData ? (
                  <>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/50 dark:bg-gray-900/50">
                      <span className="text-[10px] text-gray-500">Net Charge</span>
                      <span className={`text-sm font-bold ${chargeData.netCharge > 0.5 ? 'text-blue-500' : chargeData.netCharge < -0.5 ? 'text-red-500' : 'text-gray-400'}`}>
                        {chargeData.netCharge > 0 ? '+' : ''}{chargeData.netCharge.toFixed(2)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" />Positive</span>
                        <span className="font-medium">{chargeData.positive}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />Negative</span>
                        <span className="font-medium">{chargeData.negative}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" />Partial</span>
                        <span className="font-medium">{chargeData.partial}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-400" />Neutral</span>
                        <span className="font-medium">{chargeData.neutral}</span>
                      </div>
                    </div>
                    {chargeData.totalRes > 0 && (
                      <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex">
                        <div style={{ width: `${(chargeData.positive / chargeData.totalRes) * 100}%` }} className="bg-blue-500 h-full transition-all" />
                        <div style={{ width: `${(chargeData.negative / chargeData.totalRes) * 100}%` }} className="bg-red-500 h-full transition-all" />
                        <div style={{ width: `${(chargeData.partial / chargeData.totalRes) * 100}%` }} className="bg-yellow-500 h-full transition-all" />
                        <div style={{ width: `${(chargeData.neutral / chargeData.totalRes) * 100}%` }} className="bg-gray-400 h-full transition-all" />
                      </div>
                    )}
                    {activeColor === 'charge' && (
                      <p className="text-[9px] text-gray-400 italic leading-relaxed">Structure colored by charge: <span className="text-blue-400">positive</span>, <span className="text-red-400">negative</span>, <span className="text-yellow-400">partial</span>, <span className="text-gray-400">neutral</span></p>
                    )}
                  </>
                ) : (
                  <p className="text-[10px] text-gray-400 italic">{sequenceExtracted ? 'Computing charge...' : 'Waiting for structure...'}</p>
                )}
              </div>
            </div>

            {structureInfo && (
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Structure Info</h4>
                <div className="space-y-1 text-[10px]">
                  <div className="flex justify-between"><span className="text-gray-500">Method</span><span className="font-medium">{structureInfo.method || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Chains</span><span className="font-medium">{availableChains.length || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Residues</span><span className="font-medium">{structureInfo.sequenceLength || sequenceExtracted.length || '—'}</span></div>
                  {structureInfo.structureTitle && (
                    <div><span className="text-gray-500 block mb-0.5">Title</span><span className="font-medium text-[9px] leading-snug block">{structureInfo.structureTitle}</span></div>
                  )}
                </div>
              </div>
            )}

            <div className="p-3 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-semibold text-primary">NGL Viewer</span>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed">
                Powered by NGL Viewer — professional molecular graphics in the browser.
                Supports PDB, mmCIF, SDF, MOL2, and more formats.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default StructureViewer;
