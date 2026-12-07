(function () {
  function ion(sym, charge, n) { return { sym: sym, charge: charge, n: n }; }
  function e(id, nameEn, nameFi, chemEn, chemFi, formula, ions, clueEn, clueFi, extra) {
    var o = { id: id, name: { en: nameEn, fi: nameFi }, chem: { en: chemEn, fi: chemFi },
      formula: formula, formulaDisplay: formula, clue: { en: clueEn, fi: clueFi } };
    if (ions) o.ions = ions; else o.network = true;
    return o;
  }
  Chem.data.saltDeck = [
    e('table_salt', 'Table salt', 'Ruokasuola', 'sodium chloride', 'natriumkloridi', 'NaCl',
      [ion('Na', '+', 1), ion('Cl', '-', 1)],
      'One Na+ for every Cl-. Ions in a crystal, no separate molecules.',
      'Yksi Na+ jokaista Cl-:a kohti. Ioneja kiteessä, ei erillisiä molekyylejä.'),
    e('baking_soda', 'Baking soda', 'Ruokasooda', 'sodium hydrogencarbonate', 'natriumvetykarbonaatti', 'NaHCO3', // FI?
      [ion('Na', '+', 1), ion('HCO3', '-', 1)],
      'The hydrogencarbonate ion HCO3- stays together as one unit.',
      'Vetykarbonaatti-ioni HCO3- pysyy yhtenä kokonaisuutena.'),
    e('caustic_soda', 'Caustic soda (lye)', 'Lipeä', 'sodium hydroxide', 'natriumhydroksidi', 'NaOH',
      [ion('Na', '+', 1), ion('OH', '-', 1)],
      'Na+ and the hydroxide ion OH-. A strong base, handle with care.',
      'Na+ ja hydroksidi-ioni OH-. Vahva emäs, käsittele varoen.'),
    e('gypsum', 'Gypsum', 'Kipsi', 'calcium sulfate', 'kalsiumsulfaatti', 'CaSO4',
      [ion('Ca', '2+', 1), ion('SO4', '2-', 1)],
      'One Ca2+ balances one SO4 2-. Real gypsum also holds water in its crystal.',
      'Yksi Ca2+ tasapainottaa yhden SO4 2-:n. Todellinen kipsi sisältää myös vettä kiteessään.'),
    e('saltpeter', 'Saltpeter', 'Salpietari', 'potassium nitrate', 'kaliumnitraatti', 'KNO3',
      [ion('K', '+', 1), ion('NO3', '-', 1)],
      'K+ with the nitrate ion NO3-.',
      'K+ ja nitraatti-ioni NO3-.'),
    e('milk_of_magnesia', 'Milk of magnesia', 'Magnesiamaito', 'magnesium hydroxide', 'magnesiumhydroksidi', 'Mg(OH)2',
      [ion('Mg', '2+', 1), ion('OH', '-', 2)],
      'Mg2+ needs two OH- to balance the charge, so OH is in brackets.',
      'Mg2+ tarvitsee kaksi OH-:a varauksen tasapainottamiseksi, siksi OH on sulkeissa.'),
    e('copper_sulfate', 'Copper sulfate (bluestone)', 'Kuparisulfaatti (sinikivi)', 'copper(II) sulfate', 'kupari(II)sulfaatti', 'CuSO4', // FI?
      [ion('Cu', '2+', 1), ion('SO4', '2-', 1)],
      'Cu2+ and SO4 2-. The blue crystals contain water.',
      'Cu2+ ja SO4 2-. Siniset kiteet sisältävät vettä.'),
    e('fools_gold', "Fool's gold (pyrite)", 'Kissankulta (pyriitti)', 'iron(II) disulfide', 'rauta(II)disulfidi', 'FeS2', // FI?
      [ion('Fe', '2+', 1), ion('S2', '2-', 1)],
      'One Fe2+ with an S2 2- pair (two bonded sulfur atoms).',
      'Yksi Fe2+ ja S2 2- -pari (kaksi sidottua rikkiatomia).'),
    e('alum', 'Alum', 'Alunaa', 'potassium aluminium sulfate', 'kaliumalumiinisulfaatti', 'KAl(SO4)2', // FI?
      [ion('K', '+', 1), ion('Al', '3+', 1), ion('SO4', '2-', 2)],
      'K+ and Al3+ share two SO4 2-: 1 + 3 = 2 x 2.',
      'K+ ja Al3+ jakavat kaksi SO4 2-:a: 1 + 3 = 2 x 2.'),
    e('quartz', 'Quartz', 'Kvartsi', 'silicon dioxide', 'piidioksidi', 'SiO2', null,
      'A network of Si and O atoms, no separate molecules.',
      'Si- ja O-atomien verkko, ei erillisiä molekyylejä.')
  ];
})();
