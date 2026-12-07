(function () {
  function c(n, o) { var s = { family: 'chain', n: n, unsat: 'ane', unsatPos: 1, group: null, groupPos: 1, esterAlkylN: 1 }; for (var k in o) s[k] = o[k]; return s; }
  Chem.data.namingExamples = [
    { id: 'methane', spec: c(1) },
    { id: 'ethane', spec: c(2) },
    { id: 'propane', spec: c(3) },
    { id: 'hexane', spec: c(6) },
    { id: 'cyclohexane', spec: c(6, { family: 'ring' }) },
    { id: 'ethene', spec: c(2, { unsat: 'ene' }) },
    { id: 'but-1-ene', spec: c(4, { unsat: 'ene', unsatPos: 1 }) },
    { id: 'ethyne', spec: c(2, { unsat: 'yne' }) },
    { id: 'ethanol', spec: c(2, { group: 'alcohol' }) },
    { id: 'butan-2-ol', spec: c(4, { group: 'alcohol', groupPos: 2 }) },
    { id: 'propanone', spec: c(3, { group: 'ketone', groupPos: 2 }) },
    { id: 'ethanal', spec: c(2, { group: 'aldehyde' }) },
    { id: 'ethanoic-acid', spec: c(2, { group: 'carboxylic_acid' }) },
    { id: 'ethyl-ethanoate', spec: c(2, { group: 'ester', esterAlkylN: 2 }) },
    { id: 'cyclohexanol', spec: c(6, { family: 'ring', group: 'alcohol' }) },
    { id: 'butan-2-amine', spec: c(4, { group: 'amine', groupPos: 2 }) }
  ];
})();
