(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('basics.s1.title', '1. Atoms: the four you need', '1. Atomit: neljä tärkeintä');
  A('basics.s1.body', 'Organic chemistry runs on H, C, N, O (sometimes S). Each atom wants a fixed number of bonds: H 1, C 4, N 3, O 2. In a drawing, carbon always has 4 bonds; any bond you do not see is a hidden H.',
    'Orgaaninen kemia pyörii H:n, C:n, N:n ja O:n (joskus S:n) ympärillä. Jokainen atomi haluaa tietyn määrän sidoksia: H 1, C 4, N 3, O 2. Piirroksessa hiilellä on aina 4 sidosta; näkymätön sidos on piilotettu H.');
  A('basics.s1.valence', 'bonds each atom wants', 'sidosta per atomi');
  A('basics.s2.title', '2. {{t:covalent_bond|plain}}', '2. {{t:covalent_bond|plain}}');
  A('basics.s2.body', 'In a {{t:covalent_bond}} two atoms share an {{t:electron}} pair. Organic chemistry = covalent bonds.',
    '{{t:covalent_bond}}ssa kaksi atomia jakaa {{t:electron}}parin. Orgaaninen kemia = kovalenttisia sidoksia.');
  A('basics.s2.pair', 'shared pair', 'yhteinen elektronipari');
  A('basics.s3.title', '3. {{t:ionic_bond|plain}}', '3. {{t:ionic_bond|plain}}');
  A('basics.s3.body', 'In an {{t:ionic_bond}} one atom hands an {{t:electron}} over to another. The two ions then stick by opposite charge. That is a salt, like table salt.',
    '{{t:ionic_bond}}ssa yksi atomi luovuttaa {{t:electron}}in toiselle. Syntyneet ionit pysyvät yhdessä vastakkaisten varausten takia. Tulos on suola, esim. ruokasuola.');
  A('basics.s3.electron', 'electron', 'elektroni');
  A('basics.s4.title', '4. Single, double, triple bond', '4. Yksöis-, kaksois- ja kolmoissidos');
  A('basics.s4.body', 'A {{t:single_bond}}, {{t:double_bond}} or {{t:triple_bond}} is 1, 2 or 3 shared pairs. More bonds between carbons means fewer H: ethane C2H6, ethene C2H4, ethyne C2H2.',
    '{{t:single_bond}}, {{t:double_bond}} tai {{t:triple_bond}} on 1, 2 tai 3 yhteistä elektroniparia. Mitä enemmän sidoksia hiilien välillä, sitä vähemmän H:ta: etaani C2H6, eteeni C2H4, etyyni C2H2.');
  A('basics.s5.title', '5. Acids and bases', '5. Hapot ja emäkset');
  A('basics.s5.body', 'An {{t:acid}} gives away H⁺, a {{t:base}} takes H⁺. The {{t:ph}} scale runs 0 to 14: below 7 acidic, above 7 basic. {{t:neutralization}}: acid + base gives water and a salt.',
    '{{t:acid}} luovuttaa H⁺:n, {{t:base}} ottaa H⁺:n. {{t:ph}}-asteikko on 0–14: alle 7 hapan, yli 7 emäksinen. {{t:neutralization}}: happo + emäs antaa vettä ja suolaa.');
  A('basics.s5.groups', 'In structures: a {{t:carboxylic_acid}} group is the acid, an {{t:amine}} group is the base.',
    'Rakenteissa: {{t:carboxylic_acid}}ryhmä on happo, {{t:amine}}ryhmä on emäs.');
  A('basics.ph.lemon', 'lemon juice', 'sitruunamehu');
  A('basics.ph.vinegar', 'vinegar', 'etikka');
  A('basics.ph.water', 'water', 'vesi');
  A('basics.ph.soda', 'baking soda', 'ruokasooda');
  A('basics.ph.ammonia', 'ammonia solution', 'ammoniakkiliuos');
  A('basics.s6.title', '6. Reading a drawing', '6. Piirroksen lukeminen');
  A('basics.s6.body', 'Pick a molecule, then switch on all atoms to see what the drawing hides.',
    'Valitse molekyyli ja näytä kaikki atomit, niin näet mitä piirros piilottaa.');
  A('basics.s6.rule1', 'Corners and line ends are carbon (C).', 'Kulmat ja viivojen päät ovat hiiltä (C).');
  A('basics.s6.rule2', 'H on carbon is hidden: fill up to 4 bonds.', 'Hiileen sidotut H:t piilotetaan: täydennä 4 sidokseen.');
  A('basics.s6.rule3', 'Letters show every other atom (O, N, S...).', 'Kirjaimet näyttävät kaikki muut atomit (O, N, S...).');
  A('basics.s6.pick', 'Molecule', 'Molekyyli');
  A('basics.s6.f_mol', '{{t:molecular_formula}}', '{{t:molecular_formula}}');
  A('basics.s6.f_struct', '{{t:structural_formula}}', '{{t:structural_formula}}');
  A('basics.s6.f_skel', '{{t:skeletal_formula}}', '{{t:skeletal_formula}}');
  A('basics.s7.title', '7. Same formula, different molecule', '7. Sama kaava, eri molekyyli');
  A('basics.s7.body', '{{t:isomer}}s have the same atoms joined in a different order. Different structure, different properties.',
    '{{t:isomer}}eilla on samat atomit eri järjestyksessä. Eri rakenne, eri ominaisuudet.');
  A('basics.s7.same', 'same formula', 'sama kaava');
})(Chem.data.ui);
