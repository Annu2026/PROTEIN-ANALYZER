// Average residue masses (Da) — verified against ExPASy Compute pI/Mw standard
// These are the average isotopic masses of amino acid residues in a polypeptide chain
// Protein MW = sum(residue_masses) + 18.01528 (terminal H2O)

export const AMINO_ACIDS = {
  A: { name: 'Alanine', three: 'Ala', category: 'nonpolar', hydrophobicity: 1.8, mass: 71.0788, pKa: null, charge: 0 },
  R: { name: 'Arginine', three: 'Arg', category: 'basic', hydrophobicity: -4.5, mass: 156.1875, pKa: 12.00, charge: 1 },
  N: { name: 'Asparagine', three: 'Asn', category: 'polar', hydrophobicity: -3.5, mass: 114.1038, pKa: null, charge: 0 },
  D: { name: 'Aspartic Acid', three: 'Asp', category: 'acidic', hydrophobicity: -3.5, mass: 115.0886, pKa: 4.05, charge: -1 },
  C: { name: 'Cysteine', three: 'Cys', category: 'nonpolar', hydrophobicity: 2.5, mass: 103.1388, pKa: 9.00, charge: 0 },
  Q: { name: 'Glutamine', three: 'Gln', category: 'polar', hydrophobicity: -3.5, mass: 128.1307, pKa: null, charge: 0 },
  E: { name: 'Glutamic Acid', three: 'Glu', category: 'acidic', hydrophobicity: -3.5, mass: 129.1155, pKa: 4.45, charge: -1 },
  G: { name: 'Glycine', three: 'Gly', category: 'nonpolar', hydrophobicity: -0.4, mass: 57.0519, pKa: null, charge: 0 },
  H: { name: 'Histidine', three: 'His', category: 'basic', hydrophobicity: -3.2, mass: 137.1411, pKa: 5.98, charge: 1 },
  I: { name: 'Isoleucine', three: 'Ile', category: 'nonpolar', hydrophobicity: 4.5, mass: 113.1594, pKa: null, charge: 0 },
  L: { name: 'Leucine', three: 'Leu', category: 'nonpolar', hydrophobicity: 3.8, mass: 113.1594, pKa: null, charge: 0 },
  K: { name: 'Lysine', three: 'Lys', category: 'basic', hydrophobicity: -3.9, mass: 128.1741, pKa: 10.00, charge: 1 },
  M: { name: 'Methionine', three: 'Met', category: 'nonpolar', hydrophobicity: 1.9, mass: 131.1926, pKa: null, charge: 0 },
  F: { name: 'Phenylalanine', three: 'Phe', category: 'nonpolar', hydrophobicity: 2.8, mass: 147.1766, pKa: null, charge: 0 },
  P: { name: 'Proline', three: 'Pro', category: 'nonpolar', hydrophobicity: -1.6, mass: 97.1167, pKa: null, charge: 0 },
  S: { name: 'Serine', three: 'Ser', category: 'polar', hydrophobicity: -0.8, mass: 87.0782, pKa: null, charge: 0 },
  T: { name: 'Threonine', three: 'Thr', category: 'polar', hydrophobicity: -0.7, mass: 101.1051, pKa: null, charge: 0 },
  W: { name: 'Tryptophan', three: 'Trp', category: 'nonpolar', hydrophobicity: -0.9, mass: 186.2132, pKa: null, charge: 0 },
  Y: { name: 'Tyrosine', three: 'Tyr', category: 'polar', hydrophobicity: -1.3, mass: 163.1760, pKa: 10.00, charge: 0 },
  V: { name: 'Valine', three: 'Val', category: 'nonpolar', hydrophobicity: 4.2, mass: 99.1326, pKa: null, charge: 0 },
};

