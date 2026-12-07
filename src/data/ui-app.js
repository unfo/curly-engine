(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('app.title', 'Chem Tutor', 'Chem Tutor');
  A('tab.basics', 'Basics', 'Perusteet');
  A('tab.naming', 'Naming', 'Nimeäminen');
  A('tab.groups', 'Groups', 'Ryhmät');
  A('tab.molecules', 'Molecules', 'Molekyylit');
  A('tab.quiz', 'Quiz', 'Visa');
  A('tab.sandbox', 'Sandbox', 'Hiekkalaatikko');
  A('lang.label', 'Language', 'Kieli');
  A('common.more', 'More', 'Lisää');
  A('common.less', 'Less', 'Vähemmän');
  A('common.close', 'Close', 'Sulje');
  A('common.show_all_atoms', 'Show all atoms', 'Näytä kaikki atomit');
  A('common.hide_all_atoms', 'Hide all atoms', 'Piilota kaikki atomit');
  A('common.reveal', 'Reveal', 'Paljasta');
  A('common.next', 'Next', 'Seuraava');
  A('common.check', 'Check', 'Tarkista');
  A('common.reset', 'Reset', 'Nollaa');
  A('common.copy', 'Copy', 'Kopioi');
  A('common.copied', 'Copied', 'Kopioitu');
  A('common.wikipedia', 'Wikipedia', 'Wikipedia');
  A('common.approx', 'approx.', 'noin');
  A('common.formula', 'Formula', 'Kaava');
  A('common.name', 'Name', 'Nimi');
  A('common.iupac_name', 'IUPAC name', 'IUPAC-nimi');
  A('common.groups_present', 'Groups present', 'Esiintyvät ryhmät');
  A('common.how_to_recognise', 'How to recognise it', 'Miten tunnistat sen');
  A('common.controlled_note', 'Controlled substance in many jurisdictions. Shown for structure reading only.',
    'Monissa maissa valvottu aine. Näytetään vain rakenteen lukemisen harjoitteluun.');
  A('common.no_3d_note', '3D shape (stereochemistry) is not shown.', 'Kolmiulotteista muotoa (stereokemiaa) ei näytetä.');
  A('common.go_sandbox', 'Open in Sandbox', 'Avaa hiekkalaatikossa');
  A('common.all', 'All', 'Kaikki');
  A('common.none', 'None', 'Ei mitään');
})(Chem.data.ui);
