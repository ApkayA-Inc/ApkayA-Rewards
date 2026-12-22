# B:UNBOUND — Phase 2 Canon Repair Proposals

**Status:** PROPOSED — **not canon**. Nothing in this document has been applied to the canon files.  
**Date:** 22 December 2026  
**Companion to:** [phase-1-canon-audit.md](phase-1-canon-audit.md) (findings C1–C13, G1–G14, O1–O10, N1–N7).

Each decision below is one yes/no (or an amendment) from Albert. Once a decision is approved, it is recorded in the canon change log with its date and status label, and applied in a focused commit.

---

## 1. Decision register (D1–D14)

| ID | Decision | Recommendation | Files affected | Status |
|---|---|---|---|---|
| D1 | Adopt the six canon-status labels and tag every existing fact | Yes — see §3 for the vocabulary | `canon-reference.md` + a status line in each of the 14 docs | PENDING |
| D2 | Open a master chronology (`chronology.md`) | Yes; use the Flood-relative F-scale as the working convention (Appendix B) | new `chronology.md`; links from `canon-reference.md` | PENDING |
| D3 | Coalition–Court hierarchy: adopt CP-01–CP-06 | Adopt after confirming the three founding regions named in CP-01 | see Appendix A (per CP) | PENDING |
| D4 | Map the seven Warlords into the mixed structure | Yes, with the mapping in §2 | `world-atlas.md`, `volume-2-characters.md`, `volume-3-story-architecture.md` | PENDING |
| D5 | Originality scope | **Keep the world, rebuild the layer** (power system, institutions, crew backstories/designs, O6/N5 names) before Phase 3 | all volumes (Phase 3 work) | PENDING |
| D6 | One Echo rule sheet | Yes — one-page answer to the brief §12's 18 questions; the mystery-ledger model (repair protocol; cost transferred to a connected life or memory) is canon; "the next requester pays" becomes an in-world belief | new `echo.md` (or a section of the power compendium); `mysteries-and-revelations.md`; `volume-2-characters.md` | PENDING |
| D7 | The prison hull: one escape or two? | Same hull; one paragraph in the chronology | `chronology.md`, `novel-series-blueprint.md`, `volume-2-characters.md` | PENDING |
| D8 | "The Unbound" and the "B:" | Both AUTHOR-ONLY SECRET, entered in the mystery ledger so clues can be planted from episode 1 | `mysteries-and-revelations.md`, `canon-reference.md` | PENDING |
| D9 | Name the crew's ship; basic specs | Needed before Book 1/Episode 1; name, size, speed, crew, one limitation | `world-atlas.md` or new `ships.md`; `novel-series-blueprint.md` | PENDING |
| D10 | Introduction order, novels vs animation | Keep the animation roll-call; rewrite Book 1 to cover episodes 1–45 or declare it a full-season volume | `novel-series-blueprint.md` Book 1, or `episode-roadmap.md` Arc I | PENDING |
| D11 | Rename the collisions (N1–N5) | Yes, per the audit §5 | `volume-2-characters.md`, `volume-3-story-architecture.md`, `episode-roadmap.md`, `world-atlas.md` | PENDING |
| D12 | Deep-Trench Republic's constitution ("royal guard") | Three lines in the Sector V atlas; rename Oshiro's unit if needed | `world-atlas.md` Sector V; `volume-2-characters.md` #10 | PENDING |
| D13 | Terms: Ice Wall, true gate, glossary | Yes — a `terminology.md` checklist of every in-world term | new `terminology.md`; `volume-2-characters.md` #4, #11 | PENDING |
| D14 | Mystery ledger: ratify + complete | Ratify the 12 supporting threads as CANON-PENDING; add the 5 missing brief mysteries; add a clue index by episode/book | `mysteries-and-revelations.md`, `episode-roadmap.md` | PENDING |

---

## 2. D4 — the Warlord map (proposal)

The brief §5 asks for a mixed structure, not seven interchangeable rulers. Only Seraphina (Vipera, Sector VI) and Vesperian (Sector IV) are placed anywhere today. A proposed placement, to be amended by Albert:

| Warlord | Sector | Role type | Notes |
|---|---|---|---|
| Empress Seraphina | VI — Crownward Isles | Territorial ruler (Vipera) | Defensive order; alliance with Kael conditional on earned respect |
| Lord Malakor — The Pale Blade | VI — Crownward Isles | Independent, no territory ("duel court") | Neutral; his court is where combat terms are public |
| Baron Vesperian | IV — Brass Meridian | Commercial network, no territory | Syndicate; makes people dependent rather than ruling land |
| Sir Sabaku | I — Emberwake Reach (dry volcanic ash domain) | Territorial | Secret pre-flood objective (the superweapon hunt) |
| Captain Valen — The Surgeon | cross-sector | Itinerant, no territory (mobile hospital dome) | Allied/compromising; lifespan-cost surgery |
| Titan-0 | I — Emberwake Reach (labour settlement) | Territorial, anti-Coalition | Community organiser turned cyborg |
| Captain Zephyr — The Crimson Clown | no fixed territory | Independent, moving armada | Accidental folk hero |

