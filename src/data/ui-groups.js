(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('groups.filter.all', 'All', 'Kaikki');
  A('groups.filter.acidic', 'Acidic', 'Happamat');
  A('groups.filter.basic', 'Basic', 'Emäksiset');
  A('groups.filter.neutral', 'Neutral', 'Neutraalit');
  A('groups.ab.acidic', 'Acidic', 'Hapan');
  A('groups.ab.basic', 'Basic', 'Emäksinen');
  A('groups.ab.neutral', 'Neutral', 'Neutraali');
  A('groups.suffix', 'ending:', 'pääte:');
  A('groups.prefix', 'prefix:', 'etuliite:');
  A('groups.found_in', 'Found in:', 'Esiintyy aineissa:');
  A('groups.compare.title', 'Compare: ester, ether, carboxylic acid', 'Vertaile: esteri, eetteri, karboksyylihappo');
  A('groups.compare.intro', 'All three have an O next to carbon. The C=O decides which group it is.', 'Kaikissa kolmessa on happi hiilen vieressä. C=O ratkaisee, mikä ryhmä on kyseessä.');
  A('groups.cmp.ethyl_acetate', 'C=O plus O–C: an ester.', 'C=O ja O–C: esteri.');
  A('groups.cmp.diethyl_ether', 'No C=O, just C–O–C: an ether.', 'Ei C=O:ta, vain C–O–C: eetteri.');
  A('groups.cmp.acetic_acid', 'C=O plus O–H: a carboxylic acid.', 'C=O ja O–H: karboksyylihappo.');
})(Chem.data.ui);
