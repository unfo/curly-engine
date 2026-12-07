#!/usr/bin/env python3
"""Dev-time tool: roster JSON (SMILES + texts) -> Chem.data.molecules.push(...) JS file.

Usage: python3 tools/smiles2mol.py <roster.json> <out.js>
Requires RDKit (dev only). Runtime stays dependency-free.
"""
import json
import math
import os
import statistics
import sys

try:
    from rdkit import Chem
    from rdkit.Chem import AllChem, rdMolDescriptors
    try:
        from rdkit.Chem import rdCoordGen
    except ImportError:  # pragma: no cover
        rdCoordGen = None
except ImportError:
    sys.stderr.write("error: RDKit not installed (pip install rdkit --break-system-packages)\n")
    sys.exit(1)

ALLOWED = {"C", "N", "O", "S", "P", "Cl"}
KEYS = ["id", "category", "difficulty", "name", "iupac", "formula", "formulaDisplay",
        "smiles", "atoms", "bonds", "groups", "clue", "note", "wiki"]

# id -> (SMARTS, indices of the matched atoms to store; None = all)
GROUPS = [
    ("carboxylic_acid", "[CX3](=O)[OX2H1]", None),
    ("ester", "[#6][CX3](=O)[OX2H0][#6]", [1, 2, 3]),
    ("amide", "[#6X3](=O)[#7X3]", None),
    ("aldehyde", "[CX3H1](=O)[#6]", [0, 1]),
    ("aldehyde", "[CX3H2]=O", None),
    ("ketone", "[#6][CX3](=O)[#6]", [1, 2]),
    ("alcohol", "[CX4][OX2H1]", None),
    ("phenol", "[c][OX2H1]", None),
    ("ether", "[#6][OX2H0;!$(O-C=O)][#6]", None),
    ("amine", "[NX3;!a;$(N[#6]);!$(N[#6]=[O,N,S]);!$(N=O)]", None),
    ("alkene", "[C;!a]=[C;!a]", None),
    ("alkyne", "[C]#[C]", None),
    ("aromatic", "c1ccccc1", None),
]


def fail(msg):
    sys.stderr.write("error: %s\n" % msg)
    sys.exit(1)


def find_groups(mol):
    out, seen = [], set()
    for gid, sma, keep in GROUPS:
        patt = Chem.MolFromSmarts(sma)
        for match in mol.GetSubstructMatches(patt, uniquify=False):
            atoms = [match[k] for k in keep] if keep else list(match)
            key = (gid, frozenset(atoms))
            if key in seen:
                continue
            seen.add(key)
            out.append({"id": gid, "atoms": sorted(atoms)})
    return out


def coords_of(mol):
    c = mol.GetConformer()
    return [[c.GetAtomPosition(i).x, c.GetAtomPosition(i).y] for i in range(mol.GetNumAtoms())]


def transform(mol, pts):
    n = len(pts)
    if n == 1:
        return [[0.0, 0.0]]
    lens = [math.dist(pts[b.GetBeginAtomIdx()], pts[b.GetEndAtomIdx()]) for b in mol.GetBonds()]
    s = 1.0 / statistics.median(lens)
    pts = [[x * s, -y * s] for x, y in pts]  # flip y (ours grows down)
    # PCA: rotate so principal axis is horizontal, unless ring-dominated (roundish)
    mx = sum(p[0] for p in pts) / n
    my = sum(p[1] for p in pts) / n
    sxx = sum((p[0] - mx) ** 2 for p in pts)
    syy = sum((p[1] - my) ** 2 for p in pts)
    sxy = sum((p[0] - mx) * (p[1] - my) for p in pts)
    tr, det = sxx + syy, sxx * syy - sxy * sxy
    disc = math.sqrt(max(tr * tr / 4 - det, 0.0))
    l1, l2 = tr / 2 + disc, tr / 2 - disc
    ratio = math.sqrt(l1 / l2) if l2 > 1e-9 else float("inf")
    if ratio >= 1.3:
        theta = 0.5 * math.atan2(2 * sxy, sxx - syy)
        c, sn = math.cos(-theta), math.sin(-theta)
        pts = [[(x - mx) * c - (y - my) * sn, (x - mx) * sn + (y - my) * c] for x, y in pts]
    pts = [[round(x, 3), round(y, 3)] for x, y in pts]
    minx = min(p[0] for p in pts)
    miny = min(p[1] for p in pts)
    return [[round(x - minx, 3), round(y - miny, 3)] for x, y in pts]


