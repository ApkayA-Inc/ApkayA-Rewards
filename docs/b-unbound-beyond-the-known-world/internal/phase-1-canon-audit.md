# B:UNBOUND — Phase 1 Canon Audit

**Date:** 21 December 2026 (recorded 22 December 2026)  
**Scope:** all 14 markdown files in `docs/b-unbound-beyond-the-known-world/` at commit `beec066` — 13,914 words.  
**Status:** Phase 1 deliverable of the master brief. Analysis only. Every "proposed fix" here is a proposal, **not canon**; the decisions it asks for are listed in [phase-2-canon-repair-proposals.md](phase-2-canon-repair-proposals.md). Nothing in the existing canon files was changed.

**Method:** the full folder was read from the public repository snapshot; quotes are verbatim from that snapshot. The companion proposal for the Aegis Coalition and the Sovereign Court (GPT, 21 Dec 2026) is recorded in Appendix A of the Phase 2 document and is also a proposal.

---

## Summary

The world's own spine is strong — an engineered sea-wall, a flood everyone half-remembers, the Tide Census, the Missing Bell, Echo as a damaged repair protocol, a pre-flood rescue mark older than the crew that carries it. But the layer that decides what the franchise looks like — its power system, its political offices, much of its cast — still traces one-to-one to *One Piece* and *Hunter × Hunter*. There are 13 canon conflicts, 14 gaps against the master brief, 7 naming collisions and 10 originality findings to settle before anything further is built on top.

- **Keep:** the shelf premise, the flood, the Tide Census, the Missing Bell, Echo, the Salt-Line mark, the three-linked-conflict engine, the Calamity ecology, the process documents.
- **Repair:** 13 conflicts (C1–C13), 14 gaps (G1–G14), 7 naming collisions (N1–N7).
- **Decide:** 14 decisions D1–D14; the four that gate everything else are **D5** (originality scope), **D1** (canon-status labels), **D3** (Coalition–Court hierarchy) and **D4** (the Warlord map).

---

## 1. The bible as it stands

All fourteen files the master brief names already exist in their own GitBook space. They were created and renamed three times on 21 December 2026 (*Shatterglass Horizon* → *The Horizon That Drowned* → *B:UNBOUND*); there is one revision of the content.

| File | Words | What it is — and its state |
|---|---:|---|
| [README.md](../README.md) | 299 | Orientation; sets the canon baseline. Sound. |
| [SUMMARY.md](../SUMMARY.md) | 85 | Navigation; reaches all 14 files. Sound. |
| [franchise-overview.md](../franchise-overview.md) | 930 | Promise, logline, ten crew one-liners, five arcs, the three-linked-conflict engine. Strong. |
| [volume-1-world.md](../volume-1-world.md) | 1,163 | Premise, Shelf, politics in three short paragraphs, six Pneuma schools, Shard-Core and Crown-Pressure rules, five Calamities, visual language. Thin on institutions. |
| [volume-2-characters.md](../volume-2-characters.md) | 2,794 | 25 named individuals + 3 group entries. Visual descriptions for the 10 crew only; ages for 8 of 25. |
| [volume-3-story-architecture.md](../volume-3-story-architecture.md) | 1,129 | Five macro-arcs with sub-arcs and climaxes, ten proposed mysteries, pacing rules. Good. |
| [volume-4-rpg-and-franchise.md](../volume-4-rpg-and-franchise.md) | 790 | RPG systems, rarity, monetisation, admin, security. Mostly commercial; little B:UNBOUND content. |
| [world-atlas.md](../world-atlas.md) | 976 | Seven sectors at about six lines each; Shelf, Outer Rim, travel rules. |
| [mysteries-and-revelations.md](../mysteries-and-revelations.md) | 1,033 | Five central mysteries, seven supporting threads, payoff schedule, reveal checklist. The strongest document in the set. |
| [novel-series-blueprint.md](../novel-series-blueprint.md) | 1,200 | Fifteen books in five trilogies; Book 1 outlined in five parts; Books 2–15 = title + one line. |
| [episode-roadmap.md](../episode-roadmap.md) | 1,507 | Five arcs, fifty named mini-arcs, episode ranges. Arithmetic checks out. |
| [episode-script-template.md](../episode-script-template.md) | 565 | Twelve-part script and storyboard template with a combat-continuity sheet. Usable as-is. |
| [canon-reference.md](../canon-reference.md) | 581 | 14 fixed facts, 9 open questions, 14 character checks, an empty episode ledger, a proposal form, a one-line change log. |
| [canon-lock-prompt.md](../canon-lock-prompt.md) | 862 | The standing creative and continuity brief. Solid. |

