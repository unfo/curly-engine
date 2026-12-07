const L = (en, fi) => ({ en, fi });
const A = (...pts) => pts.map(([el, x, y], i) => ({ i, el, x, y }));
const B = (...bs) => bs.map(([a, b, o]) => ({ a, b, o }));
const base = (id, name, fi, formula, smiles, atoms, bonds, groups, extra = {}) => ({
  id, category: ['basic'], difficulty: 1, name: L(name, fi), formula, smiles, atoms, bonds, groups,
  clue: L('Test fixture: ' + name + '.', 'Testiesimerkki: ' + fi + '.'), ...extra,
});

const hexAtoms = [0, 1, 2, 3, 4, 5].map((k) => ['C', Math.cos(k * Math.PI / 3), Math.sin(k * Math.PI / 3)]);

export const water = base('water', 'water', 'vesi', 'H2O', 'O', A(['O', 0, 0]), [], [], { formulaDisplay: 'H2O' });
export const methane = base('methane', 'methane', 'metaani', 'CH4', 'C', A(['C', 0, 0]), [], []);
export const ethanol = base('ethanol', 'ethanol', 'etanoli', 'C2H6O', 'CCO',
  A(['C', 0, 0], ['C', 0.866, 0.5], ['O', 1.732, 0]), B([0, 1, 1], [1, 2, 1]),
  [{ id: 'alcohol', atoms: [1, 2] }], { formulaDisplay: 'C2H5OH', category: ['everyday'] });
export const aceticAcid = base('acetic_acid', 'acetic acid', 'etikkahappo', 'C2H4O2', 'CC(=O)O',
  A(['C', 0, 0], ['C', 0.866, 0.5], ['O', 0.866, 1.5], ['O', 1.732, 0]),
  B([0, 1, 1], [1, 2, 2], [1, 3, 1]), [{ id: 'carboxylic_acid', atoms: [1, 2, 3] }],
  { formulaDisplay: 'CH3COOH', category: ['everyday'] });
export const benzene = base('benzene', 'benzene', 'bentseeni', 'C6H6', 'c1ccccc1', A(...hexAtoms),
  B([0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1]),
  [{ id: 'aromatic', atoms: [0, 1, 2, 3, 4, 5] }], { ring_ids: [[0, 1, 2, 3, 4, 5]] });
export const ethene = base('ethene', 'ethene', 'eteeni', 'C2H4', 'C=C',
  A(['C', 0, 0], ['C', 1, 0]), B([0, 1, 2]), [{ id: 'alkene', atoms: [0, 1] }]);
export const co2 = base('carbon_dioxide', 'carbon dioxide', 'hiilidioksidi', 'CO2', 'O=C=O',
  A(['O', 0, 0], ['C', 1, 0], ['O', 2, 0]), B([0, 1, 2], [1, 2, 2]), [], { formulaDisplay: 'CO2' });
export const hcl = base('hydrogen_chloride', 'hydrogen chloride', 'vetykloridi', 'ClH', 'Cl',
  A(['Cl', 0, 0]), [], [], { formulaDisplay: 'HCl' });
export const phosphoricAcid = base('phosphoric_acid', 'phosphoric acid', 'fosforihappo', 'H3O4P', 'OP(O)(O)=O',
  A(['P', 0, 0], ['O', 1, 0], ['O', 0, 1], ['O', -1, 0], ['O', 0, -1]),
  B([0, 1, 2], [0, 2, 1], [0, 3, 1], [0, 4, 1]), [], { formulaDisplay: 'H3PO4', category: ['everyday'] });
export const nitromethane = base('nitromethane', 'nitromethane', 'nitrometaani', 'CH3NO2', 'C[N+](=O)[O-]',
  A(['C', 0, 0], ['N', 0.866, 0.5], ['O', 0.866, 1.5], ['O', 1.732, 0]),
  B([0, 1, 1], [1, 2, 2], [1, 3, 2]), [], { formulaDisplay: 'CH3NO2', category: ['everyday'] });

export const all = [water, methane, ethanol, aceticAcid, benzene, ethene, co2, hcl, phosphoricAcid, nitromethane];
export const clone = (m) => JSON.parse(JSON.stringify(m));
