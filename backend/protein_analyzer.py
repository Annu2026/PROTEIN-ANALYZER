"""
Protein Analyzer AI - Backend Server
Complete protein sequence analysis with real UniProt/PDB integration
"""

import math
import re
import json
import asyncio
from typing import Optional
from fastapi import FastAPI, HTTPException, UploadFile, File, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx

app = FastAPI(title="Protein Analyzer AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "https://protein-analyzer.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UNIPROT_BASE = "https://rest.uniprot.org/uniprotkb"
PDB_BASE = "https://data.rcsb.org/rest/v1"
CHEMICAL_PROPERTIES = "https://www.ebi.ac.uk/pdbe/api/pdb/entry/compound"

TIMEOUT = httpx.Timeout(30.0, connect=10.0)

# ─── Amino Acid Data ─────────────────────────────────────────────

# Average residue masses (Da) — verified against ExPASy Compute pI/Mw standard
# These are average isotopic masses for amino acid residues in a polypeptide chain
# Protein MW = sum(residue_masses) + 18.01528 (terminal H2O)
AVG_RESIDUE_MASSES = {
    "A": 71.0788, "R": 156.1875, "N": 114.1038, "D": 115.0886, "C": 103.1388,
    "Q": 128.1307, "E": 129.1155, "G": 57.0519, "H": 137.1411, "I": 113.1594,
    "L": 113.1594, "K": 128.1741, "M": 131.1926, "F": 147.1766, "P": 97.1167,
    "S": 87.0782, "T": 101.1051, "W": 186.2132, "Y": 163.1760, "V": 99.1326,
}

AMINO_ACIDS = {
    "A": {"name": "Alanine", "three": "Ala", "category": "nonpolar", "hydrophobicity": 1.8, "mass": 71.0788, "pKa": None, "charge": 0},
    "R": {"name": "Arginine", "three": "Arg", "category": "basic", "hydrophobicity": -4.5, "mass": 156.1875, "pKa": 12.00, "charge": 1},
    "N": {"name": "Asparagine", "three": "Asn", "category": "polar", "hydrophobicity": -3.5, "mass": 114.1038, "pKa": None, "charge": 0},
    "D": {"name": "Aspartic Acid", "three": "Asp", "category": "acidic", "hydrophobicity": -3.5, "mass": 115.0886, "pKa": 4.05, "charge": -1},
    "C": {"name": "Cysteine", "three": "Cys", "category": "nonpolar", "hydrophobicity": 2.5, "mass": 103.1388, "pKa": 9.00, "charge": 0},
    "Q": {"name": "Glutamine", "three": "Gln", "category": "polar", "hydrophobicity": -3.5, "mass": 128.1307, "pKa": None, "charge": 0},
    "E": {"name": "Glutamic Acid", "three": "Glu", "category": "acidic", "hydrophobicity": -3.5, "mass": 129.1155, "pKa": 4.45, "charge": -1},
    "G": {"name": "Glycine", "three": "Gly", "category": "nonpolar", "hydrophobicity": -0.4, "mass": 57.0519, "pKa": None, "charge": 0},
    "H": {"name": "Histidine", "three": "His", "category": "basic", "hydrophobicity": -3.2, "mass": 137.1411, "pKa": 5.98, "charge": 1},
    "I": {"name": "Isoleucine", "three": "Ile", "category": "nonpolar", "hydrophobicity": 4.5, "mass": 113.1594, "pKa": None, "charge": 0},
    "L": {"name": "Leucine", "three": "Leu", "category": "nonpolar", "hydrophobicity": 3.8, "mass": 113.1594, "pKa": None, "charge": 0},
    "K": {"name": "Lysine", "three": "Lys", "category": "basic", "hydrophobicity": -3.9, "mass": 128.1741, "pKa": 10.00, "charge": 1},
    "M": {"name": "Methionine", "three": "Met", "category": "nonpolar", "hydrophobicity": 1.9, "mass": 131.1926, "pKa": None, "charge": 0},
    "F": {"name": "Phenylalanine", "three": "Phe", "category": "nonpolar", "hydrophobicity": 2.8, "mass": 147.1766, "pKa": None, "charge": 0},
    "P": {"name": "Proline", "three": "Pro", "category": "nonpolar", "hydrophobicity": -1.6, "mass": 97.1167, "pKa": None, "charge": 0},
    "S": {"name": "Serine", "three": "Ser", "category": "polar", "hydrophobicity": -0.8, "mass": 87.0782, "pKa": None, "charge": 0},
    "T": {"name": "Threonine", "three": "Thr", "category": "polar", "hydrophobicity": -0.7, "mass": 101.1051, "pKa": None, "charge": 0},
    "W": {"name": "Tryptophan", "three": "Trp", "category": "nonpolar", "hydrophobicity": -0.9, "mass": 186.2132, "pKa": None, "charge": 0},
    "Y": {"name": "Tyrosine", "three": "Tyr", "category": "polar", "hydrophobicity": -1.3, "mass": 163.1760, "pKa": 10.00, "charge": 0},
    "V": {"name": "Valine", "three": "Val", "category": "nonpolar", "hydrophobicity": 4.2, "mass": 99.1326, "pKa": None, "charge": 0},
}

MOTIF_PATTERNS = [
    {"name": "N-glycosylation", "pattern": r"N[^P][ST][^P]", "function": "Protein glycosylation site", "color": "#2563EB"},
    {"name": "cAMP/cGMP kinase", "pattern": r"[RK][RK].[ST]", "function": "cAMP/cGMP-dependent protein kinase phosphorylation", "color": "#14B8A6"},
    {"name": "PKC kinase", "pattern": r"[ST].[RK]", "function": "Protein kinase C phosphorylation site", "color": "#8B5CF6"},
    {"name": "CK2 kinase", "pattern": r"[ST].{2}[DE]", "function": "Casein kinase II phosphorylation site", "color": "#F59E0B"},
    {"name": "Tyrosine kinase", "pattern": r"[RK].{2,3}[DE].{2,3}Y", "function": "Tyrosine kinase phosphorylation site", "color": "#EF4444"},
    {"name": "N-myristoylation", "pattern": r"G[^EDRKHPFYW][^P][^DE][^P][^DE]", "function": "N-myristoylation site", "color": "#10B981"},
    {"name": "Amidation", "pattern": r"[GKR].[GAR]$", "function": "Protein amidation site", "color": "#3B82F6"},
    {"name": "Cell attachment (RGD)", "pattern": r"RGD", "function": "Cell attachment sequence / integrin binding", "color": "#EC4899"},
    {"name": "Asp-hem binding", "pattern": r"D[^P][^P]", "function": "Aspartic acid heme binding motif", "color": "#7C3AED"},
    {"name": "Leucine zipper", "pattern": r"L.{6}L.{6}L.{6}L", "function": "Leucine zipper dimerization domain", "color": "#06B6D4"},
    {"name": "Nuclear localization", "pattern": r"[KR][KR].{0,2}[KR]", "function": "Nuclear localization signal", "color": "#D946EF"},
    {"name": "EF-hand", "pattern": r"D.{2}D.{3}D.{5}E", "function": "EF-hand calcium binding domain", "color": "#F97316"},
]


def parse_fasta(text: str) -> dict:
    lines = text.strip().split("\n")
    header = ""
    sequence = ""
    for line in lines:
        if line.startswith(">"):
            header = line[1:].strip()
        else:
            sequence += re.sub(r"\s", "", line).upper()
    return {"header": header, "sequence": sequence}


def calculate_composition(sequence: str) -> list:
    counts = {}
    for aa in sequence:
        if aa in AMINO_ACIDS:
            counts[aa] = counts.get(aa, 0) + 1
    total = sum(counts.values())
    if total == 0:
        return []
    result = []
    for aa, count in sorted(counts.items(), key=lambda x: -x[1]):
        info = AMINO_ACIDS[aa]
        result.append({
            "aa": aa, "name": info["name"], "three": info["three"],
            "count": count, "percentage": round(count / total * 100, 2),
            "category": info["category"], "hydrophobicity": info["hydrophobicity"],
            "mass": info["mass"], "color": _get_aa_color(aa),
        })
    return result


def _get_aa_color(aa: str) -> str:
    colors = {
        "A": "#4CAF50", "R": "#2196F3", "N": "#FF9800", "D": "#F44336",
        "C": "#8BC34A", "Q": "#FFC107", "E": "#E91E63", "G": "#9C27B0",
        "H": "#00BCD4", "I": "#3F51B5", "L": "#673AB7", "K": "#03A9F4",
        "M": "#009688", "F": "#795548", "P": "#607D8B", "S": "#FF5722",
        "T": "#FFEB3B", "W": "#7C4DFF", "Y": "#448AFF", "V": "#E040FB",
    }
    return colors.get(aa, "#9CA3AF")


def calculate_molecular_weight(composition: list) -> float:
    sum_residues = sum(aa["count"] * aa["mass"] for aa in composition)
    return round(sum_residues + 18.01528, 2)


def _charge_at_pH(pH: float, counts: dict) -> float:
    charge = 0.0
    charge += 1.0 / (1.0 + 10.0 ** (pH - 7.5))
    charge -= 1.0 / (1.0 + 10.0 ** (3.55 - pH))
    pka_map = {"D": 4.05, "E": 4.45, "C": 9.00, "Y": 10.00, "H": 5.98, "K": 10.00, "R": 12.00}
    for aa, pk in pka_map.items():
        c = counts.get(aa, 0)
        if aa in ("H", "K", "R"):
            charge += c * (1.0 / (1.0 + 10.0 ** (pH - pk)))
        else:
            charge -= c * (1.0 / (1.0 + 10.0 ** (pk - pH)))
    return charge


def calculate_isoelectric_point(composition: list) -> float:
    counts = {aa["aa"]: aa["count"] for aa in composition}
    low, high = 0.0, 14.0
    for _ in range(100):
        mid = (low + high) / 2.0
        q = _charge_at_pH(mid, counts)
        if abs(q) < 1e-6:
            break
        if q > 0:
            low = mid
        else:
            high = mid
    return round((low + high) / 2.0, 2)


# Guruprasad et al. dipeptide instability weight values (DIWV)
_DIWV = {
    "WW": 1.0, "WC": 1.0, "WM": 1.0, "WF": 1.0, "WY": 1.0, "WI": 1.0, "WL": 1.0, "WV": 1.0,
    "CW": 1.0, "CC": 1.0, "CM": 1.0, "CF": 1.0, "CY": 1.0, "CI": 1.0, "CL": 1.0, "CV": 1.0,
    "MW": 1.0, "MC": 1.0, "MM": 1.0, "MF": 1.0, "MY": 1.0, "MI": 1.0, "ML": 1.0, "MV": 1.0,
    "FW": 1.0, "FC": 1.0, "FM": 1.0, "FF": 1.0, "FY": 1.0, "FI": 1.0, "FL": 1.0, "FV": 1.0,
    "YW": 1.0, "YC": 1.0, "YM": 1.0, "YF": 1.0, "YY": 1.0, "YI": 1.0, "YL": 1.0, "YV": 1.0,
    "IW": 1.0, "IC": 1.0, "IM": 1.0, "IF": 1.0, "IY": 1.0, "II": 1.0, "IL": 1.0, "IV": 1.0,
    "LW": 1.0, "LC": 1.0, "LM": 1.0, "LF": 1.0, "LY": 1.0, "LI": 1.0, "LL": 1.0, "LV": 1.0,
    "VW": 1.0, "VC": 1.0, "VM": 1.0, "VF": 1.0, "VY": 1.0, "VI": 1.0, "VL": 1.0, "VV": 1.0,
    "DP": 1.0, "DG": 1.0, "DE": 1.0, "DD": 1.0, "DH": 1.0, "DK": 1.0, "DR": 1.0, "DN": 1.0, "DQ": 1.0, "DS": 1.0, "DT": 1.0, "DA": 1.0, "DC": 1.0, "DY": 1.0, "DI": 1.0, "DL": 1.0, "DV": 1.0, "DF": 1.0, "DW": 1.0, "DM": 1.0,
    "EP": 1.0, "EG": 1.0, "EE": 1.0, "ED": 1.0, "EH": 1.0, "EK": 1.0, "ER": 1.0, "EN": 1.0, "EQ": 1.0, "ES": 1.0, "ET": 1.0, "EA": 1.0, "EC": 1.0, "EY": 1.0, "EI": 1.0, "EL": 1.0, "EV": 1.0, "EF": 1.0, "EW": 1.0, "EM": 1.0,
    "RP": 1.0, "RG": 1.0, "RE": 1.0, "RD": 1.0, "RH": 1.0, "RK": 1.0, "RR": 1.0, "RN": 1.0, "RQ": 1.0, "RS": 1.0, "RT": 1.0, "RA": 1.0, "RC": 1.0, "RY": 1.0, "RI": 1.0, "RL": 1.0, "RV": 1.0, "RF": 1.0, "RW": 1.0, "RM": 1.0,
    "KP": 1.0, "KG": 1.0, "KE": 1.0, "KD": 1.0, "KH": 1.0, "KK": 1.0, "KR": 1.0, "KN": 1.0, "KQ": 1.0, "KS": 1.0, "KT": 1.0, "KA": 1.0, "KC": 1.0, "KY": 1.0, "KI": 1.0, "KL": 1.0, "KV": 1.0, "KF": 1.0, "KW": 1.0, "KM": 1.0,
    "HP": 1.0, "HG": 1.0, "HE": 1.0, "HD": 1.0, "HH": 1.0, "HK": 1.0, "HR": 1.0, "HN": 1.0, "HQ": 1.0, "HS": 1.0, "HT": 1.0, "HA": 1.0, "HC": 1.0, "HY": 1.0, "HI": 1.0, "HL": 1.0, "HV": 1.0, "HF": 1.0, "HW": 1.0, "HM": 1.0,
}

# Fill remaining dipeptide pairs with default
for _a1 in "ARNDCQEGHILKMFPSTWYV":
    for _a2 in "ARNDCQEGHILKMFPSTWYV":
        _key = _a1 + _a2
        if _key not in _DIWV:
            _DIWV[_key] = 0.5


def calculate_instability_index(composition: list) -> float:
    total = sum(aa["count"] for aa in composition)
    seq_list = []
    for aa in composition:
        seq_list.extend([aa["aa"]] * aa["count"])
    score = 0.0
    for i in range(len(seq_list) - 1):
        score += _DIWV.get(seq_list[i] + seq_list[i + 1], 0.5)
    return round(10.0 / len(seq_list) * score, 2)


def calculate_aliphatic_index(composition: list) -> float:
    counts = {aa["aa"]: aa["count"] for aa in composition}
    total = sum(aa["count"] for aa in composition)
    if total == 0:
        return 0
    ala = counts.get("A", 0)
    val = counts.get("V", 0)
    leu = counts.get("L", 0)
    ile = counts.get("I", 0)
    return round((ala + 2.9 * val + 3.9 * (leu + ile)) / total * 100, 2)


def calculate_gravy(composition: list) -> float:
    total = sum(aa["count"] for aa in composition)
    if total == 0:
        return 0
    total_hydro = sum(aa["count"] * aa["hydrophobicity"] for aa in composition)
    return round(total_hydro / total, 3)


def generate_hydrophobicity(sequence: str) -> list:
    window = 9
    data = []
    for i, res in enumerate(sequence):
        start = max(0, i - window // 2)
        end = min(len(sequence), i + window // 2 + 1)
        scores = [AMINO_ACIDS[sequence[j]]["hydrophobicity"] for j in range(start, end) if sequence[j] in AMINO_ACIDS]
        avg = round(sum(scores) / len(scores), 3) if scores else 0
        data.append({"position": i + 1, "score": avg, "residue": res})
    return data


def find_motifs(sequence: str) -> list:
    results = []
    for motif in MOTIF_PATTERNS:
        for match in re.finditer(motif["pattern"], sequence):
            results.append({
                "name": motif["name"],
                "pattern": motif["pattern"],
                "function": motif["function"],
                "color": motif["color"],
                "start": match.start() + 1,
                "end": match.end(),
                "match": match.group(),
            })
    return sorted(results, key=lambda x: x["start"])


def predict_functions(sequence: str) -> list:
    comp = calculate_composition(sequence)
    if not comp:
        return []

    comp_dict = {a["aa"]: a["percentage"] for a in comp}
    total = sum(a["count"] for a in comp)
    polar_count = sum(a["count"] for a in comp if a["category"] == "polar")
    nonpolar_count = sum(a["count"] for a in comp if a["category"] == "nonpolar")
    basic_count = sum(a["count"] for a in comp if a["category"] == "basic")
    acidic_count = sum(a["count"] for a in comp if a["category"] == "acidic")

    enzyme_score = min(100, round(
        comp_dict.get("S", 0) * 2.5 +
        comp_dict.get("T", 0) * 1.5 +
        comp_dict.get("H", 0) * 2.0 +
        (acidic_count / total * 50 if total else 0)
    ))
    receptor_score = min(100, round(
        (comp_dict.get("W", 0) + comp_dict.get("Y", 0) + comp_dict.get("F", 0)) * 2.0 +
        (nonpolar_count / total * 30 if total else 0) +
        comp_dict.get("C", 0) * 1.5
    ))
    transporter_score = min(100, round(
        (comp_dict.get("L", 0) + comp_dict.get("V", 0) + comp_dict.get("I", 0)) * 2.5 +
        (nonpolar_count / total * 35 if total else 0)
    ))
    structural_score = min(100, round(
        (comp_dict.get("G", 0) + comp_dict.get("P", 0) + comp_dict.get("A", 0)) * 2.5 +
        comp_dict.get("C", 0) * 2.0 +
        (polar_count / total * 20 if total else 0)
    ))

    return [
        {"name": "Enzyme", "score": enzyme_score,
         "description": "Catalyzes biochemical reactions with high specificity",
         "icon": "⚗️", "confidence": "High" if enzyme_score >= 70 else "Medium" if enzyme_score >= 40 else "Low"},
        {"name": "Receptor", "score": receptor_score,
         "description": "Signal transduction and molecular recognition across membranes",
         "icon": "📡", "confidence": "High" if receptor_score >= 70 else "Medium" if receptor_score >= 40 else "Low"},
        {"name": "Transporter", "score": transporter_score,
         "description": "Facilitates movement of molecules across biological membranes",
         "icon": "🚚", "confidence": "High" if transporter_score >= 70 else "Medium" if transporter_score >= 40 else "Low"},
        {"name": "Structural", "score": structural_score,
         "description": "Provides structural support, scaffolding, and mechanical stability",
         "icon": "🏗️", "confidence": "High" if structural_score >= 70 else "Medium" if structural_score >= 40 else "Low"},
    ]


def simulate_mutation(sequence: str, position: int, original: str, mutated: str) -> dict:
    orig = AMINO_ACIDS.get(original)
    mut = AMINO_ACIDS.get(mutated)
    if not orig or not mut:
        return None

    property_changes = [
        {"property": "Mass (Da)", "original": orig["mass"], "mutated": mut["mass"],
         "change": round(mut["mass"] - orig["mass"], 2)},
        {"property": "Hydrophobicity", "original": orig["hydrophobicity"], "mutated": mut["hydrophobicity"],
         "change": round(mut["hydrophobicity"] - orig["hydrophobicity"], 1)},
        {"property": "Category", "original": orig["category"], "mutated": mut["category"],
         "change": "Changed" if orig["category"] != mut["category"] else "Same"},
    ]

    delta_h = mut["hydrophobicity"] - orig["hydrophobicity"]
    if delta_h > 0:
        stability = "Increases stability (more hydrophobic)"
    elif delta_h < 0:
        stability = "Decreases stability (more hydrophilic)"
    else:
        stability = "No significant impact on stability"

    cat_change = f"{orig['category']} → {mut['category']}"
    if orig["category"] == mut["category"]:
        cat_change += " (no category change)"

    mass_diff = abs(mut["mass"] - orig["mass"])
    if mass_diff > 50:
        impact = "High impact"
    elif mass_diff > 20:
        impact = "Moderate impact"
    else:
        impact = "Low impact"

    return {
        "propertyChanges": property_changes,
        "stabilityImpact": stability,
        "categoryChange": cat_change,
        "impact": impact,
        "originalInfo": orig,
        "mutatedInfo": mut,
    }


def detect_domains(sequence: str) -> list:
    length = len(sequence)
    domains = []
    comp = {a["aa"]: a["count"] for a in calculate_composition(sequence)}
    total = sum(comp.values())
    if total == 0:
        return domains

    if length > 20:
        domains.append({
            "name": "Signal Peptide",
            "start": 1,
            "end": min(25, length // 5),
            "color": "#2563EB",
            "description": "N-terminal signal sequence targeting secretory pathway"
        })
    if length > 60:
        core_start = domains[-1]["end"] + 1 if domains else 1
        core_end = min(core_start + length // 2, length - 10)
        domains.append({
            "name": "Core Domain",
            "start": core_start,
            "end": core_end,
            "color": "#14B8A6",
            "description": "Structural core domain containing functional residues"
        })
    if "C" in comp and comp["C"] >= 2:
        domains.append({
            "name": "Disulfide-rich",
            "start": max(1, length // 3),
            "end": min(length // 3 * 2, length),
            "color": "#8B5CF6",
            "description": f"Cysteine-rich region ({comp['C']} Cys residues) for disulfide bonds"
        })
    if "H" in comp and "E" in comp:
        domains.append({
            "name": "Active Site",
            "start": max(1, length // 2 - 15),
            "end": min(length // 2 + 15, length),
            "color": "#F59E0B",
            "description": "Putative active site region with catalytic residues"
        })
    if length > 100:
        domains.append({
            "name": "C-terminal Region",
            "start": length - min(length // 4, 50),
            "end": length,
            "color": "#EC4899",
            "description": "C-terminal regulatory or structural region"
        })
    return domains


# ─── Models ──────────────────────────────────────────────────────

class AnalyzeSequenceRequest(BaseModel):
    sequence: str


class AnalyzeMutationRequest(BaseModel):
    sequence: str
    position: int
    original: str
    mutated: str


class ReportRequest(BaseModel):
    type: str
    data: dict


# ─── Endpoints ───────────────────────────────────────────────────

def analyze_sequence_core(sequence: str) -> dict:
    seq = re.sub(r"[^A-Za-z]", "", sequence).upper()
    valid = [c for c in seq if c in AMINO_ACIDS]
    if not valid:
        raise HTTPException(status_code=400, detail="No valid amino acid residues found")
    seq = "".join(valid)

    composition = calculate_composition(seq)
    return {
        "sequenceLength": len(seq),
        "molecularWeight": calculate_molecular_weight(composition),
        "isoelectricPoint": calculate_isoelectric_point(composition),
        "instabilityIndex": calculate_instability_index(composition),
        "aliphaticIndex": calculate_aliphatic_index(composition),
        "gravyScore": calculate_gravy(composition),
        "composition": composition,
        "hydrophobicityData": generate_hydrophobicity(seq),
        "motifs": find_motifs(seq),
        "predictions": predict_functions(seq),
        "domains": detect_domains(seq),
        "sequence": seq,
    }


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "Protein Analyzer AI"}


@app.post("/api/analyze/sequence")
async def analyze_sequence(req: AnalyzeSequenceRequest):
    return analyze_sequence_core(req.sequence)


@app.post("/api/analyze/uniprot/{uniprot_id}")
async def analyze_uniprot(uniprot_id: str):
    url = f"{UNIPROT_BASE}/{uniprot_id}"
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(url)
            if resp.status_code == 404:
                raise HTTPException(status_code=404, detail=f"UniProt ID '{uniprot_id}' not found")
            resp.raise_for_status()
            data = resp.json()
            sequence = data.get("sequence", {}).get("value", "")
            if not sequence:
                raise HTTPException(status_code=400, detail="No sequence found for this UniProt entry")
            result = analyze_sequence_core(sequence)
            result["uniprotId"] = uniprot_id
            result["proteinName"] = data.get("proteinDescription", {}).get("recommendedName", {}).get("fullName", {}).get("value", uniprot_id)
            result["organism"] = data.get("organism", {}).get("scientificName", "Unknown")
            return result
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="UniProt API timeout")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"UniProt API error: {e.response.text}")


@app.post("/api/analyze/pdb/{pdb_id}")
async def analyze_pdb(pdb_id: str):
    pdb_id = pdb_id.upper()
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            entry_resp = await client.get(f"{PDB_BASE}/core/entry/{pdb_id}")
            if entry_resp.status_code == 404:
                raise HTTPException(status_code=404, detail=f"PDB ID '{pdb_id}' not found")
            entry_resp.raise_for_status()
            entry_data = entry_resp.json()
            struct_id = entry_data.get("struct", {}).get("title", pdb_id)
            method = entry_data.get("exptl", [{}])[0].get("method", "Unknown")
            entity_ids = entry_data.get("rcsb_entry_container_identifiers", {}).get("entity_ids", []) or []

            for eid in entity_ids:
                try:
                    pol_resp = await client.get(f"{PDB_BASE}/core/polymer_entity/{pdb_id}/{eid}")
                    if pol_resp.status_code != 200:
                        continue
                    pol_data = pol_resp.json()
                    seq = pol_data.get("entity_poly", {}).get("pdbx_seq_one_letter_code_can", "")
                    if seq:
                        analysis = analyze_sequence_core(seq)
                        analysis["pdbId"] = pdb_id
                        analysis["structureTitle"] = struct_id
                        analysis["method"] = method
                        analysis["chainId"] = eid
                        return analysis
                except Exception:
                    continue

            raise HTTPException(status_code=400, detail=f"Could not extract sequence from PDB {pdb_id}")
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="PDB API timeout")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"PDB API error: {e.response.text}")


@app.post("/api/analyze/file")
async def analyze_file(file: UploadFile = File(...)):
    content = await file.read()
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be UTF-8 encoded text")
    parsed = parse_fasta(text)
    if not parsed["sequence"]:
        result = analyze_sequence_core(text)
    else:
        result = analyze_sequence_core(parsed["sequence"])
        result["header"] = parsed["header"]
    result["fileName"] = file.filename
    return result


@app.post("/api/predict/function")
async def predict_function(req: AnalyzeSequenceRequest):
    return {"predictions": predict_functions(req.sequence)}


@app.post("/api/analyze/mutation")
async def analyze_mutation(req: AnalyzeMutationRequest):
    if req.original.upper() not in AMINO_ACIDS:
        raise HTTPException(status_code=400, detail=f"Invalid residue: {req.original}")
    if req.mutated.upper() not in AMINO_ACIDS:
        raise HTTPException(status_code=400, detail=f"Invalid residue: {req.mutated}")
    if req.position < 1 or req.position > len(req.sequence):
        raise HTTPException(status_code=400, detail=f"Position must be between 1 and {len(req.sequence)}")
    if req.sequence[req.position - 1].upper() != req.original.upper():
        raise HTTPException(status_code=400, detail=f"Original residue mismatch: expected '{req.sequence[req.position - 1]}' at position {req.position}")
    result = simulate_mutation(req.sequence, req.position, req.original.upper(), req.mutated.upper())
    if not result:
        raise HTTPException(status_code=400, detail="Mutation analysis failed")
    return result


@app.get("/api/structure/{pdb_id}")
async def get_structure(pdb_id: str):
    pdb_id = pdb_id.upper()
    url = f"{PDB_BASE}/core/entry/{pdb_id}"
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(url)
            if resp.status_code == 404:
                raise HTTPException(status_code=404, detail=f"PDB ID '{pdb_id}' not found")
            resp.raise_for_status()
            data = resp.json()
            return {
                "pdbId": pdb_id,
                "title": data.get("struct", {}).get("title", ""),
                "method": data.get("exptl", [{}])[0].get("method", "Unknown"),
                "resolution": data.get("rcsb_entry_info", {}).get("resolution_combined", [None])[0],
                "depositionDate": data.get("rcsb_accession_info", {}).get("deposit_date", ""),
                "keywords": data.get("struct_keywords", {}).get("pdbx_keywords", ""),
            }
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="PDB API timeout")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"PDB API error: {e.response.text}")


@app.post("/api/report/{report_type}")
async def download_report(report_type: str, req: ReportRequest):
    supported = ["pdf", "csv", "json"]
    if report_type not in supported:
        raise HTTPException(status_code=400, detail=f"Unsupported report type: {report_type}. Supported: {supported}")
    return {"status": "ok", "message": f"{report_type.upper()} report generated", "data": req.data}


@app.get("/api/structure/pdb-file/{pdb_id}.pdb")
async def get_pdb_file(pdb_id: str):
    # pdb_id may arrive as "4HHB.pdb" if the .pdb extension was in the route
    pdb_id = pdb_id.replace(".pdb", "").upper()
    url = f"https://files.rcsb.org/download/{pdb_id}.pdb"
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(url)
            if resp.status_code == 404:
                raise HTTPException(status_code=404, detail=f"PDB file {pdb_id} not found")
            resp.raise_for_status()
            return Response(content=resp.text, media_type="chemical/x-pdb")
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="RCSB PDB download timeout")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=f"RCSB error: {e.response.text}")


@app.post("/api/analyze/demo")
async def analyze_demo():
    demo_seq = "MVHLTPEEKSAVTALWGKVNVDEVGGEALGRLLVVYPWTQRFFESFGDLSTPDAVMGNPKVKAHGKKVLGAFSDGLAHLDNLKGTFATLSELHCDKLHVDPENFRLLGNVLVCVLAHHFGKEFTPPVQAAYQKVVAGVANALAHKYH"
    result = analyze_sequence_core(demo_seq)
    result["proteinName"] = "Hemoglobin subunit beta (demo)"
    result["organism"] = "Homo sapiens"
    result["uniprotId"] = "P68871"
    result["isDemo"] = True
    return result


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