### What to protect

1. **The Shelf as a machine, and the lie that is half-true.** The best idea is not "the wall is fake" but Mystery 2's answer: the wall was both quarantine infrastructure and political control infrastructure.
2. **The Salt-Line mark as a pre-flood rescue network's sign.** It turns found family into history instead of sentiment.
3. **The Tide Census.** Whole communities removed from tax and military maps, with descendants still alive. Political, concrete, needs no magic.
4. **The Missing Bell.** A mechanical signal, not a prophecy.
5. **Echo as a damaged repair protocol that reads requests literally.** The right kind of mystery; it needs one rule set (C5), not more wonder.
6. **The three-linked-conflict engine.** Survival + human conflict + historical evidence in every location.
7. **The Calamities as consequences, not monsters** — Iron-Root as abandoned terraforming machinery; the Hunger-Tide whose "hunger" may be a survival response.
8. **The process documents.** Canon-change protocol, script template, travel rules, originality guardrails, reveal checklist.

The episode arithmetic is exact: ten mini-arcs per macro-arc at 25, 30, 35, 45 and 45 episodes fills 1,800.

---

## 2. Conflicts (C1–C13)

Thirteen places where two documents disagree, or where the text asks a reader to hold two pictures at once.

### C1. The Court's seat is in two places — and on no map

> "concealed ruling circle operating from the central spire" — `volume-1-world.md` §3
>
> "Landmarks: Sky-Spire, the Red Contract Hall, the Silent Exchange." — `world-atlas.md`, Sector IV — The Brass Meridian

The "central spire" is never named or placed. The only spire on the map is the Sky-Spire, in Sector IV, and no text says they are the same thing. **Proposed fix:** name the seat once and add it to the atlas; decide (D3) whether the Court is at the Sky-Spire or at a separate, unmapped point at the basin's centre.

### C2. The Coalition and the Court have no stated hierarchy

> "He refuses promotion to High General to avoid direct Sovereign Court command." — `volume-2-characters.md`, #12 Marshal Thorne Valen

That sentence is the only hint of a chain of command in all fourteen files. Who founded whom, who appoints the High Generals, whether the Coalition's charter binds the Court, and which of the two benefits from the public lie — none of it is written down. The master brief §6.2 says explicitly: do not leave the relationship vague. **Proposed fix:** adopt, amend or reject CP-01–CP-06 (Phase 2, Appendix A), which gives a founding sequence, a sealed-rider command line and what each side cannot see (D3).

### C3. The Seven Warlords do not touch the world's politics

> "Baron Vesperian's networks" is the only Warlord the atlas names. Outside volume II the word appears twice: "the Warlords, Seraphina's Vipera and the ark succession conflict" and "while Warlords bargain for leverage". — `world-atlas.md` Sector VI; `episode-roadmap.md` 761–795

One of the seven has a named territory (Seraphina, Vipera). None of the seven has a relationship to the Coalition or the Court, a military or an economy, or a place in any arc except Malakor's duel and Seraphina's gate. The prompt's §5 mixed structure is unbuilt. **Proposed fix:** a one-page Warlord map (D4).

### C4. "Continental" Warlords — and an arid continent — in an island basin

> "D. Seven Continental Warlords" … "Sir Sabaku — Arid-continent ruler" — `volume-2-characters.md` §D, #22