This also resolves C4 ("Continental" Warlords / the arid continent) and pairs with CP-03 (treaty-based relations: Aegis does not govern the Warlords).

---

## 3. D1 — canon status vocabulary

Adopt the six labels from the brief §21 and give every fixed fact one of them:

- **CANON-LOCKED** — official and not to be changed without an explicit revision decision.
- **CANON-PENDING** — proposed, not yet approved.
- **AUTHOR-ONLY SECRET** — true, not yet revealed to the audience.
- **IN-WORLD BELIEF** — believed by characters or civilisations, not necessarily true.
- **SUPERSEDED** — replaced by an approved revision.
- **NON-CANON** — experimental or alternate material.

First application: the 14 "Fixed facts" of `canon-reference.md` get a per-item label, and the 9 "Open questions" get a status of CANON-PENDING or AUTHOR-ONLY SECRET.

---

## 4. Tier A — editorial fixes (no canon change)

- **A1.** Add a glossary (`terminology.md`): Shelf Barrier / Ice Wall, the true gate, the Unbound, Old Era, Pneuma / aura, sector, Warlord, Damp-Stone, Null-Current.
- **A2.** Define the two loose uses in place: "Ice Wall" as the in-world, non-Coalition name for the Shelf (or replace it); one line saying which gate the "true gate" is.
- **A3.** Standardise "Pier 9" (currently both "Pier 9" and "Pier Nine"); "aura" → "Pneuma" where a school is meant; the Deep-Trench "royal guard" wording.
- **A4.** Drop "Continental" from the Warlord heading pending D4.
- **A5.** Enter "the High General behind the Glass Dojo trial" into the open questions (C13).
- **A6.** Add to `canon-reference.md` open questions: the crew's ship is unnamed; the "B:" has no meaning; Echo's cost rule has two versions.
- **A7.** Link any new files into `SUMMARY.md` and the GitBook config when approved; keep all 14 existing files at their current URLs.

---

## 5. How an approved decision gets applied

1. The decision gets a dated line in the `canon-reference.md` change log with its status (`CANON-LOCKED` or `CANON-PENDING`).
2. The affected file(s) change in a focused commit — one decision per commit, message `docs(b-unbound): …`.
3. Every new fact carries its status label.
4. Verify the result: re-read the diff, confirm internal links, and check GitBook rendering of `SUMMARY.md` navigation.
5. Report the commits and changed files.

No existing canon text is deleted, overwritten or silently revised: a changed sentence is quoted before and after in the commit body.

---

## Appendix A — CP-01–CP-06: Aegis Coalition, Sovereign Court and their relationship

*Proposed by GPT, 21 December 2026 (team thread). Reproduced verbatim from the proposal, which is — like this whole document — PROPOSED and not approved canon.*

### Aegis Coalition

Aegis began as a mutual-rescue pact. After the Flood, ports could fit out rescue ships but no port could keep an entire grain route open. Founders pooled escorts, beacon upkeep and emergency grain. In return, they accepted common charts, passage dues and a maritime bench for salvage and cargo disputes. The pact governs chartered lanes, listed harbors and member vessels, not all land. A nonmember can request rescue without becoming liable for Coalition taxes.

Proposed founders: Emberwake charter ports, Verdigris port magistracies and Brass Meridian ship-city councils. Some Crownward harbors join individually; the Deep-Trench Republic stays a treaty partner. Elsewhere, leased stations and access agreements explain Coalition presence. Signatories vote on budgets and nominate civilian commissioners. The bench reviews seizures; port officers and governors enforce rulings. Passage dues fund escorts and beacons; customs shares and license fees support fleets, frontier stations and approved schools. Ports contribute hulls and recruits; marshals run regional commands. Customs, beacon crews and convoy clerks report to a Coalition intelligence service, but independent pilots see movements its official charts miss.

The **Four High Generals** are the four-seat command above the marshals. Ignis (magma), Lux (light and records) and Vesper (gravity, blinded, ten seconds of foresight) remain intact; Glacius is the cryo defector. Leave his post unfilled after the on-page defection unless later canon requires otherwise. Thorne stays a Marshal because his fleet commission does not carry the separate oath that puts a High General under direct Court command.

People see Aegis as a rescue service in one port and a blockade in another. Privately, its civilian leadership stockpiles supplies and trains alternate pilots so rival ports cannot hold entire routes hostage. Ignis's bloc wants faster emergency command; Lux's records faction fears panic from uncontrolled disclosure; customs patrons sell exemptions and divert relief. Reformers want seizure appeals, independent copies of manifests and a distinction between warnings and censorship. The official line remains an unavoidable natural Flood and a Shelf marking the literal edge of the known world: crossing is taught as impossible, and approaches are restricted. Real navigation hazards make the lie credible.

### Sovereign Court

