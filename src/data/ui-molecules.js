(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('mol.search', 'Search molecules', 'Hae molekyylejä');
  A('mol.search_ph', 'Name or formula', 'Nimi tai kaava');
  A('mol.cat.basic', 'Basic', 'Perusaineet');
  A('mol.cat.solvent', 'Solvents', 'Liuottimet');
  A('mol.cat.everyday', 'Everyday', 'Arkiaineet');
  A('mol.cat.food', 'Food', 'Ruoka');
  A('mol.cat.medicine', 'Medicine', 'Lääkkeet');
  A('mol.cat.controlled', 'Controlled', 'Valvotut');
  A('mol.cat.all', 'All', 'Kaikki');
  A('mol.empty', 'No molecules found.', 'Molekyylejä ei löytynyt.');
  A('mol.select', 'Pick a molecule from the list.', 'Valitse molekyyli listasta.');
  A('mol.atoms', 'All atoms', 'Kaikki atomit');
  A('mol.groups', 'Groups present', 'Ryhmät molekyylissä');
  A('mol.groups_all', 'All groups', 'Kaikki ryhmät');
  A('mol.no_groups', 'No functional groups.', 'Ei funktionaalisia ryhmiä.');
  A('mol.iupac', 'IUPAC name', 'IUPAC-nimi');
  A('mol.formula', 'Formula', 'Kaava');
  A('mol.clue', 'How to recognise it', 'Miten tunnistat');
  A('mol.wiki', 'Wikipedia', 'Wikipedia');
  A('mol.practice', 'Practice mode', 'Harjoitustila');
  A('mol.reveal', 'Reveal', 'Paljasta');
  A('mol.hidden', 'Name hidden. Look at the structure.', 'Nimi piilotettu. Katso rakennetta.');
})(Chem.data.ui);