The Inner Basin is "thousands of islands and seven major sea sectors". No sector has a continent or a desert; the only "continent-scale" thing in the bible is the Outer Rim beyond the Shelf, which nobody in the Basin has seen. **Proposed fix:** drop "Continental"; give Sabaku a domain that exists on the atlas (the dry volcanic ash plateaux of Sector I would fit) or move him (D4).

### C5. Echo's price has two different rules

> "If Echo awakens, it can grant miraculous healing or reality shifts, but the next person who makes a request pays a terrible price." — `volume-2-characters.md`, #7 Pip
>
> "it interprets requests literally and transfers cost to a connected life or memory." — `mysteries-and-revelations.md`, Mystery 4

The versions disagree on who pays, when, and whether Echo chooses. The master brief §12 asks for 18 separate rule questions; none is answered today. **Proposed fix:** one rule sheet, one model; the losing sentence is re-labelled as an in-world belief or cut (D6).

### C6. "The Ice Wall" and "the true gate" are used, never defined

> "a pre-flood tablet about the Ice Wall." … "reached the true gate of the Ice Wall." — `volume-2-characters.md` #4 Lyra Thorne; #11 Aurelius Vance

Every other document says "Shelf Barrier" and "gates". Nothing states whether the Ice Wall is an in-world name for the Shelf or something else, and the "true gate" where the protagonist's father vanished is never defined, mapped or distinguished from the other gates. **Proposed fix:** glossary plus one line defining the true gate (D13).

### C7. Kael's prison hull: one escape or two?

> "a disgraced rebel chef-smuggler sacrificed his own arm to free Kael from a Damp-Stone prison hull." — `volume-2-characters.md` #1
>
> "A damaged prison hull drifts into the harbor. Its inner plates are lined with Damp-Stone. Kael recognizes a mark on the hull from the hat left to him by the rebel chef-smuggler…" — `novel-series-blueprint.md` Part I

Is the hull drifting into harbour the same hull Kael escaped from? If yes, where has it been and who sailed it in? If no, why the same mark? And what is the mark on the hat? **Proposed fix:** one canon paragraph, entered in the chronology (D7).

### C8. A republic with a royal guard

> "Sector V — The Deep-Trench Marches … Power structure: the Deep-Trench Republic" … "former royal guard of the Deep-Trench Republic." — `world-atlas.md`; `volume-2-characters.md` #10

A republic either has a royal house, a ceremonial remnant, or no "royal" guard. None is stated. **Proposed fix:** name the institution in one line (D12).

### C9. No dates anywhere — and no chronology

No present year and no era name; "eight centuries before the main story" is the only anchor. Ages exist for 8 of the 25 named people (crew only, inside the Visual line); Warlords, High Generals and legends have none. Aurelius's disappearance has no date. "The old era" and "pre-flood" are never dated. Vesp's fifty-year fog puts him in his seventies at least; the Court's longevity implies an archive older than eight centuries — neither is stated. **Proposed fix:** a new `chronology.md`, with a present-year convention and a status column on every row (D2).

### C10. "The Unbound" is three things at once, and "B:" is nothing

> "Aurelius Vance — The Unbound" … "he assembled the Unbound expedition" … "Retired twin-axe enforcer of the Unbound crew" — `volume-2-characters.md` #11, #14

The brief lists "the meaning of the title The Unbound" as one of ten great mysteries; the bible has already spent the name on an epithet, an expedition and a crew. The "B:" in front of UNBOUND appears in every title in the folder and is never explained, or even listed as a question. **Proposed fix:** decide for each whether it is an in-world title, an author-only secret, or a brand device (D8).

### C11. "Sovereign" means two unrelated things

> "Sovereign Court: concealed ruling circle…" … "Sector Sovereigns: regional rulers and commercial powers controlling ports, islands, armies or trade networks." — `volume-1-world.md` §3

Is a sector sovereign a member of the Court, an appointee, or its rival? Nothing says. **Proposed fix:** one sentence of hierarchy (D3), or rename one of the two (D11).