def score(mol, pts):
    """Return min non-bonded distance if spec 02 rule 6 holds, else None."""
    lens = [math.dist(pts[b.GetBeginAtomIdx()], pts[b.GetEndAtomIdx()]) for b in mol.GetBonds()]
    if lens:
        if min(lens) < 0.70 or max(lens) > 1.35:
            return None
        if sum(1 for l in lens if 0.85 <= l <= 1.20) < 0.95 * len(lens):
            return None
    bonded = {(min(b.GetBeginAtomIdx(), b.GetEndAtomIdx()), max(b.GetBeginAtomIdx(), b.GetEndAtomIdx()))
              for b in mol.GetBonds()}
    best = float("inf")
    for i in range(len(pts)):
        for j in range(i + 1, len(pts)):
            if (i, j) not in bonded:
                best = min(best, math.dist(pts[i], pts[j]))
    if best < 0.60:
        return None
    return best


def layouts(mol):
    """Yield candidate 2D conformers (as fresh mol copies)."""
    makers = []
    if rdCoordGen is not None:
        makers.append(lambda m: rdCoordGen.AddCoords(m))
    makers.append(lambda m: AllChem.Compute2DCoords(m, canonOrient=True))
    makers.append(lambda m: AllChem.Compute2DCoords(m, useRingTemplates=True))
    for mk in makers[:3]:
        m = Chem.Mol(mol)
        try:
            mk(m)
        except Exception:
            continue
        yield m


def build(entry):
    eid = entry.get("id", "?")
    smi = entry["smiles"]
    orig = Chem.MolFromSmiles(smi)
    if orig is None:
        fail("%s: cannot parse SMILES %r" % (eid, smi))
    orig = Chem.RemoveHs(orig)
    for a in orig.GetAtoms():
        if a.GetSymbol() not in ALLOWED:
            fail("%s: element %s not allowed" % (eid, a.GetSymbol()))
    formula = rdMolDescriptors.CalcMolFormula(orig)
    def _counts(f):
        import re
        return sorted((e, int(n or 1)) for e, n in re.findall(r"([A-Z][a-z]?)(\d*)", f))
    if _counts(formula) != _counts(entry["formula"]):  # element order may differ (JS Hill: ClH)
        fail("%s: formula mismatch: roster %s, SMILES gives %s" % (eid, entry["formula"], formula))

    groups = entry["groups"] if "groups" in entry else find_groups(orig)

    if "atoms" in entry and "bonds" in entry:  # hand-layout escape hatch
        atoms, bonds = entry["atoms"], entry["bonds"]
    else:
        best = None
        for m in layouts(orig):
            pts = transform(m, coords_of(m))
            sc = score(m, pts)
            if sc is not None and (best is None or sc > best[0]):
                best = (sc, m, pts)
        if best is None:
            fail("%s: no layout satisfies spec 02 rule 6 (bond lengths / atom spacing)" % eid)
        _, m, pts = best
        Chem.Kekulize(m, clearAromaticFlags=False)
        atoms = [{"i": a.GetIdx(), "el": a.GetSymbol(), "x": pts[a.GetIdx()][0], "y": pts[a.GetIdx()][1]}
                 for a in m.GetAtoms()]
        bonds = []
        for b in m.GetBonds():
            o = int(round(b.GetBondTypeAsDouble()))
            ba, bb = b.GetBeginAtom(), b.GetEndAtom()
            # charge-separated nitro N+(=O)[O-] -> neutral N(=O)=O
            if {ba.GetFormalCharge(), bb.GetFormalCharge()} == {1, -1} and {ba.GetSymbol(), bb.GetSymbol()} == {"N", "O"}:
                o = 2
            bonds.append({"a": b.GetBeginAtomIdx(), "b": b.GetEndAtomIdx(), "o": o})

    out = {}
    for k in KEYS:
        if k == "atoms":
            out[k] = atoms
        elif k == "bonds":
            out[k] = bonds
        elif k == "groups":
            out[k] = groups
        elif k in entry:
            out[k] = entry[k]
    return out


def dumps(mol):
    lines = ["{"]
    items = []
    for k, v in mol.items():
        if k in ("atoms", "bonds", "groups"):
            body = ",\n".join("    " + json.dumps(x, ensure_ascii=False) for x in v)
            items.append('  "%s": [\n%s\n  ]' % (k, body) if v else '  "%s": []' % k)
        else:
            items.append('  "%s": %s' % (k, json.dumps(v, ensure_ascii=False)))
    lines.append(",\n".join(items))
    lines.append("}")
    return "\n".join(lines)


def main(argv):
    if len(argv) != 3:
        sys.stderr.write("usage: smiles2mol.py <roster.json> <out.js>\n")
        return 2
    with open(argv[1], encoding="utf-8") as f:
        roster = json.load(f)
    mols = [build(e) for e in roster]
    parts = ["// GENERATED by tools/smiles2mol.py from %s — edit roster, regenerate\n" % os.path.basename(argv[1])]
    for m in mols:
        parts.append("Chem.data.molecules.push(%s);\n" % dumps(m))
    with open(argv[2], "w", encoding="utf-8") as f:
        f.write("\n".join(parts))
    print("wrote %d molecule(s) to %s" % (len(mols), argv[2]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
