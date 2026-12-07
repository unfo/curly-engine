(function (terms) {
  function T(id, en, fi, defEn, defFi, extra) {
    var o = { en: en, fi: fi, def: { en: defEn, fi: defFi } };
    if (extra) { for (var k in extra) o[k] = extra[k]; }
    terms[id] = o;
  }

  T('atom', 'atom', 'atomi',
    'The smallest unit of an element. A nucleus with electrons around it.',
    'Alkuaineen pienin yksikkö. Ytimen ympärillä on elektroneja.');
  T('element', 'element', 'alkuaine',
    'A substance made of only one kind of atom, like carbon or oxygen.',
    'Aine, jossa on vain yhtä atomilajia, esimerkiksi hiiltä tai happea.');
  T('molecule', 'molecule', 'molekyyli',
    'A group of atoms joined by covalent bonds.',
    'Joukko atomeja, jotka on liitetty yhteen kovalenttisilla sidoksilla.');
  T('compound', 'chemical compound', 'kemiallinen yhdiste',
    'A substance made of two or more elements bonded in a fixed ratio.',
    'Aine, jossa on kahta tai useampaa alkuainetta kiinteässä suhteessa.');
  T('electron', 'electron', 'elektroni',
    'A tiny negative particle around the nucleus. Electrons make bonds.',
    'Pieni negatiivinen hiukkanen ytimen ympärillä. Elektronit muodostavat sidokset.');
  T('valence_electron', 'valence electron', 'valenssielektroni',
    'An outer-shell electron. These are the ones atoms share or transfer in bonds.',
    'Uloimman kuoren elektroni. Atomit jakavat tai luovuttavat niitä sidoksissa.');
  T('octet_rule', 'octet rule', 'oktettisääntö',
    'Atoms tend to bond until they have 8 outer electrons. Hydrogen needs only 2.',
    'Atomit pyrkivät saamaan 8 uloimman kuoren elektronia. Vety tarvitsee vain 2.');
  T('electronegativity', 'electronegativity', 'elektronegatiivisuus',
    'How strongly an atom pulls bonding electrons toward itself.',
    'Kuinka voimakkaasti atomi vetää sidoselektroneja puoleensa.');
  T('covalent_bond', 'covalent bond', 'kovalenttinen sidos',
    'Two atoms share electrons. Holds most organic molecules together.',
    'Kaksi atomia jakaa elektroneja. Pitää useimmat orgaaniset molekyylit koossa.',
    { wikiEn: 'Covalent bond', wikiFi: 'Kovalenttinen sidos' });
  T('ionic_bond', 'ionic bond', 'ionisidos',
    'Attraction between a positive and a negative ion. Typical of salts.',
    'Positiivisen ja negatiivisen ionin välinen vetovoima. Tyypillinen suoloille.');
  T('polar_bond', 'polar bond', 'polaarinen sidos',
    'A covalent bond where electrons sit closer to one atom, giving slight charges.',
    'Kovalenttinen sidos, jossa elektronit ovat lähempänä toista atomia. Syntyy pieniä osittaisvarauksia.');
  T('hydrogen_bond', 'hydrogen bond', 'vetysidos',
    'Weak attraction between an H on O or N and a lone pair on another O or N.',
    'Heikko vetovoima O:han tai N:ään sitoutuneen H:n ja toisen O:n tai N:n elektroniparin välillä.');
  T('single_bond', 'single bond', 'yksinkertainen sidos',
    'One shared electron pair between two atoms. Drawn as one line.',
    'Yksi jaettu elektronipari kahden atomin välillä. Piirretään yhtenä viivana.');
  T('double_bond', 'double bond', 'kaksoissidos',
    'Two shared electron pairs between two atoms. Drawn as two lines.',
    'Kaksi jaettua elektroniparia kahden atomin välillä. Piirretään kahtena viivana.');
  T('triple_bond', 'triple bond', 'kolmoissidos',
    'Three shared electron pairs between two atoms. Drawn as three lines.',
    'Kolme jaettua elektroniparia kahden atomin välillä. Piirretään kolmena viivana.');
  T('hydrocarbon', 'hydrocarbon', 'hiilivety',
    'A compound made only of carbon and hydrogen.',
    'Yhdiste, jossa on vain hiiltä ja vetyä.');
  T('saturated', 'saturated', 'tyydyttynyt',
    'Only single bonds between carbons. Holds the maximum number of hydrogens.',
    'Hiilten välillä on vain yksinkertaisia sidoksia. Vetyjä on mahdollisimman paljon.');
  T('unsaturated', 'unsaturated', 'tyydyttymätön',
    'Has at least one double or triple C–C bond, so fewer hydrogens.',
    'Sisältää vähintään yhden C–C-kaksois- tai kolmoissidoksen, joten vetyjä on vähemmän.');
  T('alkane', 'alkane', 'alkaani',
    'Hydrocarbon with only single bonds. Names end in -ane, like ethane.',
    'Hiilivety, jossa on vain yksinkertaisia sidoksia. Nimen pääte on -aani, esimerkiksi etaani.');
  T('alkene', 'alkene', 'alkeeni',
    'Hydrocarbon with at least one C=C double bond. Names end in -ene.',
    'Hiilivety, jossa on vähintään yksi C=C-kaksoissidos. Nimen pääte on -eeni.');
  T('alkyne', 'alkyne', 'alkyyni',
    'Hydrocarbon with at least one C≡C triple bond. Names end in -yne.',
    'Hiilivety, jossa on vähintään yksi C≡C-kolmoissidos. Nimen pääte on -yyni.');
  T('cycloalkane', 'cycloalkane', 'sykloalkaani',
    'An alkane whose carbons form a ring, like cyclohexane.',
    'Alkaani, jonka hiilet muodostavat renkaan, esimerkiksi sykloheksaani.');
  T('aromatic', 'aromatic compound', 'aromaattinen yhdiste',
    'A compound with a flat ring of delocalised electrons, like benzene.',
    'Yhdiste, jossa on tasomainen rengas ja siirtyilevät elektronit, kuten bentseenissä.');
  T('benzene', 'benzene', 'bentseeni',
    'A ring of 6 carbons with 6 hydrogens, C6H6. The basic aromatic unit.',
    'Kuuden hiilen rengas, jossa on 6 vetyä, C6H6. Aromaattisten yhdisteiden perusrakenne.');
  T('alkyl', 'alkyl group', 'alkyyliryhmä',
    'A carbon chain hanging off a molecule, like methyl or ethyl. An alkane minus one H.',
    'Molekyylin sivulla oleva hiiliketju, kuten metyyli tai etyyli. Alkaani miinus yksi H.');
  T('functional_group', 'functional group', 'funktionaalinen ryhmä',
    'A specific group of atoms that gives a molecule its typical reactions.',
    'Tietty atomiryhmä, joka antaa molekyylille sen tyypilliset reaktiot.');
  T('alcohol', 'alcohol', 'alkoholi',
    'Has an –OH group on a saturated carbon. Names end in -ol.',
    'Tyydyttyneeseen hiileen on liittynyt –OH-ryhmä. Nimen pääte on -oli.');
  T('phenol', 'phenol', 'fenoli',
    'Has an –OH group directly on a benzene ring. Weakly acidic.',
    'Bentseenirenkaaseen on suoraan liittynyt –OH-ryhmä. Heikosti hapan.');
  T('ether', 'ether', 'eetteri',
    'An oxygen between two carbons: C–O–C.',
    'Happi kahden hiilen välissä: C–O–C.');
  T('aldehyde', 'aldehyde', 'aldehydi',
    'C=O at the end of a chain, with an H on that carbon: –CHO. Names end in -al.',
    'C=O ketjun päässä, ja samassa hiilessä on H: –CHO. Nimen pääte on -aali.');
  T('ketone', 'ketone', 'ketoni',
    'C=O in the middle of a chain, between two carbons. Names end in -one.',
    'C=O ketjun keskellä kahden hiilen välissä. Nimen pääte on -oni.');
  T('carboxylic_acid', 'carboxylic acid', 'karboksyylihappo',
    'Has a –COOH group. Weak acid. Names end in -oic acid.',
    'Sisältää –COOH-ryhmän. Heikko happo. Nimen pääte on -happo.');
  T('ester', 'ester', 'esteri',
    'Has –COO– between two carbon groups. Often fruity smelling.',
    'Sisältää –COO–-ryhmän kahden hiiliryhmän välissä. Tuoksuu usein hedelmäiseltä.');
  T('amine', 'amine', 'amiini',
    'Has a nitrogen bonded to carbon, like –NH2. Basic. Names end in -amine.',
    'Typpi on sitoutunut hiileen, esimerkiksi –NH2. Emäksinen. Nimen pääte on -amiini.');
  T('amide', 'amide', 'amidi',
    'Has a nitrogen next to a C=O: –CONH2. Names end in -amide.',
    'Typpi on C=O-ryhmän vieressä: –CONH2. Nimen pääte on -amidi.');
  T('hydroxyl', 'hydroxyl group', 'hydroksyyliryhmä',
    'The –OH group: one oxygen bonded to one hydrogen.',
    '–OH-ryhmä: yksi happi, johon on liittynyt yksi vety.');
  T('carbonyl', 'carbonyl group', 'karbonyyliryhmä',
    'The C=O group: a carbon double-bonded to an oxygen.',
    'C=O-ryhmä: hiili, jolla on kaksoissidos happeen.');
  T('carboxyl', 'carboxyl group', 'karboksyyliryhmä',
    'The –COOH group: a carbonyl and a hydroxyl on the same carbon.',
    '–COOH-ryhmä: karbonyyli ja hydroksyyli samassa hiilessä.');
  T('acid', 'acid', 'happo',
    'A substance that gives away H+ ions in water. pH below 7.',
    'Aine, joka luovuttaa vedessä H+-ioneja. pH on alle 7.');
  T('base', 'base', 'emäs',
    'A substance that takes up H+ ions in water. pH above 7.',
    'Aine, joka ottaa vedessä vastaan H+-ioneja. pH on yli 7.');
  T('ph', 'pH', 'pH',
    'A scale from 0 to 14 for acidity. Below 7 acidic, 7 neutral, above 7 basic.',
    'Happamuuden asteikko 0–14. Alle 7 hapan, 7 neutraali, yli 7 emäksinen.');
  T('neutralization', 'neutralization', 'neutraloituminen',
    'An acid and a base react to form a salt and water.',
    'Happo ja emäs reagoivat keskenään ja muodostavat suolaa ja vettä.');
  T('salt', 'salt', 'suola',
    'An ionic compound made of positive and negative ions, like NaCl.',
    'Ioneista koostuva yhdiste, jossa on positiivisia ja negatiivisia ioneja, esimerkiksi NaCl.');
  T('iupac', 'IUPAC nomenclature', 'IUPAC-nimeäminen', // FI?
    'The official system for naming compounds, so each name matches one structure.',
    'Yhdisteiden virallinen nimeämisjärjestelmä: yksi nimi vastaa yhtä rakennetta.');
  T('prefix', 'prefix', 'etuliite',
    'The start of a name. Shows side groups, like methyl- or hydroxy-.',
    'Nimen alku. Kertoo sivuryhmät, esimerkiksi metyyli- tai hydroksi-.');
  T('suffix', 'suffix', 'pääte',
    'The end of a name. Shows the main group, like -ol or -oic acid.',
    'Nimen loppu. Kertoo pääryhmän, esimerkiksi -oli tai -happo.');
  T('locant', 'locant (position number)', 'paikkanumero', // FI?
    'A number in a name that says which carbon carries a group or bond.',
    'Nimessä oleva numero, joka kertoo, missä hiilessä ryhmä tai sidos on.');
  T('skeletal_formula', 'skeletal formula', 'viivakaava',
    'Lines are bonds, corners and ends are carbons, and C–H are not drawn.',
    'Viivat ovat sidoksia, kulmat ja päät hiiliä, eikä C–H-sidoksia piirretä.');
  T('structural_formula', 'structural formula', 'rakennekaava',
    'Shows every atom and how they are connected.',
    'Näyttää jokaisen atomin ja sen, miten atomit ovat yhteydessä toisiinsa.');
  T('molecular_formula', 'molecular formula', 'molekyylikaava',
    'Counts the atoms of each element, like C2H6O. Does not show connections.',
    'Kertoo kunkin alkuaineen atomien määrän, esimerkiksi C2H6O. Ei näytä sidoksia.');
  T('isomer', 'isomer', 'isomeeri',
    'Same molecular formula, different structure.',
    'Sama molekyylikaava, mutta eri rakenne.');
  T('heterocycle', 'heterocyclic compound', 'heterosyklinen yhdiste', // FI?
    'A ring containing at least one atom other than carbon, like N or O.',
    'Rengas, jossa on vähintään yksi muu atomi kuin hiili, esimerkiksi N tai O.');
  T('alkaloid', 'alkaloid', 'alkaloidi',
    'A nitrogen-containing compound made by plants. Many act on the body.',
    'Kasvien tuottama typpeä sisältävä yhdiste. Monet vaikuttavat elimistöön.');
  T('opioid', 'opioid', 'opioidi',
    'A compound that acts on opioid receptors. Used mainly for pain relief.',
    'Yhdiste, joka vaikuttaa opioidireseptoreihin. Käytetään pääasiassa kivunlievitykseen.');
  T('stereochemistry', 'stereochemistry', 'stereokemia',
    'The study of how atoms are arranged in 3D space.',
    'Tutkii, miten atomit ovat järjestäytyneet kolmiulotteisessa avaruudessa.');

  // Extra terms
  T('methyl', 'methyl', 'metyyli',
    'A –CH3 group: one carbon with three hydrogens.',
    '–CH3-ryhmä: yksi hiili ja kolme vetyä.');
  T('ethyl', 'ethyl', 'etyyli',
    'A –CH2CH3 group: a two-carbon chain.',
    '–CH2CH3-ryhmä: kahden hiilen ketju.');
  T('solvent', 'solvent', 'liuotin',
    'A liquid that dissolves other substances, like water or ethanol.',
    'Neste, joka liuottaa muita aineita, esimerkiksi vesi tai etanoli.');
  T('carbon', 'carbon', 'hiili',
    'Element C. Forms 4 bonds and builds the backbone of organic molecules.',
    'Alkuaine C. Muodostaa 4 sidosta ja on orgaanisten molekyylien runko.');
  T('hydrogen', 'hydrogen', 'vety',
    'Element H. Forms 1 bond. The smallest atom.',
    'Alkuaine H. Muodostaa 1 sidoksen. Pienin atomi.');
  T('oxygen', 'oxygen', 'happi',
    'Element O. Forms 2 bonds, or one double bond.',
    'Alkuaine O. Muodostaa 2 sidosta tai yhden kaksoissidoksen.');
  T('nitrogen', 'nitrogen', 'typpi',
    'Element N. Usually forms 3 bonds.',
    'Alkuaine N. Muodostaa yleensä 3 sidosta.');
  T('chain', 'chain', 'ketju',
    'Carbons joined in a row. The longest one is the main chain.',
    'Peräkkäin liittyneet hiilet. Pisin ketju on pääketju.');
  T('ring', 'ring', 'rengas',
    'Carbons joined in a closed loop.',
    'Suljettuun silmukkaan liittyneet hiilet.');
  T('substituent', 'substituent', 'sivuryhmä',
    'An atom or group attached to the main chain or ring.',
    'Pääketjuun tai renkaaseen liittynyt atomi tai ryhmä.');
})(Chem.data.terms);
