(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('basics.s8.title', '8. Count atoms → formula', '8. Laske atomit → kaava');
  A('basics.s8.body', 'Count every atom, hidden hydrogens included, then write the formula. Switch views to see the hidden H.',
    'Laske jokainen atomi, myös piilotetut vedyt, ja kirjoita kaava. Vaihda näkymää, niin näet piilotetut vedyt.');
  A('basics.s8.pick', 'Molecule', 'Molekyyli');
  A('basics.s8.count', 'Atoms', 'Atomit');
  A('basics.s8.formula', 'Formula', 'Kaava');
  A('basics.s8.ball', 'Ball view', 'Pallonäkymä');
  A('basics.s8.skeletal', 'Skeletal view', 'Viivakaava');
})(Chem.data.ui);
