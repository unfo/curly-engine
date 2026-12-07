(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('deck.title', 'Salts & minerals (no drawing)', 'Suolat ja mineraalit (ei piirrosta)');
  A('deck.intro', 'These form crystals of ions or atoms, so there is no single molecule to draw.', 'Nämä muodostavat ioni- tai atomikiteitä, joten piirrettävää yksittäistä molekyyliä ei ole.');
  A('deck.network', 'network of atoms, no separate molecules', 'atomiverkko, ei erillisiä molekyylejä');
})(Chem.data.ui);
