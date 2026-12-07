# 00 Overview

## Goal
Help one adult (Finnish, did high-school chemistry in Finnish ~25 years ago, rusty) rebuild basic organic-chemistry literacy:
- read a chemical name and decompose it (methane, cyclohexane, propan-1-ol, ethyl ethanoate)
- read a skeletal structure drawing and spot functional groups
- recognise real molecules (aspirin, caffeine, …) by the groups/rings in their structure
- relearn terms like *kovalenttinen sidos* with English equivalents and links to Wikipedia

Motivation: a daily quiz game asks "look into the molecular structure of these compounds"; user wants to answer such questions.

## User style → UI copy
User is neurodivergent (AuDHD), prefers blunt, concise, no filler. User drives the flow of information.
- Short sentences. No motivational fluff, no emoji walls. No "Great job!" spam.
- Information is revealed on demand (expanders, hover, click), not dumped. Default views are sparse.
- Each concept: 1–3 lines + a picture + optional "more" expander + Wikipedia link.

## In scope
1. Single self-contained HTML file `dist/chem-tutor.html`, works from `file://`, no network except plain outbound Wikipedia `<a>` links.
2. Tabs: **Basics / Naming / Groups / Molecules / Quiz / Sandbox**.
3. Language toggle FI/EN (full UI + content), key terms shown as `current-lang term (other-lang term)`, per-term Wikipedia link following current language.
4. Hand-built skeletal SVG renderer; toggle to show hidden C and H atoms; functional-group highlighting with consistent colors.
5. Molecule library (~30) with clues. Includes everyday items, medicines, and a few controlled substances **for structure literacy only**.
6. Quiz (name↔structure, spot the group, match to product, **structure→formula, name↔formula pair**), progress in localStorage. Inspired by the daily puzzle "Molecular Monikers": show a ball-and-stick molecule, pick the matching name + molecular formula; short hint on how to read it.
7. Sandbox: name builder (chain 1–10 / ring 3–8, ane/ene/yne, one functional group) → live name breakdown + structure.
8. Light/dark follows system.

## Out of scope (do NOT build)
Stereochemistry (wedges/dashes, R/S, E/Z), reaction mechanisms, real 3D, branching in sandbox, charges/ions/resonance in structure renderer (so no ozone; nitro groups are drawn neutral with pentavalent N), multi-group molecules in sandbox, accounts/backend, analytics, external fonts/CDNs/libraries at runtime, synthesis or preparation info for any substance (never include it).

## Substance content rule
Controlled-substance molecules (morphine, THC, amphetamine, cocaine) appear only as structures with name, formula, functional-group reading and a neutral note: *"Controlled substance in many jurisdictions. Shown for structure reading only."* Nothing about production, dosage, acquisition or effects beyond one neutral line of class (e.g. "opioid", "stimulant"). Keep it dry and factual.

## Definition of done (whole project)
- `npm run check` passes (build + unit tests + molecule validation + jsdom smoke).
- `dist/chem-tutor.html` committed, opens with zero console errors, all 6 tabs usable, FI/EN toggle changes every visible string.
- Every FI/EN string pair present (test enforces).
- `docs/screens/*.png` screenshots if a headless browser is available (optional).
- `STATUS.md` lists decisions, known gaps, and "ideas for later".