### C12. The novels introduce the crew about ninety episodes early

> Riven at 21–45, Sera at 46–70, Lyra at 71–100, Jester at 126–150 … "Kael's rescue brings him into contact with Riven … Sera … and Lyra" … "Jester's decoys" — `episode-roadmap.md` Arc I; `novel-series-blueprint.md` Book 1 Parts III–IV

The bible claims one canon. In the animated plan the crew assemble one by one over 250 episodes; in Book 1 five of them are already at Kael's side by Part III. **Proposed fix:** state the canon introduction order and adjust Book 1 or Arc I (D10).

### C13. A dangling enemy: "the High General responsible"

> "Riven shattered the clan's obedience crest and swore to confront the High General responsible." — `volume-2-characters.md` #2

There are four High Generals. None is named here, none is linked to the Glass Dojo trial, and the mystery ledger does not list the question. **Proposed fix:** name the General, or enter "who ordered the Glass Dojo purge" as an open mystery with a planned reveal.

---

## 3. Gaps against the master brief (G1–G14)

*Absent* = nothing usable exists yet; *thin* = a sentence or two where the brief asks for a structure.

| # | Brief asks for | In the bible today | State |
|---|---|---|---|
| G1 | §21 canon status labels (six statuses on every important fact) | None used. `canon-reference.md` splits "Fixed facts" from "Open questions" only; no in-world-belief or author-only layer. | absent |
| G2 | §21 twelve registries | One empty episode-ledger table and a partial mystery ledger. The other ten do not exist. | absent |
| G3 | §6.1 Aegis Coalition — founding, hierarchy, legal authority, member states, economy, factions, reform, Warlord relations, reputation, private aim | Two sentences in volume I plus the four High Generals in volume II. | thin — GPT proposal attached |
| G4 | §6.2 Sovereign Court — origin, authority, legitimacy, institutions, relationship to the Coalition (explicitly not vague) | One sentence in volume I, one mention in the roadmap. | thin — GPT proposal attached |
| G5 | §5 Seven Warlords — 21 fields each, mixed political structure | Seven entries of 3–6 lines; no age, no visual, no institution, one named territory; not mapped to sectors or arcs. | thin |
| G6 | §8 character dossiers — nine sections per major character | 25 named + 3 groups. Crew get 5–10 lines; only the crew have a Visual; ages for 8 of 25; zero voice samples, zero psychology, relationship, ambition or arc blocks in the brief's form. Warlords, Generals, legends, Court and Marauders have headlines only. | no complete dossier |
| G7 | §4 pre-flood history — civilisations, politics, technology, survivors, lost records, who benefited | No pre-flood civilisations, names, calendar or politics. The Flood's cause is three sentences of author note: a chain reaction in a pre-flood control network. | thin |
| G8 | §10 power system — 16-field sheet per ability | Six schools named. No per-ability sheet; no learning or training rules; no rarity or numbers for Crown-Pressure; no Shard-Core bonding rule; no Blood-Vow enforcement rule; no named-technique list. | half |
| G9 | §11 mystery ledger — full field set | Five central + seven supporting threads with clues and a payoff schedule. Most fields missing. Five of the brief's ten mysteries are absent: the pre-flood civilisations; what lies beyond the horizon; the meaning of "The Unbound"; the secrets of the seven sectors; the ancient world ↔ modern powers link. No clue index by episode. | half |
| G10 | §14.1 arc construction — per arc: location, local history, new characters, stakes, consequences | Five arcs, fifty named mini-arcs; no arc-level sheet. Arc I is ten origin sub-arcs in a row — one shape ten times. | thin |
| G11 | §14.2 episode planning | Zero episodes. No season boundaries inside any of the five arcs (250 / 300 / 350 / 450 / 450). | absent |
| G12 | §15 fifteen-book blueprint — 14 fields per book | Book 1 has a five-part outline. Books 2–15 have a title and one sentence each. | 1 of 15 |
| G13 | §16–18 animation, RPG, ships, tech, creatures | Volume IV is mainly monetisation, rarity, admin and security — almost none of it B:UNBOUND content. No animation direction, no visual identity, no ships (the crew's own ship has no name), no tech, no creatures beyond the five Calamities. | absent |
| G14 | §13 naming conventions, §4 in-world belief | No naming document; names mix Japanese, Italian, Latin, English and invented forms with no per-region rule. No register of what people are taught or believe about the Flood and the Wall — "the public lie" is one line. | absent |

Not a gap: the fourteen files the brief names all exist, the links work, the GitBook space is wired, and the episode arithmetic is exact.

---

## 4. The largest finding: originality (O1–O10)

The master brief names two inspirations and forbids reproducing them. The current bible was clearly built with both open: these are structural correspondences a reader — or a rights lawyer — would name within a minute. They are structural parallels, not a claim about intent.

| # | In B:UNBOUND | Corresponds to | Closeness |
|---|---|---|---|
| O1 | **Shard-Cores.** Crystals recovered from trenches near the Shelf grant elemental, bestial or spatial powers; deep seawater and Damp-Stone suppress them. | *One Piece*: Devil Fruits; seawater weakness; Sea-Prism Stone (seastone). | high |
| O2 | **Crown-Pressure.** Read-Intent; Hard-Edge (strikes "the true body of certain Shard-Core users"); Shock-Claim (overwhelms the weak-willed, black-gold lightning). | *One Piece*: Haki — Observation, Armament, Conqueror's. Same three functions. | high |
| O3 | **Four High Generals.** Ignis (magma), Lux (light, records), Glacius (cryo, defector), Vesper (gravity, ten-second foresight, blinded himself). | *One Piece*: the Marine Admirals — Akainu (magma), Kizaru (light), Aokiji (ice), Fujitora (gravity, blind). | high |
| O4 | **The Seven Warlords.** Empress of a matriarchal island, petrification gaze, Vipera (Seraphina); "world's greatest swordsman" waiting for the hero's swordsman (Malakor); desert ruler hunting a superweapon with covert agents (Sabaku); underworld broker selling stolen powers (Vesperian); pirate captain whose spatial power does bloodless surgery at the cost of lifespan (Valen); cyborg who gave up free will to shield his people (Titan-0); clown who "fails upward" into command of an armada (Zephyr, "The Crimson Clown"). | *One Piece*: the Seven Warlords of the Sea, one for one — Boa Hancock, Dracule Mihawk, Sir Crocodile, Donquixote Doflamingo, Trafalgar Law, Bartholomew Kuma, Buggy. | high (all seven) |
| O5 | **The crew, role for role.** Kael — captain who inherits a battered hat, cooks, "Elastic Reverb", power-up bleaches hair white. Riven — stoic swordsman sworn to duel the greatest swordsman. Sera — navigator with a weather rod and a "helpless" con. Lyra — archaeologist reading forbidden tablets; sole child survivor of a scholar island destroyed by the state; eyes flare crimson under stress; chains that cost lifespan. Dante — fighting surgeon, flame kicks, vow never to strike women. Jester — "loudly cowardly while travelling" sniper, slingshot, decoys. Pip — small non-human doctor, timid, flustered by praise, brave in emergencies. Garrick — cyborg shipwright, blue pompadour, oversized mechanical arms. Vesp — skeleton in top hat and tailcoat, musician, soul-cantor, cane that becomes a weapon. Oshiro — gilled helmsman, former guard. | *One Piece*: the Straw Hats — Luffy + Sanji; Zoro; Nami; Nico Robin; Chopper + Sanji; Usopp; Chopper; Franky; Brook; Jinbe. And *Hunter × Hunter*: Kurapika (sole survivor, crimson eyes, binding chains with a life penalty) fused into Lyra. | high (all ten) |
| O6 | **"Buster Purge"** — the Coalition operation that destroys Lyra's home island. | *One Piece*: "Buster Call" — the government operation that destroys Ohara, leaving one child survivor. | high (name) |
| O7 | **Blood-Vows** — self-imposed restrictions that concentrate Pneuma, strict conditions, consequences when broken. | *Hunter × Hunter*: Nen Vows and Limitations. | high |
| O8 | **Glacius's Relic Codex** — a conjured book that steals or replicates a defeated foe's power under strict conditions. | *Hunter × Hunter*: Chrollo's "Skill Hunter". | high |
| O9 | **Vesper's ten-second foresight** window. | *Hunter × Hunter*: Tserriednich's ten-second future sight. | high |
| O10 | **The macro-frame:** an event 800 years ago the ruling powers suppress; a maritime coalition that taxes routes and teaches official history; a covered empty seat in the ruling chamber; a wall ringing the world. | *One Piece*: the Void Century; the World Government; the Empty Throne; the Red Line. | medium–high |

### What that means

The world-level ideas are not the problem. The Flood, the engineered Shelf, the Tide Census, the Missing Bell, the mark, Echo's covenant, the Calamities as consequences — none has an ancestor that could be pointed at. They are the reason the bible is worth fixing rather than replacing.

The problem is the layer readers meet first. As written, a reader meets the power system, the titles, the crew and the seven post-holders before the mystery of the flood — and every one of those is a renamed piece of *One Piece* or *Hunter × Hunter*. The bible would be read as a One Piece-inspired setting, which the brief forbids. The longer the dependent files are written on this layer, the more expensive it becomes to change: the arc plan already assumes Crown-Pressure trials, Marauder hunts for Core bearers, a Warlord duel, an ark and a seven-flag summit.

### A direction out — a sketch, not canon

Decision **D5** asks for one of three scopes: ignore the overlap; rename names and designs and leave the mechanics (not enough — the mechanics are the closest part); or **keep the world, rebuild the layer** (recommended). That last one has four principles:

1. **Build the power system out of the world's own engineering.** The Flood and the Shelf are machinery. Make ability a duty attached to a station — a beacon, a bell, a ballast, a sluice — with a cost taken out of the body, the place or the ledger. Nothing you eat; no seawater allergy; no negating stone.
2. **Build the institutions out of the peace, not out of someone else's offices.** Let the seven great powers of the Basin grow from the post-Flood settlement — treaty, harbour, ledger, beacon — each with a constituency and a reason to exist.
3. **Build each crew member from their wound and their region, then give them a job.** Never pick the job first and a familiar character second. Keep Kael's function (captain, cook, found-family engine); lose the hat, the rubber and the white hair.
4. **Replace names that carry other people's characters:** "Sabaku" (Japanese for "desert"), "Buster Purge", "Alexandria-9".

---

## 5. Naming and terminology (N1–N7)

| # | Issue | Detail | Proposed fix |
|---|---|---|---|
| N1 | **Vance / Vane / Valen** | Seven people on three one-letter-apart surnames: Kaelen, Sera and Aurelius Vance; Jester Vane; Vane Corvus; Marshal Thorne Valen; Captain Valen. | Rename Captain Valen and Vane Corvus. Decide whether the Vance trio's shared surname is a common Sector I name or a planted clue. |
| N2 | **The three Vespers** | Vespera "Vesp" Requiem (crew), High General Vesper (antagonist), Baron Vesperian (Warlord). | Keep one; rename the other two. |
| N3 | **Thorne** | Lyra Thorne and her grandfather Marshal Thorne Valen: her surname is his given name. Unexplained. | Say it is matrilineal, or rename one. |
| N4 | **Sovereign Court / Sector Sovereigns** | Two unrelated uses of "sovereign" (C11). | One sentence of hierarchy, or rename one. |
| N5 | **Names that state a character or a real place** | "Sabaku" is Japanese for desert; "Alexandria-9" is a real city and library. | Rename both. |
| N6 | **No per-region naming rule** | Japanese, Italian, Latin, English and invented forms with no rule linking a name to a place. | Write `naming-conventions.md`: one page per region, with examples, and say which forms are invented. |
| N7 | **Incomplete identity fields and loose terms** | Oshiro has no given name; "Pip" no legal name; "Jester" — birth name or stage name? No register separates nicknames, titles, epithets. "Pneuma" and "aura" used interchangeably; "Old Era" never defined. | Fix with the terminology file and the Phase 4 dossiers. |

---

## 6. Recommended corrections

Two tiers. **Tier A** is editorial — no canon changes, only clarity. **Tier B** is the decision list. Both are written up with exact wording in [phase-2-canon-repair-proposals.md](phase-2-canon-repair-proposals.md).

**Tier A (editorial):** A1 terminology glossary; A2 define "Ice Wall" and "the true gate"; A3 standardise Pier 9 / aura / royal guard wording; A4 drop "Continental" pending D4; A5 enter the Glass Dojo High General into open questions; A6 add the unnamed ship, the "B:" and the Echo conflict to `canon-reference.md` open questions; A7 link any new files into `SUMMARY.md` when approved.

**Tier B (decisions):**

- **D1** Adopt the six canon-status labels and tag every existing fact.
- **D2** Open a master chronology (`chronology.md`) with a present-year convention and dated rows.
- **D3** Coalition–Court hierarchy: adopt, amend or reject CP-01–CP-06.
- **D4** Map the seven Warlords into the mixed structure and onto the atlas.
- **D5** Originality scope — recommended: keep the world, rebuild the layer.
- **D6** One Echo rule sheet (the brief's 18 questions).
- **D7** The prison hull: same hull or not.
- **D8** "The Unbound" and the "B:".
- **D9** Name the crew's ship and give it basic specs.
- **D10** The introduction order in novels vs animation.
- **D11** Rename the collisions.
- **D12** The Deep-Trench Republic's constitution.
- **D13** Terms and the true gate.
- **D14** Mysteries: ratify the twelve supporting threads; add the five missing brief mysteries; add a clue index.

---

## 7. Roadmap, phases 2–10

| Phase | What gets built | Done when | Blocked by |
|---|---|---|---|
| 1 — Audit | This document. | Done. | — |
| 2 — Canon repair | Tier A; D1–D14; small commits. | C1–C13 closed or openly listed; every fixed fact has a status. | Decisions |
| 3 — World bible | Seven sector bibles to §3.1's ten points; pre-flood world; the Flood's causal chain (author-only); the Shelf; the Outer Rim; power compendium with a 16-field sheet per ability; ships, tech, creatures. | Every sector has ten fields; every ability a sheet; the rebuilt power layer written. | D5 |
| 4 — Character encyclopedia | Nine-block dossier for 25 individuals + 3 groups, in order: Kael → Aurelius → the ten crew → the four Generals → the seven Warlords → the Court and Marauders → the four old-era legends; a voice sample each. | Every dossier has all nine blocks and a voice line. | D5, Phase 3 |
| 5 — Master storyline | Five arc bibles; the ten-mystery ladder across the timeline; the clue index. | Every mystery names the books/episodes where clues land. | Phases 3–4 |
| 6 — Fifteen-book blueprint | All fourteen fields per book; Books 2–15 to Book 1's level. | Fifteen complete book entries. | Phase 5 |
| 7 — Animated roadmap | Season boundaries; episode sheets for 1–20 via the existing template; then in blocks of 25. | Episodes 1–20 fully sheeted; seasons named. | Phase 5 |
| 8 — RPG universe | Canon-boundary note; seven sectors as playable regions; factions; Pneuma in play; move monetisation/admin material to its own document. | Volume IV is about the game's world, not its store. | Phase 3 |
| 9 — Production and franchise | Visual identity; the map to scale with travel times; ship designs; art direction; opening concept. | One shareable style sheet, one consistent map. | Phase 3 |
| 10 — Canon maintenance | Statuses, registries, change log. | No fact ships without a status. | Starts with Phase 2 |

Recommended order: decisions → repairs → the originality pass → world bible → characters → storyline → books → animation → RPG → production.
