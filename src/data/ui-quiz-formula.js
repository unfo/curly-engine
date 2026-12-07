(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('quiz.prompt.structure_to_formula', 'Which molecular formula fits this structure?', 'Mikä molekyylikaava sopii tähän rakenteeseen?');
  A('quiz.prompt.name_formula_pair', 'Which name and formula both fit this structure?', 'Mikä nimi ja kaava sopivat molemmat tähän rakenteeseen?');
  A('quiz.explain.counts', 'Count the atoms: {counts}. So the formula is {formula}.', 'Laske atomit: {counts}. Kaava on siis {formula}.');
  A('quiz.explain.pair', '{clue} Atoms: {counts}, so the formula is {formula}.', '{clue} Atomit: {counts}, joten kaava on {formula}.');
  A('quiz.hint.carbons', 'This molecule has {carbons} carbon atoms.', 'Tässä molekyylissä on {carbons} hiiliatomia.');
  A('quiz.view', 'View', 'Näkymä');
  A('quiz.view.ball', 'Ball view', 'Pallonäkymä');
  A('quiz.view.skeletal', 'Skeletal view', 'Viivakaava');
  A('quiz.legend', 'Colours: one colour per element', 'Värit: yksi väri per alkuaine');
})(Chem.data.ui);
