# tools/

- `smiles2mol.py <roster.json> <out.js>` converts roster entries (SMILES + texts) to
  `Chem.data.molecules.push(...)` files. Needs RDKit (`pip install rdkit --break-system-packages`).
  Test roster: `tools/roster/_test.json`. Edit the roster, regenerate; never edit generated files.

## Without RDKit: hand-authoring atoms/bonds
Put `atoms` and `bonds` straight in the molecule data (see `spec/02-data-schemas.md`).
- Atoms: `{i, el, x, y}`; `i` equals array position; heavy atoms only; y grows DOWN.
- Bonds: `{a, b, o}` with o = 1|2|3; write aromatic rings as alternating 1/2 (Kekule).
- 1.0 = one bond length. Zigzag chains: x step 0.866, y alternates 0 / 0.5.
- Hexagon ring (flat-top): vertices at angles 0,60,...,300 degrees, radius 1.0.
- Substituents point radially outward from the ring, length 1.0.
- Groups: list atom indices per `spec/02-data-schemas.md` group definitions.
- Check with `npm run validate` (bond lengths 0.85-1.20, non-bonded atoms >= 0.60 apart).
