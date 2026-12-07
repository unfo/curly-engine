(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('quiz.prompt.name_to_formula', 'Which formula is {name}?', 'Mikä kaava on {name}?');
  A('quiz.prompt.formula_to_name', 'Which substance has this formula?', 'Minkä aineen kaava tämä on?');
  A('quiz.explain.ions', '{name} is {formula}: {ions}.', '{name} on {formula}: {ions}.');
  A('quiz.explain.network', '{name} is {formula}: a network of atoms, no separate molecules.', '{name} on {formula}: atomiverkko, ei erillisiä molekyylejä.');
})(Chem.data.ui);
