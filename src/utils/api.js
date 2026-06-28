const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(error.message || 'Network error');
  }
}

export const analyzeProtein = {
  bySequence: (sequence, signal) =>
    request('/analyze/sequence', {
      method: 'POST',
      body: JSON.stringify({ sequence }),
      signal,
    }),
  byUniProt: (uniprotId, signal) =>
    request(`/analyze/uniprot/${uniprotId}`, { method: 'POST', signal }),
  byPDB: (pdbId, signal) =>
    request(`/analyze/pdb/${pdbId}`, { method: 'POST', signal }),
  byFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${API_BASE}/analyze/file`, {
      method: 'POST',
      body: formData,
    }).then((r) => {
      if (!r.ok) throw new Error('File upload failed');
      return r.json();
    });
  },
};

export const predictFunction = (sequence, signal) =>
  request('/predict/function', {
    method: 'POST',
    body: JSON.stringify({ sequence }),
    signal,
  });

export const analyzeMutation = (sequence, position, original, mutated, signal) =>
  request('/analyze/mutation', {
    method: 'POST',
    body: JSON.stringify({ sequence, position, original, mutated }),
    signal,
  });

export const fetchStructure = (pdbId) =>
  request(`/structure/${pdbId}`);

export const downloadReport = (type, data) =>
  request(`/report/${type}`, {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const analyzeDemo = () =>
  request('/analyze/demo', { method: 'POST' });
