(function (g) {
  function G(id, suffix, prefix, acidBase, look, example) {
    var o = { term: id, suffix: suffix, color: '--g-' + id, acidBase: acidBase, look: look, example: example };
    if (prefix) o.prefix = prefix;
    g[id] = o;
  }
  var NONE = { en: '—', fi: '—' };

  G('alcohol', { en: '-ol', fi: '-oli' }, { en: 'hydroxy-', fi: 'hydroksi-' }, 'neutral',
    { en: 'O–H on a carbon with only single bonds', fi: 'O–H hiilessä, jolla on vain yksinkertaisia sidoksia' }, 'ethanol');
  G('phenol', NONE, { en: 'hydroxy-', fi: 'hydroksi-' }, 'acidic',
    { en: 'O–H attached straight to a benzene ring', fi: 'O–H suoraan kiinni bentseenirenkaaseen' }, 'phenol');
  G('ether', NONE, { en: 'alkoxy-', fi: 'alkoksi-' }, 'neutral',
    { en: 'An O between two carbons: C–O–C', fi: 'Happi kahden hiilen välissä: C–O–C' }, 'diethyl_ether');
  G('aldehyde', { en: '-al', fi: '-aali' }, null, 'neutral',
    { en: 'C=O at the end of a chain, with an H on the carbon', fi: 'C=O ketjun päässä, hiilessä on H' }, 'acetaldehyde');
  G('ketone', { en: '-one', fi: '-oni' }, null, 'neutral',
    { en: 'C=O in the middle of a chain, carbons on both sides', fi: 'C=O ketjun keskellä, hiiltä molemmin puolin' }, 'acetone');
  G('carboxylic_acid', { en: '-oic acid', fi: '-happo' }, null, 'acidic',
    { en: 'C with both =O and –OH: the –COOH group', fi: 'Hiili, jossa sekä =O että –OH: –COOH-ryhmä' }, 'acetic_acid');
  G('ester', { en: '-oate', fi: '-oaatti' }, null, 'neutral',
    { en: 'C=O with an O–C next to it: C(=O)–O–C', fi: 'C=O ja vieressä O–C: C(=O)–O–C' }, 'ethyl_acetate');
  G('amine', { en: '-amine', fi: '-amiini' }, null, 'basic',
    { en: 'N bonded to carbons by single bonds, no C=O next to it', fi: 'N kiinni hiileissä yksinkertaisin sidoksin, ei C=O:ta vieressä' }, 'methylamine');
  G('amide', { en: '-amide', fi: '-amidi' }, null, 'neutral',
    { en: 'N right next to a C=O: C(=O)–N', fi: 'N heti C=O:n vieressä: C(=O)–N' }, 'acetamide');
  G('alkene', { en: '-ene', fi: '-eeni' }, null, 'neutral',
    { en: 'A double bond between two carbons: C=C', fi: 'Kaksoissidos kahden hiilen välillä: C=C' }, 'ethene');
  G('alkyne', { en: '-yne', fi: '-yyni' }, null, 'neutral',
    { en: 'A triple bond between two carbons: C≡C', fi: 'Kolmoissidos kahden hiilen välillä: C≡C' }, 'ethyne');
  G('aromatic', NONE, { en: 'aryl-', fi: 'aryyli-' }, 'neutral',
    { en: 'A six-carbon ring with alternating double bonds', fi: 'Kuuden hiilen rengas, jossa vuorottelevat kaksoissidokset' }, 'benzene');
})(Chem.data.groups);
