# Interconnection Watch

Interconnection Watch is a dashboard for tracking interconnection procedures, large-load (load application) requirements, EMT (electromagnetic transient) modeling guidelines, study criteria and OASIS postings across North American grid operators, regulators, reliability bodies, non-RTO utilities and transmission owners. It records the date each requirement took effect. It is meant for interconnection and power-systems engineers who need to spot what changed, compare EMT requirements across operators, see upcoming compliance dates, and track what each of their projects has to do.

> **This tracker is a change-detection aid, not a legal record.** Always confirm against the linked source document before relying on it for filings or engineering work.

---

## Contents

- [At a glance](#at-a-glance)
- [Two ways to run it](#two-ways-to-run-it)
- [Sources tracked](#sources-tracked)
- [Header and summary counters](#header-and-summary-counters)
- [Feed](#feed)
- [Reviews](#reviews)
- [EMT comparison](#emt-comparison)
- [Large loads](#large-loads)
- [OASIS](#oasis)
- [Upcoming dates](#upcoming-dates)
- [Projects](#projects)
- [Weekly digest](#weekly-digest)
- [CSV exports](#csv-exports)
- [Backup and restore (static hosting only)](#backup-and-restore-static-hosting-only)
- [Navigation, layout and accessibility](#navigation-layout-and-accessibility)
- [Files in this folder](#files-in-this-folder)
- [Data model](#data-model)
- [Deploying](#deploying)
- [Known limitations](#known-limitations)

---

## At a glance

| View | What it is for |
|---|---|
| **Feed** | Every tracked document, with filters, search, sorting, revision history and per-document reviews |
| **EMT comparison** | One row per operator comparing EMT tool, model due date, tests, PSS/E benchmarking, IEEE 2800 adoption and ride-through |
| **Large loads** | One row per operator (plus key utilities) comparing how to apply to connect a large load: threshold, study process, timeline, technical and model requirements, commercial terms, status |
| **OASIS** | What an OASIS node (OATI webSmartOASIS or an RTO's own OASIS) publishes, the rule behind each posting type, and which providers the weekly check watches |
| **Upcoming dates** | A month-by-month timeline of effective dates and milestones |
| **Projects** | Your interconnection projects, each with an auto-built requirements checklist and the dates that affect it |
| **Weekly digest** | The summary written by each weekly check: what changed, what's coming up, link problems |

---

## Two ways to run it

The same four files run in two modes. The page picks the mode automatically when it loads.

### 1. Live dashboard on claude.ai

Live link: <https://claude.ai/artifact/ATpyMFcT1je9XRz4A6p6w9>

When the page runs as a claude.ai artifact, it uses three platform capabilities:

| Capability | Used for |
|---|---|
| `db` | Shared data store. Holds documents, the EMT comparison, milestones, digests, check status, reviews and projects. Changes appear for everyone in real time. |
| `user` | Who is viewing. Used for "Assign to me", searching colleagues by name, showing names on owners and "last saved by", and detecting view-only access. |
| `downloads` | Saving CSV exports through the viewer's download prompt. |

- **Shared:** reviews and projects are visible to everyone who can open the page.
- **Read-only data:** document data (documents, EMT comparison, milestones, digests, check status) can only be written by the dashboard owner or editors. The weekly check writes it.
- **Who can edit:** anyone with at least contributor access can write reviews and projects. Viewers see everything but every input is disabled, with a note explaining why.
- **Fallback:** if the document feed can't be loaded from the data store, the page falls back to the bundled snapshot in read-only mode. It stops applying live updates, and reviews, projects and checklist ticks can't be changed until the page is reloaded.

### 2. Static hosting (Netlify, any web server, or opened locally)

Outside claude.ai there is no shared data store, so:

- **Documents:** documents, the EMT comparison, upcoming dates and the digest come from the snapshot bundled in `data.js`.
- **Weekly GitHub check:** if the site also serves `data/updates.json` (written every Monday by the GitHub Actions job, see [GitHub Pages with the weekly check](#github-pages-with-the-weekly-check)), the page loads it and adds any document the snapshot doesn't already have. A document already in the snapshot (same URL or title) keeps the snapshot's fuller record. The header's **Last checked** date comes from that file, and the banner shows the date of the last run and any operator groups it couldn't finish. If the file is missing, or the page is opened straight from disk, the page uses the snapshot alone.
- **Reviews and projects:** saved in **this browser only**, in `localStorage` under the key `iw-local-v1`. They survive reloads and stay in step across tabs of the same site. Other people and other devices can't see them.
- **Notice:** a one-line notice says reviews and projects stay in this browser and links to **Back up**. It can be dismissed (remembered as `iw-banner-local-v1`), except when the browser blocks storage. The footer explains where this copy's documents come from and links to the live dashboard.
- **Backup and restore:** buttons on the Projects tab let you move or keep your data (see [Backup and restore](#backup-and-restore-static-hosting-only)).
- **No sign-in, so no owners:** owner assignment, colleague search and the **Assigned to me** status filter are hidden.
- **Storage blocked:** if the browser blocks site storage (some private modes), everything still works but only until the page is closed. The banner says so.

---

## Sources tracked

59 sources in five groups. Each has a region: **US**, **Canada**, or **Continent** (shown as "N. America" on cards).

| Group | Sources |
|---|---|
| US grid operators | PJM Interconnection, MISO, Southwest Power Pool (SPP), ERCOT, California ISO (CAISO), New York ISO (NYISO), ISO New England (ISO-NE) |
| Canadian operators | IESO (Ontario), AESO (Alberta), Hydro-Québec (HQ), BC Hydro (BCH), SaskPower, Manitoba Hydro, NB Power, Nova Scotia Power |
| Non-RTO utilities | Southern Company, TVA, APS, Bonneville Power (BPA), NV Energy, PacifiCorp, Idaho Power, Puget Sound Energy, Portland General Electric, SRP, Tucson Electric Power, El Paso Electric, WAPA, LG&E and KU, Santee Cooper |
| Regulators & reliability bodies | NERC, WECC (both "Continent"), FERC (US) |
| Transmission owners | PG&E, SCE, SDG&E (CAISO); Dominion, Exelon, FirstEnergy, PPL (PJM); AEP (PJM, SPP, ERCOT); Duke Energy (MISO, PJM; Carolinas are non-RTO); Entergy, Ameren, Cleco, MidAmerican, American Transmission Co. (MISO); ITC Holdings, Xcel Energy (MISO, SPP); Evergy (SPP); Oncor, LCRA TSC, CenterPoint (ERCOT); National Grid (NYISO, ISO-NE); Con Edison (NYISO); Eversource (ISO-NE); Hydro One (IESO); AltaLink, ATCO Electric (AESO) |

Documents are sorted into these categories: **EMT Guideline**, **Interconnection Procedure**, **Load Interconnection**, **Study Guideline**, **Reliability Standard**, **Tariff Filing**, **Regulatory Filing**, **OASIS Posting** and **Other**.

Two **topics** cut across categories and can be used as filters in the Feed:
- **Large-load / load application**: the Load Interconnection category plus any document whose title mentions large loads, computational loads (LCL), data centres, HILL, LARS, Batch Zero or load interconnection. Matching cards outside the category get a **Large load** tag.
- **OASIS postings**: the OASIS Posting category plus documents about OASIS, business practices, Standards of Conduct, ATC/ATCID or line ratings.

## Header and summary counters

**Header chips**
- **Last checked**: the date of the most recent weekly check. Shown as "not yet run", with a warning style, until the first check has run. The dot turns orange when the last run is more than 9 days old, and amber when the last GitHub check was incomplete; hover over the chip for the reason.
- **Next check**: the date of the next scheduled check, or "Mondays, IST" if none is recorded.

**Summary counters** (top of every view). Each counter is also a shortcut: **Documents logged** clears every feed filter, **Changed in 12 mo**, **EMT guidelines**, **Large-load documents** and **Marked action needed** filter the feed (click again to undo; the active one is highlighted), **Dates in next 90 days** opens Upcoming dates at 90 days, and **Sources tracked** jumps to **Find a source**.

| Counter | Meaning |
|---|---|
| Sources tracked | Number of sources in the configuration (59) |
| Documents logged | Total documents in the tracker |
| Changed in 12 mo | Documents published, revised or taking effect in the trailing 12 months (or later), worked out from their dates each time the page loads |
| EMT guidelines | Documents in the EMT Guideline category |
| Large-load documents | Documents in the large-load topic |
| Dates in next 90 days | Effective dates and milestones falling between today and 90 days from now |
| Marked action needed | Documents whose review status is "Action needed" |

**Tab badges** show the document count, the number of operators in the EMT comparison, the rows in the large-load comparison, the OASIS providers tracked, the number of upcoming (future) dates, the project count and the digest count.

---

## Feed

The Feed lists every document as a card. It has a filter rail on the left and a toolbar above the cards.

### Filters (left rail)

- **Region**: All, US, Canada or Continent. Changing the region also clears any operator selection.
- **Topic**: tick **Large-load / load application** or **OASIS postings** (with counts) to show only those documents.
- **Operator list**: grouped as above, with a document count per source and an **EMT** badge on sources that have an EMT guideline. Click an operator to show only its documents; click it again to clear the filter.
- **Category**: tick one or more categories to show only those. With none ticked, all categories show.

### Toolbar

- **Search**: press `/` anywhere to jump to the search box, and `Esc` to clear it. Matches titles, summaries, operator codes and names, categories, effective-date notes, procedure stages and your review notes. Several words are combined with AND, so every word must appear somewhere (e.g. `MOD-026 nerc`).
- **Sort**:
  - *Effective date* (default): newest effective date first. Falls back to the published date, then the date added.
  - *Published date*: newest publication first. Undated items go last.
  - *Recently added*: newest additions to the tracker first.
  - *Operator A–Z*: alphabetical by operator name, then newest effective date.
- **Review status filter**:
  - Any status
  - Not reviewed
  - New
  - Reviewed
  - Action needed
  - Assigned to me (claude.ai only)
  - Broken links: documents whose link was found broken or moved
- **Export CSV**: downloads exactly the documents currently shown (see [CSV exports](#csv-exports)).
- **Active filters**: every filter in use appears as a chip above the results. Click a chip to remove that filter, or **Clear all**. When nothing matches, the empty feed offers a **Clear filters** button.

A result line shows "Showing *N* of *M* documents", plus the selected operator and search text.

### Sections

Results are split into two sections:
- **Recent regulatory activity**: documents changed in the last 12 months, with a count badge.
- **Established baseline**: everything else. Shown as "Tracked guidance" when there is no recent section.

### Document cards

Each card shows:
- **Tags**:
  - operator code (hover for the full name)
  - region
  - category, colour-coded
  - **Recent**, when the document was published, revised or takes effect within the last 12 months (or later). It is worked out from the dates, so it drops off on its own; the stored `isRecentChange` flag is used only for a document with no dates
  - **Date unconfirmed**, when the effective date is low-confidence
  - the review status pill on the right
- **Title**: links to the source document (opens in a new tab). Documents with no public link show the title as plain text.
- **Summary** of what the document covers.
- **Procedure stages**: a numbered list of process steps, for documents that define a staged process.
- **Dates**:
  - **Effective**: when the requirement took effect, as the source states it (regulator acceptance, manual revision or adoption). Shows "not stated by source" or "not yet captured" when missing. Future dates get a countdown pill such as "in 3 months".
  - **Published**: the document's publication date ("undated" if unknown).
  - **Added**: the day the document entered this tracker.
  - **Verified**: when the link was last checked, plus its status: Link OK, Link broken, Link moved, Link not yet checked, or No public link.
  - **Effective note**: extra context on the effective date, when there is any.
- **Revision history**: a collapsible list of revisions, each with a revision label, date and note. Open/closed state is remembered while you work.
- **Card footer**:
  - **Review** / **Edit review** / **Hide review** button
  - **Owner** name, when assigned (claude.ai)
  - **Has notes** marker, when the review has notes (hover to read them)

---

## Reviews

Each document can carry a review so a team can track who has looked at what. Click **Review** on a card to open the review panel.

| Field | Details |
|---|---|
| **Status** | Not reviewed, New, Reviewed, or Action needed. Shown as a coloured pill on the card. "Action needed" feeds the header counter. |
| **Owner** *(claude.ai)* | **Assign to me**; or type in **Assign to a colleague…** to search people by name and pick one; **Clear** removes the owner. |
| **Notes** | Free text, up to 4,000 characters (e.g. "what changed for us, who needs to know, follow-ups"). Notes are searchable from the Feed. |

- **Saving:** **Save review** stores the review; **Close** hides the panel.
- **Last saved:** the panel shows "Last saved *date* by *name*". Your own name shows as "you".
- **Drafts are kept:** edits stay as a draft until you save, even if the feed refreshes.
- **Typing is protected:** if someone else's change arrives while you're typing, the feed waits until you leave the field before refreshing, so your cursor and text are not disturbed.
- **Where reviews are stored:**
  - On claude.ai they are shared with everyone.
  - On a static host they stay in your browser.
  - In snapshot-only fallback mode the Review button is disabled.

---

## EMT comparison

A table with one row per grid operator (12 rows: the 11 operators plus NERC) plus six non-RTO utilities (Southern Company, TVA, APS, BPA, NV Energy, Idaho Power), in the standard order. Rows marked low confidence say "Not specified in tracked sources" where no public EMT requirement was found. The **NERC** row is shaded: it is the continent-wide baseline. The operator column stays fixed while you scroll sideways on narrow screens.

### At a glance

| Column | Content |
|---|---|
| IEEE 2800 | Colour-coded status: **Adopted**, **Partial / pending** (partial, pending, proposed, Phase I, in progress), **Not adopted**, **Not specified**, or **See detail** when the text doesn't fit a category |
| PSS/E benchmark | **Yes**, **Partial**, **No**, **Not specified** or **See detail**: whether the EMT model must be benchmarked against the PSS/E (positive-sequence) model |
| EMT tool | Required tool/version (first clause, shortened) |
| Model due | When the EMT model must be submitted (first clause) |
| Governing document | Link to the primary source. Rows marked low-confidence carry the note "Low confidence: needs manual review". |
| Effective | Effective date of the governing document |

### Full detail

The full detail view shows the complete text of every field:
- EMT tool & version
- When the model is due
- Applies to
- Model tests
- PSS/E benchmark
- IEEE 2800
- Ride-through standard
- Governing document (with its effective date and confidence level)
- Notes

The legend below the table explains the NERC baseline, notes that "Not specified" means the source document is silent (not that the requirement is absent), and gives the date the comparison was last updated.

---

## Large loads

A table with one row per grid operator (12 rows including NERC) plus 15 utilities (Dominion, PG&E, Oncor, Duke, AEP, FirstEnergy, Southern Company, LCRA, Xcel, Entergy, Exelon, National Grid, Con Edison, ATC, ITC). It answers "how do I apply to connect a large load here?" for data centres, computational loads and other large industrial loads. The NERC row is shaded as the continent-wide baseline; transmission-owner rows are tinted and labelled with their RTO.

| Column | Content |
|---|---|
| Threshold | Who the rules apply to (e.g. PJM ≥50 MW; ERCOT ≥75 MW; SPP HILL >10 MW at ≤69 kV or ≥50 MW at ≥69 kV; NERC Computational Load Site ≥50 MW at ≥100 kV) |
| Application and study process | How to apply and what is studied (Fast Energization, LLPR/LARS, HILL, Batch Zero, FILI, Load SIS, competitive allocation, ministerial authorization) |
| Timeline | Study durations and key windows |
| Technical requirements | Ride-through, ramp limits, telemetry, PMUs, protection |
| Models | EMT/PSCAD and dynamic model requirements for loads |
| Commercial terms | Fees, security, cost recovery agreements, minimum bills, non-firm service terms |
| Status, governing document, effective | Filing/approval status, the source, and the requested or actual effective date |

**At a glance** shows the first clause of each field; **Full detail** shows everything plus notes. **Export CSV** saves `large-load-requirements-YYYY-MM-DD.csv`. The legend has a link that opens the Feed filtered to the large-load topic.

Most RTO large-load filings made in November 2026 in response to FERC's June 2026 show cause orders are **pending FERC**; their effective dates are the dates requested.

---

## OASIS

Two tables:

1. **What OASIS monitors**: the 18 posting types an OASIS node carries (OATT revisions, business practices, ATC/AFC/TTC, ATCID, transmission service requests and reservations, curtailments, outages, Order 881 line ratings, Order 890 study metrics, generator interconnection queue and reports, Order 845 study metrics, Order 2023 heatmap, planning, Standards of Conduct, ancillary services, NITS designations, conditional firm/redispatch, discounts and waivers), with the regulatory basis and what the weekly check watches for. The count in the last column filters the provider table.
2. **Transmission providers**: each operator and utility with its OASIS platform (OATI webSmartOASIS, an RTO's own OASIS, "posts on the RTO's OASIS" for member TOs, or no FERC OASIS for ERCOT and Canadian operators), the OASIS node code, the posting types monitored, notes and a link. OATI-hosted providers have a green edge. The table also lists OATI providers that have no documents in the Feed (for example Associated Electric, Georgia Transmission, MEAG, OVEC, FPL, JEA, Tri-State, Platte River, PNM, NorthWestern, Avista, Tacoma, SMUD, Versant Power, GridLiance, Minnesota Power, Champlain Hudson Power Express and the Newfoundland and Labrador System Operator); they sort by name after the tracked utilities in their group. Every node on OATI webSmartOASIS's provider list (its home page and its MISO, SPP, ISO-NE, FRCC, VACAR, MAPP, WACM and wesTTrans group pages, 180 nodes, checked 2026-12-07) is in the table, either as its own row or in the Node column of the utility that owns it (for example Xcel's NSP and SPS, Evergy's KCPL, WR and MPS, ITC's ITCM and METC). RTO members that keep their own OATI node are shown under Transmission owners with "service via" their RTO. Regional OATI sites (FRCC, VACAR, MAPP, wesTTrans) are listed last. Four nodes whose owner couldn't be found (MESA, NSSO, NCEC, WITP) are listed as "Unidentified". "Not confirmed" marks a platform or node that is inferred and needs a manual check.

The **Posting type** menu filters providers to those carrying a posting type. **Export CSV** saves `oasis-monitoring-YYYY-MM-DD.csv`. The legend links to the Feed filtered to the OASIS topic, which includes FERC Orders 676-K (NAESB WEQ v004, OASIS changes implemented 2026-08-27), 881, 890 and 2023.

---

## Upcoming dates

A timeline of dated requirements, grouped by month. It combines two kinds of item:

- **Milestones**: tracked events such as study kickoffs, compliance dates and deliverable deadlines.
- **Effective dates**: every document whose effective date is in the future, or in the last 30 days, shown as "Takes effect: *title*".

**Controls**
- **Range**: 90 days, 180 days (default), 1 year, or All.
- **Operator**: limit the timeline to one source.
- **Export CSV**: downloads the future items in the current range and operator filter.

**Each item shows:**
- the date and a relative label ("in 12 days", "tomorrow", "3 months ago"). Dates within 30 days are highlighted.
- dates the source gives only as a month or year (e.g. `2026-12`) get a matching label ("this month", "next month", "in 2 years") instead of a day count, aren't highlighted, and stay in the timeline until the whole month or year has passed.
- the operator and the item type (Effective date or Milestone)
- **Date unconfirmed** for low-confidence dates
- a linked title and the detail text

**Recently passed:** items from the last 30 days appear in a separate **Passed in the last 30 days** section at the end.

---

## Projects

Track your own interconnection projects and get a requirements checklist and date list for each. Available on claude.ai (shared) and on static hosts (this browser only). It is disabled only in snapshot-only fallback mode.

### Adding or editing a project

| Field | Notes |
|---|---|
| Project name | Required, up to 120 characters |
| Client | Optional |
| Transmission owner | Optional: any of the 26 transmission owners, or None / other |
| Queue / cycle | e.g. "Cycle 1", "DPP-2025" |
| Size (MW) | Number |
| Grid operator | One of the 15 US/Canadian operators or the 15 non-RTO utilities |
| Technology | Solar PV, Wind, Battery storage, Hybrid (solar + storage), Synchronous, Large load, HVDC / FACTS |
| Target COD | Commercial operation date |
| Notes | Up to 2,000 characters |

- **Editing:** **Edit** on a project card loads it into the form ("Edit project" / "Save changes"). **Cancel edit** discards the edit.
- **Checklist ticks are kept:** editing a project keeps its ticked items.
- **Removing:** **Remove** asks for confirmation first. On claude.ai the prompt reads "Remove this project for everyone?".
- **Order:** projects are listed alphabetically by name.

### Requirements checklist (built automatically)

Every technology except Synchronous and Large load counts as an inverter-based resource (IBR) below. Large-load projects get their own checklist. The checklist is built from the EMT comparison, the large-load comparison and the document library, using these rules:

0. **Large load projects** (from the Large loads comparison, operator row then transmission-owner row): confirm applicability (threshold), apply through the stated process, meet technical requirements, provide models, and plan for commercial terms, wherever the source specifies them; review each of the owner's Load Interconnection documents; and check NERC Computational Load Site registration and CLO-001/002/003-1.

1. **From the grid operator's EMT comparison row** (IBR generation technologies only):
   - Submit the EMT model (when it's due)
   - Build it in the required tool, if one is specified
   - Run the model quality tests, if any are specified
   - Benchmark the EMT model against the PSS/E model, if the operator requires it fully or partially
   - Confirm IEEE 2800 performance requirements apply, if the operator has adopted IEEE 2800 or adoption is partial or pending
   - Meet the operator's ride-through standard, if one is specified
2. **From the transmission owner** (if one is selected):
   - "Meet *owner* model requirements" for each of the owner's EMT guidelines (IBR generation only) (ticks are stored per document, so they stay with the right guideline when the owner's documents change)
   - "Review *owner* facility interconnection requirements", if the owner has an interconnection procedure on file
3. **NERC standards** (IBR technologies except Large load):
   - Plan model verification under **MOD-026-2**
   - Design to **PRC-029-1** ride-through
4. **WECC**: "Use WECC-approved dynamic models", if the operator or transmission owner is in the West (CAISO, AESO, BC Hydro, APS, BPA, NV Energy, PacifiCorp, Idaho Power, PSE, Portland General, SRP, TEP, El Paso Electric, WAPA, PG&E, SCE, SDG&E, AltaLink, ATCO).

Each item shows the source it came from. Tick items as you complete them: the card shows "*done*/*total*" and a progress bar. If a project gets no items, the card explains why:
- Synchronous projects: the EMT and ride-through requirements tracked here apply to inverter-based resources.
- Large load: the operator has no row in the Large loads comparison yet.
- Other technologies: the operator has no row in the EMT comparison yet.

### Basis of design

Each project card has a collapsible **Basis of design** list: the documents the project should be designed against, taken from the operator, the transmission owner and the relevant NERC standards (up to 16, newest first within each category). Large-load documents appear only on Large load projects, and EMT guidelines only on inverter-based generation. Each document links to its source and shows its effective (or published) date and a **low confidence** marker where the tracked details are uncertain. Tick a document once you have confirmed you are designing to its current revision; the count in the heading shows how many are confirmed.

### Scoping questions

A second collapsible list holds questions to raise at the scoping meeting, built automatically from gaps in the tracked sources:

- requirement fields marked "Not specified" in the operator's EMT or large-load row;
- a missing EMT or large-load row for the operator;
- a transmission owner with no model or facility interconnection document tracked;
- basis-of-design documents that are low confidence or carry no date.

Tick a question once it is answered.

### Export requirements (CSV)

**Export requirements (CSV)** on each project card downloads one file (`<project-name>-requirements-YYYY-MM-DD.csv`) with four sections: the requirements checklist (open or done), the basis-of-design documents (with confirmation status, date and link), the scoping questions (open or answered) and the dates in the next year.

### Dates and documents for each project

- **Dates in the next year**: up to six upcoming items for the project's operator, transmission owner, NERC and (for US operators) FERC, plus WECC for Western operators.
- **Open *N* *operator* in feed**: jumps to the Feed filtered to the project's operator, with search, category, region and review-status filters cleared, so the feed shows exactly *N* documents. Projects with a transmission owner get a second button for the owner's documents.

---

## Weekly digest

Each weekly check writes a digest (and, on the live dashboard, emails it to the dashboard owner). The schedule is shown at the top, e.g. "every Monday at 06:57 IST". Digests are listed newest first. Each shows:

- **Week of *date*** with counts of changes and upcoming items
- a short **summary**
- **What changed**: operator, linked title, type of change and date
- **Coming up**: dates in the weeks ahead
- **Link problems**: links found broken or moved

On the live dashboard the tab also has **Download data.js snapshot**, which saves a `data.js` built from everything the page has loaded (documents, comparisons, OASIS providers, milestones, digests). Use it to refresh the bundled snapshot for static hosting.

---

## CSV exports

All exports are UTF-8 with a byte-order mark, so Excel opens accented characters correctly. Lists such as procedure stages are joined with " > ". Text that starts with `=`, `+`, `-` or `@` is prefixed with `'` so spreadsheet apps show it as text instead of running it as a formula.

| Export | File name | Contents |
|---|---|---|
| Feed | `interconnection-watch-YYYY-MM-DD.csv` | The documents currently shown (all filters applied): operator, category, title, effective date and note, published, added, last verified, link status, recent flag, review status, owner, notes, stages, summary, URL |
| EMT comparison | `emt-requirements-YYYY-MM-DD.csv` | Every operator row: EMT tool, model due, applies to, tests, PSS/E benchmark, IEEE 2800, ride-through, governing document, effective date, confidence, notes, URL |
| Large loads | `large-load-requirements-YYYY-MM-DD.csv` | Every row: threshold, process, timeline, technical, models, commercial, status, governing document, effective date, confidence, notes, URL |
| OASIS | `oasis-monitoring-YYYY-MM-DD.csv` | Every provider: name, platform, node, posting types monitored, confidence, notes, URL |
| Project | `<project-name>-requirements-YYYY-MM-DD.csv` | Checklist, basis-of-design documents, scoping questions and dates for one project |
| Upcoming dates | `upcoming-dates-YYYY-MM-DD.csv` | Future items in the selected range and operator: date, days away, operator, type, what, detail, URL |

On claude.ai the file goes through the viewer's download prompt; elsewhere it downloads directly.

---

## Backup and restore (static hosting only)

Because projects and reviews on a static host live in one browser, the Projects tab offers two extra buttons:

- **Back up projects & reviews**: downloads `interconnection-watch-backup-YYYY-MM-DD.json` with all your projects (including checklist ticks) and reviews.
- **Restore from backup**: choose a backup file to load. It **merges** into what's already in the browser: items with the same ID are replaced and everything else is kept. A message confirms how many projects and reviews were restored.
  - Rejected: files that aren't backups from this site, invalid JSON, and files over 5 MB.
  - Skipped: projects without a name.

Use these to move your data to another browser or computer, share a project list with a colleague, or keep a copy before clearing browser data.

Backup format:

```json
{
 "app": "interconnection-watch",
 "version": 1,
 "exportedAt": "2026-11-09T16:00:00.000Z",
 "reviews":  { "<document id>": { "status": "action", "notes": "…", "ownerId": null, "updatedAt": "…" } },
 "projects": { "<project id>":  { "name": "…", "entity": "CAISO", "to": "PGE", "tech": "Solar PV", "checks": { "emt-model": true }, "…": "…" } }
}
```

---

## Navigation, layout and accessibility

- **Shareable views:** each view has its own address (`#feed`, `#emt`, `#loads`, `#oasis`, `#upcoming`, `#projects`, `#digest`), so you can bookmark or share a link straight to a view. Unknown addresses open the Feed.
- **Feed filters in the address:** the feed's filters, search and sort are kept in the address (e.g. `#feed?source=PJM&cat=EMT+Guideline`), so reloading keeps them and a copied link opens the same results.
- **Remembered tab:** the last view you used is reopened next time (stored in the browser as `iw-view`).
- **Sticky tabs:** the tab bar stays at the top while you scroll; switching tabs scrolls back to the top of the view, and the active tab is kept in view on narrow screens.
- **Filter rail:** on wide screens the rail stays visible and scrolls on its own. Operator groups are collapsible, and **Find a source** filters the operator list. On phones the rail collapses into a **Filters** panel whose summary shows how many filters are active; picking a source folds the panel and scrolls to the results. Widening the window brings the rail back.
- **Feed paging and density:** the feed shows 40 cards at a time with **Show more** and **Show all**; the **Compact** density setting hides summaries and stages for faster scanning.
- **Tables:** the EMT, Large loads and OASIS tables scroll inside their own box with a sticky header row and first column, and each has a filter box above it that narrows the rows.
- **Back to top:** a button appears after you scroll down.
- **Phone friendly:** works at phone width, with a shorter header so the first documents show on the first screen. The tab bar, summary counters and tables scroll sideways inside themselves, without making the page scroll.
- **Feedback:** short confirmation messages appear at the bottom of the screen (e.g. "Review saved", "Project added").
- **Accessibility:** form fields have labels (some visible only to screen readers), the current tab is marked for assistive technology, and status messages are announced politely.
- **Safety:** all text from data sources is escaped before display, and only `http`/`https` links are rendered as links.

---

## Files in this folder

| File | Purpose |
|---|---|
| `index.html` | Page structure: header, tabs, the five views, project form and footer |
| `styles.css` | All styling (dark theme, layout, responsive rules) |
| `app.js` | All behaviour: data loading, rendering, filters, reviews, projects, exports, browser storage |
| `data.js` | The bundled snapshot (`window.IW_SNAPSHOT`) used whenever the live data store isn't available |
| `interconnection-watch.zip` | The four files above, in an `interconnection-watch/` folder, for uploading (local copy only, not in the GitHub repo) |
| `README.md` | This file |
| `data/updates.json` | Documents found by the weekly check, `{ meta, updates }`. The page adds these to the snapshot |
| `scripts/check-updates.mjs` | The weekly research job (Node, Anthropic SDK, web search tool) |
| `.github/workflows/check-updates.yml` | Runs the job every Monday and commits `data/updates.json` |
| `package.json`, `package-lock.json` | The job's one dependency, `@anthropic-ai/sdk` |

The page has no build step and no dependencies. The only external resource is Google Fonts (Archivo, Public Sans, IBM Plex Mono).

---

## Data model

The snapshot in `data.js` and the claude.ai data store share the same collections.

### `updates`: documents

| Field | Meaning |
|---|---|
| `id` | Unique ID, e.g. `pjm-1` |
| `entity`, `region` | Source code (e.g. `PJM`) and region (`US`, `CA`, `NA`) |
| `category` | One of the categories listed above |
| `title`, `summary`, `url` | What the document is and where to find it |
| `date` | Published date (`YYYY`, `YYYY-MM`, `YYYY-MM-DD` or `unknown`) |
| `effectiveDate`, `effectiveNote` | When it took effect, and context |
| `detectedAt`, `lastVerified` | Date added to the tracker; date the link was last verified |
| `linkStatus` | `ok`, `broken`, `moved` or `unchecked` |
| `isRecentChange` | Activity in the trailing 12 months. Used only for documents with no publication, effective or revision date; otherwise the page works it out from those dates |
| `lowConfidence` | Effective date not confirmed |
| `steps` | Procedure stages (list of text) |
| `revisions` | List of `{rev, date, note}` |

### Other collections

- **`loadMatrix`**: one row per operator or utility. Fields: `entity`, `threshold`, `process`, `timeline`, `technical`, `modeling`, `commercial`, `status`, `primaryDoc`, `primaryUrl`, `effectiveDate`, `confidence`, `notes`.
- **`oasis`**: one row per transmission provider. Fields: `entity`, `platform`, `node`, `url`, `postings` (list of posting-type keys: `oatt`, `bp`, `atc`, `atcid`, `tsr`, `curtail`, `outage`, `aar`, `sis`, `giq`, `gimetrics`, `heatmap`, `planning`, `soc`, `ancillary`, `nits`, `redispatch`, `waiver`), `notes`, `confidence`, and for providers that aren't Feed sources, `name` (full name) and `group` (`util`, `to`, `ca`, or `regional` for regional sites, used for sorting). On the live dashboard, bundled rows whose `id` isn't in the live `oasis` collection are still shown. The posting-type catalogue itself is in `app.js` (`OASIS_CATALOG`).
- **`emtMatrix`**: one row per operator. Fields: `entity`, `tool`, `whenDue`, `applicability`, `tests`, `psseBenchmark`, `ieee2800`, `rideThrough`, `primaryDoc`, `primaryUrl`, `effectiveDate`, `confidence`, `notes`.
- **`milestones`**: fields `id`, `entity`, `date`, `label`, `detail`, `url`, `confidence` (`low` marks it unconfirmed).
- **`digests`**:
  - fields `id`, `date`, `summary`, plus three lists: `changes`, `upcoming` and `linkIssues`
  - each list item has `entity`, `title` or `label`, `url`, `change` and `date`
- **`meta/status`**: fields `lastRun`, `nextRun`, `schedule`, `sourcesChecked`, `totalUpdates`, `matrixUpdated`, `loadsUpdated`, `oasisUpdated`, `verifiedAt`, `notes`.
- **`reviews/<document id>`**: fields `status`, `ownerId`, `notes`, `updatedBy`, `updatedAt`.
- **`projects/<id>`**:
  - project fields: `name`, `client`, `entity`, `to`, `cycle`, `mw`, `tech`, `cod`, `notes`
  - `checks`: map of checklist item → ticked
  - `bod`: map of document id → revision confirmed
  - `answered`: map of scoping question → answered
  - bookkeeping: `createdBy`, `createdAt`, `updatedAt`

The bundled snapshot (generated 2026-10-30, with large-load, utility and OASIS additions on 2026-11-25 and a verification pass the same day) contains:
- 244 documents
- 19 EMT comparison rows
- 30 large-load comparison rows
- 188 OASIS provider rows (132 OATI providers and regional sites added 2026-12-07, covering all 180 nodes on OATI's provider list)
- 38 milestones
- 1 digest

The live dashboard also holds the documents and milestones the weekly check has added since 2026-10-30 (315 documents on 2026-11-25), so it has more than the snapshot. To refresh the snapshot, open the live dashboard's **Weekly digest** tab and click **Download data.js snapshot**, then replace `data.js` in this folder (and the zip) with the downloaded file.

---

## Deploying

### Static host (e.g. Netlify)

Upload the four files (or unzip `interconnection-watch.zip`) as the site root. No build command or publish settings are needed beyond pointing at that folder. Projects and reviews work per browser as described above.

To refresh the documents on a static host, replace `data.js` with a newer snapshot.

### GitHub Pages with the weekly check

The GitHub repo adds a weekly research job, so new documents reach the static site without anyone replacing `data.js`.

How it works:
1. Every Monday at 08:00 IST (02:30 UTC), `.github/workflows/check-updates.yml` runs `npm run check`.
2. `scripts/check-updates.mjs` splits its operators into three groups and asks the Claude API, with the web search tool, for new or revised documents in each group.
3. New findings are added to `data/updates.json` (duplicates are skipped by URL, then title), and entries older than about 12 months lose their "recent" flag.
4. The workflow commits `data/updates.json` if it changed. That push redeploys GitHub Pages, and the page picks the new documents up on its next load.

If a group's research fails, its error is printed in the run log and shown as a warning on the run's summary page. If every group fails, the run is marked failed (so GitHub emails the repo owner), `data/updates.json` is left unchanged, and the page's **Last checked** chip turns stale after 9 days. The usual cause is a missing or invalid `ANTHROPIC_API_KEY` secret.

One-time setup:
1. **API key:** Settings → Secrets and variables → Actions → New repository secret. Name it `ANTHROPIC_API_KEY`.
2. **Model (optional):** to use a model other than the script's default, add a repository **variable** (not a secret) named `CHECK_MODEL`.
3. **Pages:** Settings → Pages → Source "Deploy from a branch" → `main`, `/ (root)`.
4. **First run:** Actions → "Check interconnection updates" → Run workflow. If it fails, check the secret's name and the key first.

To change the schedule, edit the cron line in the workflow (cron times are UTC).

To preview locally, run `npm run serve` (or `python -m http.server`) in the repo and open the printed address. Opening `index.html` straight from disk works, but browsers block the `data/updates.json` request there, so only the snapshot is shown.

To run the job locally before pushing a prompt change: `npm install`, set `ANTHROPIC_API_KEY`, then `npm run check`. It edits `data/updates.json` in place, so review the diff before committing.

### claude.ai

The live dashboard is a claude.ai artifact that declares these capabilities:
- **`db`**, with these access rules:
  - everyone with access can read
  - contributors and up can write
  - `updates`, `emtMatrix`, `loadMatrix`, `oasis`, `milestones`, `digests` and `meta` are writable only by editors and the owner
- **`downloads`**
- **`user`**, with the `profile` scope

The weekly check that refreshes the claude.ai data runs separately on a schedule. Its code is not in this folder. The GitHub job above feeds only the static site.

---

## Known limitations

- **Static hosting:**
  - Projects and reviews aren't shared between people or devices, and clearing browser data erases them unless you have a backup.
  - Owner assignment and "Assigned to me" aren't available.
  - Documents change when `data.js` is replaced, or when the weekly GitHub check adds to `data/updates.json`.
  - The GitHub check covers only the 11 grid operators (PJM, MISO, SPP, ERCOT, CAISO, NYISO, ISO-NE, IESO, AESO, HQ, BCH), not the other 48 sources. It only adds documents: it doesn't update the EMT, large-load or OASIS comparisons, milestones, digests, effective dates or link status.
- **Link status:** about 60 documents were opened and checked on 2026-11-25 (titles, revisions, dates and summaries corrected; low-confidence flags cleared where confirmed). The rest are still "unchecked". The SaskPower 345 kV generation document link is broken and has been replaced by the current Generation Interconnection Requirements.
- **Distribution-only documents:** the MidAmerican (TRIMECS), LG&E-KU (IR-DG-001), Santee Cooper, ATCO and PacifiCorp Policy 138 entries are distribution-level requirements; their transmission-level equivalents were not found publicly. These are flagged in their summaries and become scoping questions on projects.
- **Missing links:** 10 documents in the snapshot have no public link (e.g. some ISO-NE and NYISO tariff attachments).
- **Owner checklist items:** the owner's "Review facility interconnection requirements" item is still added for every technology, including Synchronous projects; the owner's EMT items are now limited to IBR generation.
- **OASIS platforms:** on 2026-12-07 the table was checked against OATI webSmartOASIS's own provider list, read directly from www.oasis.oati.com, and every OATI link in it (149) returned HTTP 200; document links that had moved were pointed at the provider's node home page. Node names come from OATI's MISO page where it gives them; for other groups OATI shows only the code, so names were identified from the code (high confidence where the code is unambiguous, medium where the name is a likely match, such as ARPT and YAD). Postings for most OATI-only rows are the usual set for that kind of provider, not checked node by node, because the node pages are a JavaScript app whose document lists weren't read. Low confidence ("Not confirmed"): the unidentified MESA, NSSO, NCEC and WITP nodes and SIKE (probably Sikeston BMU). CLPT (Cheyenne Light) and GULF (merged into FPL) may be inactive. NYISO runs its own OASIS at oasis.nyiso.com, not on OATI. Non-OATI links in the table were not re-checked.
- **Utilities without public requirements found yet:** transmission-level FAC-001 requirements for Ameren, NV Energy, PacifiCorp, CenterPoint were not located (PacifiCorp's Policy 139 for 46 kV and above is referenced but not public); their entries hold the best available public pages.
- **Missed checks:** if the last run is more than 9 days old, the **Last checked** chip is marked stale, and **Next check** falls back to "Mondays, IST" rather than showing a date that has passed.
- **Not a substitute for the operator's documents:** the dashboard tells you which documents and requirements apply and what to ask. Design to the documents themselves (current revision confirmed with the operator), and use the operator's own model templates and checklists, such as PJM's PSCAD Model Requirements Checklist.
