(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('err.ene_with_group', 'No C=C or C≡C together with a functional group here.', 'C=C tai C≡C ja funktionaalinen ryhmä eivät mahdu tähän yhteen.');
  A('err.ketone_n', 'A ketone needs at least 3 carbons.', 'Ketoni tarvitsee vähintään 3 hiiltä.');
  A('err.ketone_pos', 'Ketone C=O must be inside the chain, counted from the nearest end.', 'Ketonin C=O on ketjun sisällä, numerointi lähimmästä päästä.');
  A('err.alcohol_pos', 'Position too high: number from the nearest end.', 'Paikkanumero liian suuri: numeroi lähimmästä päästä.');
  A('err.ene_pos', 'Double or triple bond: needs 2+ carbons, number from the nearest end.', 'Kaksois- tai kolmoissidos: vähintään 2 hiiltä, numeroi lähimmästä päästä.');
  A('err.ring_yne', 'A ring cannot have a triple bond here.', 'Renkaassa ei voi olla kolmoissidosta tässä.');
  A('err.ring_group', 'Rings only take alcohol, ketone or amine here.', 'Rengas voi saada tässä vain alkoholin, ketonin tai amiinin.');
  A('err.ring_size', 'Ring size must be 3 to 8 carbons.', 'Renkaassa on oltava 3–8 hiiltä.');
  A('err.chain_len', 'Chain length must be 1 to 10 carbons.', 'Ketjussa on oltava 1–10 hiiltä.');
  A('err.ester_alkyl', 'Ester alkyl part must be 1 to 6 carbons.', 'Esterin alkyyliosassa on oltava 1–6 hiiltä.');
})(Chem.data.ui);