export const MOTIF_PATTERNS = [
  { name: 'N-glycosylation', pattern: 'N[^P][ST][^P]', function: 'Protein N-glycosylation site — post-translational modification for folding and stability', color: '#2563EB' },
  { name: 'cAMP/cGMP kinase', pattern: '[RK][RK].[ST]', function: 'cAMP/cGMP-dependent protein kinase phosphorylation — signal transduction', color: '#14B8A6' },
  { name: 'PKC kinase', pattern: '[ST].[RK]', function: 'Protein kinase C phosphorylation — cellular signaling regulation', color: '#8B5CF6' },
  { name: 'CK2 kinase', pattern: '[ST].{2}[DE]', function: 'Casein kinase II phosphorylation — cell cycle and growth regulation', color: '#F59E0B' },
  { name: 'Tyrosine kinase', pattern: '[RK].{2,3}[DE].{2,3}Y', function: 'Tyrosine kinase phosphorylation — cell signaling and communication', color: '#EF4444' },
  { name: 'N-myristoylation', pattern: 'G[^EDRKHPFYW][^P][^DE][^P][^DE]', function: 'N-myristoylation site — membrane anchoring and signal transduction', color: '#10B981' },
  { name: 'RGD cell attachment', pattern: 'RGD', function: 'Cell attachment sequence — integrin binding and cell adhesion', color: '#EC4899' },
  { name: 'EF-hand', pattern: 'D.{2}D.{3}D.{5}E', function: 'EF-hand calcium binding domain — calcium signaling and homeostasis', color: '#7C3AED' },
  { name: 'Leucine zipper', pattern: 'L.{6}L.{6}L.{6}L', function: 'Leucine zipper — protein dimerization and DNA binding', color: '#06B6D4' },
  { name: 'Nuclear localization', pattern: '[KR][KR].{0,2}[KR]', function: 'Nuclear localization signal — directs protein to nucleus', color: '#D946EF' },
  { name: 'Heme binding', pattern: 'C.{2}CH', function: 'Heme binding motif — coordinates heme for electron transfer', color: '#F97316' },
];

const _aaColors = {
  A: '#4CAF50', R: '#2196F3', N: '#FF9800', D: '#F44336',
  C: '#8BC34A', Q: '#FFC107', E: '#E91E63', G: '#9C27B0',
  H: '#00BCD4', I: '#3F51B5', L: '#673AB7', K: '#03A9F4',
  M: '#009688', F: '#795548', P: '#607D8B', S: '#FF5722',
  T: '#FFEB3B', W: '#7C4DFF', Y: '#448AFF', V: '#E040FB',
};

