# 08 Seed glossary + tables

Seed for `src/data/terms.js`. Format `id | EN | FI`. Wikipedia: **do not guess titles** — omit `wikiEn/wikiFi` and rely on the fallback search link, unless the title is certain (e.g. `Covalent bond` / `Kovalenttinen sidos` are certain; keep those two). If the agent has working internet to Wikipedia, it may fill titles via `https://{lang}.wikipedia.org/w/api.php?action=query&titles=…&format=json` (optional; skip silently if blocked).
Finnish terms are the author's best knowledge of standard Finnish school terminology; keep as is. If unsure about a term, keep it and add `// FI?` in the data file; list those in `STATUS.md`.

| id | EN | FI |
|---|---|---|
| atom | atom | atomi |
| element | element | alkuaine |
| molecule | molecule | molekyyli |
| compound | chemical compound | kemiallinen yhdiste |
| electron | electron | elektroni |
| valence_electron | valence electron | valenssielektroni |
| octet_rule | octet rule | oktettisääntö |
| electronegativity | electronegativity | elektronegatiivisuus |
| covalent_bond | covalent bond | kovalenttinen sidos |
| ionic_bond | ionic bond | ionisidos |
| polar_bond | polar bond | polaarinen sidos |
| hydrogen_bond | hydrogen bond | vetysidos |
| single_bond | single bond | yksinkertainen sidos |
| double_bond | double bond | kaksoissidos |
| triple_bond | triple bond | kolmoissidos |
| hydrocarbon | hydrocarbon | hiilivety |
| saturated | saturated | tyydyttynyt |
| unsaturated | unsaturated | tyydyttymätön |
| alkane | alkane | alkaani |
| alkene | alkene | alkeeni |
| alkyne | alkyne | alkyyni |
| cycloalkane | cycloalkane | sykloalkaani |
| aromatic | aromatic compound | aromaattinen yhdiste |
| benzene | benzene | bentseeni |
| alkyl | alkyl group | alkyyliryhmä |
| functional_group | functional group | funktionaalinen ryhmä |
| alcohol | alcohol | alkoholi |
| phenol | phenol | fenoli |
| ether | ether | eetteri |
| aldehyde | aldehyde | aldehydi |
| ketone | ketone | ketoni |
| carboxylic_acid | carboxylic acid | karboksyylihappo |
| ester | ester | esteri |
| amine | amine | amiini |
| amide | amide | amidi |
| hydroxyl | hydroxyl group | hydroksyyliryhmä |
| carbonyl | carbonyl group | karbonyyliryhmä |
| carboxyl | carboxyl group | karboksyyliryhmä |
| acid | acid | happo |
| base | base | emäs |
| ph | pH | pH |
| neutralization | neutralization | neutraloituminen |
| salt | salt | suola |
| iupac | IUPAC nomenclature | IUPAC-nimeäminen |
| prefix | prefix | etuliite |
| suffix | suffix | pääte |
| locant | locant (position number) | paikkanumero |
| skeletal_formula | skeletal formula | viivakaava |
| structural_formula | structural formula | rakennekaava |
| molecular_formula | molecular formula | molekyylikaava |
| isomer | isomer | isomeeri |
| heterocycle | heterocyclic compound | heterosyklinen yhdiste |
| alkaloid | alkaloid | alkaloidi |
| opioid | opioid | opioidi |
| stereochemistry | stereochemistry | stereokemia |

Add terms as needed (e.g. `methyl`/`metyyli`, `ethyl`/`etyyli`, `solvent`/`liuotin`), never remove seed ids.

## Carbon-count stems
| n | EN stem | FI stem | EN alkyl | FI alkyl |
|---|---|---|---|---|
| 1 | meth | met | methyl | metyyli |
| 2 | eth | et | ethyl | etyyli |
| 3 | prop | prop | propyl | propyyli |
| 4 | but | but | butyl | butyyli |
| 5 | pent | pent | pentyl | pentyyli |
| 6 | hex | heks | hexyl | heksyyli |
| 7 | hept | hept | – | – |
| 8 | oct | okt | – | – |
| 9 | non | non | – | – |
| 10 | dec | dek | – | – |

## Group → suffix table (for Naming legend, `Chem.data.groups`)
| group | EN suffix / prefix | FI suffix / prefix | acid/base |
|---|---|---|---|
| alcohol | -ol (hydroxy-) | -oli (hydroksi-) | neutral |
| phenol | -ol on benzene ring (hydroxy-) | -oli bentseenirenkaassa (hydroksi-) | weakly acidic → label `acidic` |
| ether | alkoxy- / "… ether" | alkoksi- / "…eetteri" | neutral |
| aldehyde | -al | -aali | neutral |
| ketone | -one | -oni | neutral |
| carboxylic_acid | -oic acid | -happo | acidic |
| ester | -oate (alkyl …oate) | -oaatti (alkyyli…oaatti) | neutral |
| amine | -amine | -amiini | basic |
| amide | -amide | -amidi | neutral |
| alkene | -ene | -eeni | neutral |
| alkyne | -yne | -yyni | neutral |
| aromatic | benzene / aryl- | bentseeni / aryyli- | neutral |
