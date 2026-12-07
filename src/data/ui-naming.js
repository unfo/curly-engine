(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('naming.kind.ring', 'ring', 'rengas');
  A('naming.kind.stem', 'carbon count', 'hiilimäärä');
  A('naming.kind.saturation', 'bond type', 'sidostyyppi');
  A('naming.kind.locant', 'position', 'paikkanumero');
  A('naming.kind.group', 'functional group', 'funktionaalinen ryhmä');
  A('naming.kind.alkyl', 'alkyl part', 'alkyyliosa');
  A('naming.kind.connector', 'connector', 'yhdistin');
  A('naming.explain.stem', '{text} = {n} carbons', '{text} = {n} hiiltä'); // FI?
  A('naming.explain.locant', 'number = position of the carbon that has the feature', 'numero = sen hiilen paikka, jolla ominaisuus on');
  A('naming.explain.saturation.ane', '-ane: all bonds between carbons are single', '-aani: kaikki hiilten väliset sidokset ovat yksinkertaisia');
  A('naming.explain.saturation.ene', '-ene: has a C=C double bond', '-eeni: sisältää C=C-kaksoissidoksen');
  A('naming.explain.saturation.yne', '-yne: has a C≡C triple bond', '-yyni: sisältää C≡C-kolmoissidoksen');
  A('naming.explain.ring', 'cyclo- = the carbons are in a ring', 'syklo- = hiilet ovat renkaassa');
  A('naming.explain.group', 'This ending names the {group} group', 'Tämä pääte kertoo ryhmän: {group}');
  A('naming.explain.alkyl', 'alkyl = the part on the oxygen side, {n} carbons', 'alkyyli = happiatomin puoleinen osa, {n} hiiltä');
  A('naming.explain.connector', 'connector: joins the name parts', 'yhdistin: liittää nimen osat yhteen');
})(Chem.data.ui);