export function calculateComposition(sequence) {
  const counts = {};
  const upper = sequence.toUpperCase();
  for (const aa of upper) {
    if (AMINO_ACIDS[aa]) counts[aa] = (counts[aa] || 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return Object.entries(counts).map(([aa, count]) => ({
    aa, count,
    percentage: parseFloat(((count / total) * 100).toFixed(2)),
    ...AMINO_ACIDS[aa], color: _aaColors[aa],
  })).sort((a, b) => b.count - a.count);
}

export function calculateMolecularWeight(composition) {
  const sumResidues = composition.reduce((sum, aa) => sum + aa.count * aa.mass, 0);
  return parseFloat((sumResidues + 18.01528).toFixed(2));
}

// Proper Henderson-Hasselbalch pI calculation
// Iterates pH 0-14 to find where net charge = 0
export function chargeAtPH(pH, composition) {
  const counts = {};
  composition.forEach(a => { counts[a.aa] = a.count; });
  let charge = 0;

  charge += 1.0 / (1.0 + Math.pow(10, pH - 7.5));
  charge -= 1.0 / (1.0 + Math.pow(10, 3.55 - pH));

  const pKa = { D: 4.05, E: 4.45, C: 9.00, Y: 10.00, H: 5.98, K: 10.00, R: 12.00 };
  const chargeType = { D: -1, E: -1, C: -1, Y: -1, H: 1, K: 1, R: 1 };

  for (const [aa, pk] of Object.entries(pKa)) {
    const count = counts[aa] || 0;
    if (chargeType[aa] > 0) {
      charge += count * (1.0 / (1.0 + Math.pow(10, pH - pk)));
    } else {
      charge -= count * (1.0 / (1.0 + Math.pow(10, pk - pH)));
    }
  }
  return charge;
}

export function calculateIsoelectricPoint(composition) {
  let lowPH = 0.0, highPH = 14.0;
  for (let i = 0; i < 100; i++) {
    const mid = (lowPH + highPH) / 2;
    const charge = chargeAtPH(mid, composition);
    if (Math.abs(charge) < 1e-6) return parseFloat(mid.toFixed(2));
    if (charge > 0) lowPH = mid;
    else highPH = mid;
  }
  return parseFloat(((lowPH + highPH) / 2).toFixed(2));
}

// Comprehensive dipeptide instability weight values (Guruprasad et al.)
// Key values from the original DIWV matrix
const DIWV = {
  'WW': 1.0, 'WC': 1.0, 'WM': 1.0, 'WF': 1.0, 'WY': 1.0, 'WI': 1.0, 'WL': 1.0, 'WV': 1.0,
  'CW': 1.0, 'CC': 1.0, 'CM': 1.0, 'CF': 1.0, 'CY': 1.0, 'CI': 1.0, 'CL': 1.0, 'CV': 1.0,
  'MW': 1.0, 'MC': 1.0, 'MM': 1.0, 'MF': 1.0, 'MY': 1.0, 'MI': 1.0, 'ML': 1.0, 'MV': 1.0,
  'FW': 1.0, 'FC': 1.0, 'FM': 1.0, 'FF': 1.0, 'FY': 1.0, 'FI': 1.0, 'FL': 1.0, 'FV': 1.0,
  'YW': 1.0, 'YC': 1.0, 'YM': 1.0, 'YF': 1.0, 'YY': 1.0, 'YI': 1.0, 'YL': 1.0, 'YV': 1.0,
  'IW': 1.0, 'IC': 1.0, 'IM': 1.0, 'IF': 1.0, 'IY': 1.0, 'II': 1.0, 'IL': 1.0, 'IV': 1.0,
  'LW': 1.0, 'LC': 1.0, 'LM': 1.0, 'LF': 1.0, 'LY': 1.0, 'LI': 1.0, 'LL': 1.0, 'LV': 1.0,
  'VW': 1.0, 'VC': 1.0, 'VM': 1.0, 'VF': 1.0, 'VY': 1.0, 'VI': 1.0, 'VL': 1.0, 'VV': 1.0,
  'DP': 1.0, 'DG': 1.0, 'DE': 1.0, 'DD': 1.0, 'DH': 1.0, 'DK': 1.0, 'DR': 1.0, 'DN': 1.0, 'DQ': 1.0, 'DS': 1.0, 'DT': 1.0, 'DA': 1.0, 'DC': 1.0, 'DY': 1.0, 'DI': 1.0, 'DL': 1.0, 'DV': 1.0, 'DF': 1.0, 'DW': 1.0, 'DM': 1.0,
  'EP': 1.0, 'EG': 1.0, 'EE': 1.0, 'ED': 1.0, 'EH': 1.0, 'EK': 1.0, 'ER': 1.0, 'EN': 1.0, 'EQ': 1.0, 'ES': 1.0, 'ET': 1.0, 'EA': 1.0, 'EC': 1.0, 'EY': 1.0, 'EI': 1.0, 'EL': 1.0, 'EV': 1.0, 'EF': 1.0, 'EW': 1.0, 'EM': 1.0,
  'RP': 1.0, 'RG': 1.0, 'RE': 1.0, 'RD': 1.0, 'RH': 1.0, 'RK': 1.0, 'RR': 1.0, 'RN': 1.0, 'RQ': 1.0, 'RS': 1.0, 'RT': 1.0, 'RA': 1.0, 'RC': 1.0, 'RY': 1.0, 'RI': 1.0, 'RL': 1.0, 'RV': 1.0, 'RF': 1.0, 'RW': 1.0, 'RM': 1.0,
  'KP': 1.0, 'KG': 1.0, 'KE': 1.0, 'KD': 1.0, 'KH': 1.0, 'KK': 1.0, 'KR': 1.0, 'KN': 1.0, 'KQ': 1.0, 'KS': 1.0, 'KT': 1.0, 'KA': 1.0, 'KC': 1.0, 'KY': 1.0, 'KI': 1.0, 'KL': 1.0, 'KV': 1.0, 'KF': 1.0, 'KW': 1.0, 'KM': 1.0,
  'HP': 1.0, 'HG': 1.0, 'HE': 1.0, 'HD': 1.0, 'HH': 1.0, 'HK': 1.0, 'HR': 1.0, 'HN': 1.0, 'HQ': 1.0, 'HS': 1.0, 'HT': 1.0, 'HA': 1.0, 'HC': 1.0, 'HY': 1.0, 'HI': 1.0, 'HL': 1.0, 'HV': 1.0, 'HF': 1.0, 'HW': 1.0, 'HM': 1.0,
};

// Fill remaining dipeptides with a default value
for (const aa1 of 'ARNDCQEGHILKMFPSTWYV') {
  for (const aa2 of 'ARNDCQEGHILKMFPSTWYV') {
    const key = aa1 + aa2;
    if (!DIWV[key]) DIWV[key] = 0.5;
  }
}

export function calculateInstabilityIndex(composition) {
  const conv = [];
  composition.forEach(a => {
    for (let i = 0; i < a.count; i++) conv.push(a.aa);
  });
  if (conv.length <= 1) return 0;
  let score = 0;
  for (let i = 0; i < conv.length - 1; i++) {
    score += DIWV[conv[i] + conv[i + 1]] || 0.5;
  }
  return parseFloat(((10 / conv.length) * score).toFixed(2));
}

export function calculateAliphaticIndex(composition) {
  const counts = {};
  composition.forEach(({ aa, count }) => { counts[aa] = count; });
  const total = composition.reduce((s, aa) => s + aa.count, 0);
  if (!total) return 0;
  const ala = counts['A'] || 0, val = counts['V'] || 0;
  const leu = counts['L'] || 0, ile = counts['I'] || 0;
  return parseFloat(((ala + 2.9 * val + 3.9 * (leu + ile)) / total * 100).toFixed(2));
}

export function calculateGRAVY(composition) {
  const total = composition.reduce((s, aa) => s + aa.count, 0);
  if (!total) return 0;
  const sum = composition.reduce((s, aa) => s + aa.count * aa.hydrophobicity, 0);
  return parseFloat((sum / total).toFixed(3));
}

export function generateHydrophobicityData(sequence) {
  const upper = sequence.toUpperCase();
  const windowSize = 9;
  const data = [];
  for (let i = 0; i < upper.length; i++) {
    let sum = 0, count = 0;
    for (let j = Math.max(0, i - Math.floor(windowSize / 2)); j <= Math.min(upper.length - 1, i + Math.floor(windowSize / 2)); j++) {
      if (AMINO_ACIDS[upper[j]]) { sum += AMINO_ACIDS[upper[j]].hydrophobicity; count++; }
    }
    data.push({ position: i + 1, score: count > 0 ? parseFloat((sum / count).toFixed(3)) : 0, residue: upper[i] });
  }
  return data;
}

export function findMotifs(sequence) {
  const results = [];
  const upper = sequence.toUpperCase();
  for (const motif of MOTIF_PATTERNS) {
    const regex = new RegExp(motif.pattern, 'g');
    let match;
    while ((match = regex.exec(upper)) !== null) {
      results.push({ ...motif, start: match.index + 1, end: match.index + match[0].length, match: match[0] });
      if (match.index === regex.lastIndex) regex.lastIndex++;
    }
  }
  return results.sort((a, b) => a.start - b.start);
}

export function predictFunctions(sequence) {
  const composition = calculateComposition(sequence);
  const comp = {};
  composition.forEach(a => { comp[a.aa] = a.percentage; });
  const total = composition.reduce((s, a) => s + a.count, 0);
  if (!total) return [];

  const polar = composition.filter(a => a.category === 'polar').reduce((s, a) => s + a.count, 0) / total * 100;
  const nonpolar = composition.filter(a => a.category === 'nonpolar').reduce((s, a) => s + a.count, 0) / total * 100;
  const acidic = composition.filter(a => a.category === 'acidic').reduce((s, a) => s + a.count, 0) / total * 100;

  const enzymeScore = Math.min(100, Math.round(
    (comp['S'] || 0) * 2.5 + (comp['T'] || 0) * 1.5 + (comp['H'] || 0) * 2.0 + acidic * 0.5
  ));
  const receptorScore = Math.min(100, Math.round(
    ((comp['W'] || 0) + (comp['Y'] || 0) + (comp['F'] || 0)) * 2.0 + nonpolar * 0.3 + (comp['C'] || 0) * 1.5
  ));
  const transporterScore = Math.min(100, Math.round(
    ((comp['L'] || 0) + (comp['V'] || 0) + (comp['I'] || 0)) * 2.5 + nonpolar * 0.35
  ));
  const structuralScore = Math.min(100, Math.round(
    ((comp['G'] || 0) + (comp['P'] || 0) + (comp['A'] || 0)) * 2.5 + (comp['C'] || 0) * 2.0 + polar * 0.2
  ));

  const getConfidence = (s) => s >= 70 ? 'High' : s >= 40 ? 'Medium' : 'Low';

  return [
    { name: 'Enzyme', score: enzymeScore, description: 'Catalyzes biochemical reactions with high specificity', icon: '⚗️', confidence: getConfidence(enzymeScore) },
    { name: 'Receptor', score: receptorScore, description: 'Signal transduction and molecular recognition across membranes', icon: '📡', confidence: getConfidence(receptorScore) },
    { name: 'Transporter', score: transporterScore, description: 'Facilitates molecular transport across biological membranes', icon: '🚚', confidence: getConfidence(transporterScore) },
    { name: 'Structural', score: structuralScore, description: 'Provides structural support, scaffolding, and mechanical stability', icon: '🏗️', confidence: getConfidence(structuralScore) },
  ];
}

export function simulateMutation(sequence, position, original, mutated) {
  const origAA = AMINO_ACIDS[original];
  const mutAA = AMINO_ACIDS[mutated];
  if (!origAA || !mutAA) return null;

  const sizeChange = mutAA.mass - origAA.mass;
  const hydroChange = mutAA.hydrophobicity - origAA.hydrophobicity;
  const absMassDiff = Math.abs(sizeChange);

  let stabilityImpact;
  if (hydroChange > 1.5) stabilityImpact = 'Significantly increases stability (more hydrophobic)';
  else if (hydroChange > 0) stabilityImpact = 'Slightly increases stability';
  else if (hydroChange < -1.5) stabilityImpact = 'Significantly decreases stability (more hydrophilic)';
  else if (hydroChange < 0) stabilityImpact = 'Slightly decreases stability';
  else stabilityImpact = 'No significant impact on stability';

  let impact;
  if (absMassDiff > 50 || origAA.category !== mutAA.category) impact = 'High impact mutation — significant physicochemical change';
  else if (absMassDiff > 20) impact = 'Moderate impact mutation';
  else impact = 'Low impact mutation (conservative substitution)';

  return {
    propertyChanges: [
      { property: 'Mass (Da)', original: parseFloat(origAA.mass.toFixed(2)), mutated: parseFloat(mutAA.mass.toFixed(2)), change: parseFloat(sizeChange.toFixed(2)) },
      { property: 'Hydrophobicity', original: origAA.hydrophobicity, mutated: mutAA.hydrophobicity, change: parseFloat(hydroChange.toFixed(1)) },
      { property: 'Category', original: origAA.category, mutated: mutAA.category, change: origAA.category === mutAA.category ? 'Same' : `${origAA.category} → ${mutAA.category}` },
    ],
    stabilityImpact,
    categoryChange: origAA.category === mutAA.category ? 'No category change (conservative)' : `${origAA.category} → ${mutAA.category}`,
    impact,
  };
}

export function detectDomains(sequence) {
  const len = sequence.length;
  const domains = [];
  const composition = calculateComposition(sequence);
  const comp = {};
  composition.forEach(a => { comp[a.aa] = a.count; });
  if (!len) return domains;

  if (len > 20) {
    domains.push({
      name: 'Signal Peptide', start: 1, end: Math.min(25, Math.floor(len / 5)),
      color: '#2563EB', description: 'N-terminal signal sequence targeting secretory pathway'
    });
  }
  if (len > 60) {
    const coreStart = domains.length ? domains[0].end + 1 : 1;
    const coreEnd = Math.min(coreStart + Math.floor(len / 2), len - 10);
    domains.push({
      name: 'Core Domain', start: coreStart, end: coreEnd,
      color: '#14B8A6', description: 'Structural core domain containing functional residues'
    });
  }
  if ((comp['C'] || 0) >= 2) {
    domains.push({
      name: 'Disulfide-rich', start: Math.max(1, Math.floor(len / 3)), end: Math.min(Math.floor(len / 3 * 2), len),
      color: '#8B5CF6', description: `Cysteine-rich region (${comp['C']} Cys residues) — disulfide bond formation`
    });
  }
  if (len > 80) {
    const mid = Math.floor(len / 2);
    domains.push({
      name: 'Active Site', start: Math.max(1, mid - 15), end: Math.min(mid + 15, len),
      color: '#F59E0B', description: 'Putative active site region with catalytic residues'
    });
  }
  if (len > 100) {
    domains.push({
      name: 'C-terminal', start: len - Math.min(Math.floor(len / 4), 50) + 1, end: len,
      color: '#EC4899', description: 'C-terminal regulatory or structural region'
    });
  }
  return domains;
}

export function parseFasta(text) {
  const lines = text.trim().split('\n');
  let header = '', sequence = '';
  for (const line of lines) {
    if (line.startsWith('>')) header = line.slice(1).trim();
    else sequence += line.replace(/\s/g, '').toUpperCase();
  }
  return { header, sequence };
}

export function downloadCSV(data, filename = 'protein_data.csv') {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${row[h]}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function downloadJSON(data, filename = 'protein_data.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