The Court is a **concealed ruling authority**, not a rival state or the original Shelf government. It grew out of post-Flood custodians preserving succession records and relic systems at the central spire. Its original legitimacy came from settling disputes when witnesses, records and governments disappeared. Its current authority survives in sealed agreements, not popular consent. The spire houses a succession register, a relic conservatory and couriers separate from Coalition intelligence. Some seats want to keep dangerous infrastructure functioning; others use recognition and supply monopolies to secure obedience. Dante's loss still stems from the Court's medicine monopoly, enforced through licensed suppliers.

**Author-only proposal:** A pre-Flood archive stores identity patterns. To continue a seat, a relic network imprints its incumbent's stored pattern onto a coerced successor, using stolen personal records to anchor the transfer. The successor permanently loses autobiographical memories. Parts of the incumbent's memory also fail to carry across, so earlier versions of the same ruler can disagree in surviving records. Relic-induced beast transformation is separate: repeated use makes it harder to return fully to human form, and cannot undo transfer damage. Only participating seats and inner conservators know the cost. Thorne knows who gives orders, not how seats persist; Lux suspects from recurring signatures. Glacius knows about Coalition experiments, not the full process. The covered **Empty Seat** stays open: no decision on its occupant, function or link to the original gate operators.

### How they came to share power

Provisional Flood-relative dates, not dates from the official calendar: **F+0**, the surge; **c. F+30**, spire custodians start authenticating inheritances; **c. F+90**, ports charter Aegis independently; **c. F+160**, a succession dispute strands relief ships. In response, a sealed rider lets the Court authenticate disputed commissions and issue direct orders to sworn High Generals in specified quarantine and succession emergencies. It gains no general legislative or taxing power. **c. F+800**, at story opening, the civil charter is public; the rider is not.

Ordinarily Aegis nominates commanders, writes maritime rules and collects dues. The Court confirms High Generals' sealed commissions and draws spire upkeep from a fixed quarantine appropriation, not a separate tax. Independent faiths keep their rites; some harbor shrines witness succession copies, giving families evidence the Court cannot readily erase. Warlords negotiate separately over passage, rescue and port access: Vipera can refuse a passage compact, while Vesperian sells information across jurisdictions. They are neither officers nor seven equivalent rulers. The civil council cannot inspect spire archives; the Court cannot see every cargo transfer or force a harbor to provision a fleet. Neither side can govern the Basin alone.

### Decisions for approval

1. **CP-01 — Adopt charter jurisdiction and the provisional founding sequence.** Files: `volume-1-world.md`, `world-atlas.md`, `canon-reference.md`. Risk: turning sectors into states or spoiling calendar discrepancies. Seed: rival dated copies of a rescue charter.
2. **CP-02 — Adopt the sealed rider and four-seat command.** Files: `volume-1-world.md`, `volume-2-characters.md`, `volume-3-story-architecture.md`. Risk: moving Glacius's defection earlier or making Thorne insubordinate merely for refusing. Seed: a promotion form with a separate oath and seal.
3. **CP-03 — Keep trench and Warlord relations treaty-based.** Files: `world-atlas.md`, `volume-3-story-architecture.md`, `novel-series-blueprint.md`. Risk: implying Aegis already governs Vipera or the Republic. Seed: competing Treaty Steps copies before the blockade.
4. **CP-04 — Separate relief revenue, Court funding and medicine leverage.** Files: `volume-1-world.md`, `world-atlas.md`, `volume-2-characters.md`. Risk: shifting responsibility for Dante's loss to a lone customs official. Seed: a rejected shipment with a valid dues receipt and a separate supplier restriction.
5. **CP-05 — Record transfer mechanics only in the restricted author ledger.** Files: `canon-reference.md`, `mysteries-and-revelations.md`, `episode-roadmap.md` (status and reveal beats only). Risk: spoiling the cost or conflating transfer with Echo or Ignis's vow. Seed: mismatched portraits, recurrent handwriting and conflicting memories; reserve the full cost for the Court climax.
6. **CP-06 — Lock who knows what, not what the Empty Seat means.** Files: `mysteries-and-revelations.md`, `volume-2-characters.md`, `canon-lock-prompt.md`. Risk: an early confession solves two mysteries at once. Seed: Thorne recognizes a seal, Lux recognizes a hand, and neither can explain the covered seat.

---

## Appendix B — proposed chronology seed (from Appendix A)

Flood-relative working scale for `chronology.md` (D2) — all rows to be marked CANON-PENDING until approved:

| When | Event | Status |
|---|---|---|
| F+0 | The Flood — the surge. | CANON-LOCKED (fact of the surge); cause AUTHOR-ONLY SECRET |
| c. F+30 | Spire custodians begin authenticating inheritances. | CANON-PENDING |
| c. F+90 | Ports charter the Aegis Coalition independently. | CANON-PENDING |
| c. F+160 | Succession dispute strands relief ships; the sealed rider is agreed. | CANON-PENDING |
| c. F+800 | Story opening: the civil charter is public; the rider is not. | CANON-PENDING |
