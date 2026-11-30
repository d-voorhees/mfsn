# HTML-to-Sanity Playbook

Reusable directions for converting an HTML site into a Sanity-managed site with a modular page builder. Built from the Manatee Food Security Network (MFSN) conversion: the code, the Git history, and the Claude Code conversations. It records what was implemented *and* what the user corrected, rejected, and learned along the way.

**History coverage is PARTIAL.** See [section I](#i-evidence-and-audit-coverage) for exactly what was and was not reviewed. Do not treat this as a complete record of the project.

---

## 0. How to read this document

### Evidence tags

Every rule or lesson carries one of these tags. Do not upgrade a tag without new evidence.

| Tag | Meaning |
|---|---|
| **REQ** | Explicit user requirement, supported by the user's own messages in Claude Code history. |
| **IMPL** | Confirmed implementation, verified in the current code during this audit. |
| **HIST** | Historical implementation or fix, supported by commits, diffs, or earlier project files. May no longer exist. |
| **AGREED-GAP** | Discussed or agreed, but not in the current code. |
| **INFER** | Pattern suggested by evidence but never explicitly requested. |
| **REC** | New recommendation from this audit. Not an established rule and not something the user has accepted. |

### Reference format

- `GH:xxxxxxxx` is a Claude Code session in the **current repo's** transcript folder (first 8 characters of the session ID).
- `SRC:xxxxxxxx` is a session in the **original HTML project's** transcript folder (before and during the first conversion).
- Transcript folders live under `~/.claude/projects/`:
  - `GH:` → `-Users-macbebe-Library-CloudStorage-Dropbox-PARA-Projects-manatee-food-security-network-github/<session-id>.jsonl`
  - `SRC:` → `-Users-macbebe-Library-CloudStorage-Dropbox-PARA-Areas-of-Life-Medium---Message-Clients-2026-Manatee-Food-Security-Network-manatee-html-based-site/<session-id>.jsonl`
- Timestamps are as stored in the transcripts (UTC), so a late-evening local event can show the next calendar date.
- Commit hashes are from `main` of `d-voorhees/mfsn`. There are no pull requests or issues on that repo.
- Quoted fragments are verbatim from the transcripts. Everything else is paraphrase.
- Credentials appear in some transcripts (a token and an OAuth secret were pasted into chat). **They are deliberately not reproduced here.**

---

## A. Before starting

### A1. Inspect the existing project (read-only first)

1. `CLAUDE.md` / `AGENTS.md`, `README.md`, any `HANDOFF.md` or lessons file. Note that this repo has **no** CLAUDE.md; its rules live in the user's global `~/.claude/CLAUDE.md` and in memory files (see A3).
2. Studio: `sanity.config.ts`, `sanity.cli.ts`, `schemaTypes/index.ts` (registration), `documents/`, `objects/blocks/`, `objects/shared/`, and the desk structure.
3. Frontend: the page-builder dispatcher, one component per block, the query module, the type module, layouts, routes, and `public/` scripts.
4. Deployment: workflow files, the host's build settings, webhooks, and env var *names* (never values). See `DEPLOYMENT_STEPS.md` (gitignored, exists locally).
5. `git status`, `git log --stat`, branches, and open PRs/issues (`gh pr list --state all`, `gh issue list --state all`).
6. Existing content in the dataset (read-only queries), including `drafts.*` documents.

### A2. Inputs to collect from the user

- The source HTML files **and** the assets they reference (`img/`, `uploads/`, CSS, JS). Check sibling folders: in this project four team photos were missing from the HTML folder and sat in a different folder; the user had to push back before they were found (`SRC:63b2fa5f`, 2026-09-22 ~16:36).
- The Sanity project ID, organization, dataset, and which logged-in account owns them (`SRC:63b2fa5f`).
- Hosting target and how builds are triggered. Do not guess from adapters; this project's first adapter choice was wrong (see H-17).
- Any dynamic behavior in the source (PHP, calendar feeds, OAuth callbacks, forms). These are not page content.
- Whether the user wants a phase gate (audit, then approval, then build). This user required it (**REQ**, `SRC:63b2fa5f`).

### A3. Review history before asking questions

Check these in order and report what you actually found:

1. **Memory and global rules**: `~/.claude/CLAUDE.md` and the project's memory folder (`~/.claude/projects/<project>/memory/`). Here that contains five feedback notes: direct Sanity writes, never commit/push, Sanity deploy access, build with the CLI token, and the Studio deploy command.
2. **Git**: `git log`, `git show --stat`, and diffs of schema and component files. Deleted files remain in history (the migration scripts were deleted in `7fbd2c6` but are recoverable).
3. **GitHub**: `gh auth status`, then PRs, issues, and Actions runs.
4. **Claude Code transcripts**: list *every* project folder that could belong to the work (the original HTML folder, the repo, a renamed copy). Extract user messages first (they are small); read assistant replies only for sessions that matter. Transcripts are JSONL; user turns have `type: "user"`.
5. **Handoff or lessons files** left by earlier sessions (`HANDOFF.md`, `LESSONS-LEARNED.md`). They may live outside the repo.

Do not say history is inaccessible until you have listed the folders above. If it is incomplete, say exactly which sources were missing and ask for the specific transcript or export.

### A4. Questions that genuinely need the user

Ask only when the answer changes what you build and cannot be found in code or history:

- Which blocks, fields, or labels are meant when the user's wording is ambiguous (for example, "cta" matched no block name in `GH:444d5b6c`).
- Whether a requirement means *delete* or *simplify* (see H-8).
- Hosting and publish flow, if not discoverable.
- Which of two content versions is authoritative when source pages disagree (for example, stats that differ between two pages).

Do **not** ask about things the user has said are already done: dashboard secrets, deploy hooks, tokens. This user objected strongly every time an agent re-asked or lectured about them (`GH:53995c31` 2026-09-25, `GH:96816c20` 2026-09-29). Verify the *code* reads the documented variable names instead.

### A5. Verified convention versus assumption

- A convention is **verified** only if you can point to (a) a user message, (b) current code, or (c) a commit. Cite it.
- If you only saw it in one place, label it **INFER**.
- If your own earlier suggestion was never accepted, it is a **REC**, not a requirement. Several items in this project began as agent suggestions (for example the "CTA:" title prefix, see C3).
- When sources disagree, record both, prefer the later explicit user statement, and flag the conflict.

### A6. Reporting missing evidence or conflicts

State, in the plan: which sources were checked, which were unavailable, which requirements conflict, and which you are assuming. Never invent transcript contents. Never describe a repo-only review as a full history review.

---

## B. HTML section inventory

### B1. Procedure

1. List every HTML file, its purpose, its target route, and its page family.
2. For each page, list every visual region **in order**: header, nav, hero, intro, sections, cards, quotes, logos, stats, news, forms, footer.
3. For each region record: visible content, media, links, whether it repeats elsewhere, and any behavior (JS, iframe, form).
4. Group repeated shapes into patterns, then decide: reuse, variant, new block, or code.
5. Diff the *rendered* output against the source later (see G). Inventory mistakes surface late and cost a schema change, a component change, and a content re-push (`SRC:63b2fa5f`, "Phase 8", H-1).

### B2. Mapping-table template

Fill one row per source section. Add a row per *instance*, not per pattern, so section order is preserved.

| HTML section | block type | editable fields | layout variant | component |
|---|---|---|---|---|
| e.g. `index.html` hero | `heroCentered` | heading, description, image + alt, actions | feature hero when a description exists | `HeroCentered.astro` |
| *(your rows)* | | | | |

Also keep a page composition map (route → ordered block list) and a migration manifest (source region → block `_type` / `_key` → field mapping → manual-review notes). This project had a manifest during the original conversion; it was never saved as a file (Phase 9 checklist item left open in `SRC:fd5a35c4`).

### B3. Distinguishing the four outcomes

| Outcome | Test | Example from this project |
|---|---|---|
| **Reusable content structure** | Same fields appear in several sections or pages. | Heading + cards with marker/title/description became `featureGrid`, used for How We Work, Strategic Pillars, Partner With Us, Hylo features, Find Food Now cards (**HIST**, `LESSONS-LEARNED.md` outside repo). |
| **Deliberate layout variant** | About 90% of fields and markup are shared; one visual detail differs. Add a constrained option, not a new type. | `textImageSection.imageStyle`, `featureGrid.markerStyle` (**IMPL**). |
| **Genuinely new block type** | Different information architecture, required fields, semantics, or interaction. | `tagList` (jump-nav pills) and `pullQuote` (**IMPL**). |
| **Static presentation or behavior kept in code** | Not editorial content, or a live data source. | Live calendar widget, search overlay, mobile menu JS, skip link (**IMPL**). |

Extra rules from the original brief (**REQ**, `SRC:63b2fa5f` first message):

- Do not create new blocks for color, image side, spacing, or column count differences.
- Do not create `customClass`, `customStyle`, `backgroundColor`, `rawHtml`, or similar free-form fields.
- Do not create a document type without audit evidence of reuse. The user struck the proposed `partner` and `person` documents from the plan (verbatim: "we don't need a partner or person schema, strike that from the plan"). Partners and people are therefore inline arrays on `logoCloud` and `teamGrid`.
- Source pages that look similar but differ in section order are still generic `page` documents.

### B4. Watch for hidden decisions in the source

- Duplicated content between pages (for example the Fast Facts block on two pages). The user chose to keep these as independent copies (**HIST**, `SRC:63b2fa5f`, manifest). Record such decisions.
- Source inconsistencies (different footer emails, conflicting statistics, a link to a renamed page). Surface them in the plan; do not silently "fix" them. The original conversion fixed the footer email "by construction" via a single global footer and flagged the stat mismatch for the user rather than choosing a number (**HIST**).
- Broken source references (images or PDFs that do not exist). Report them before importing.

---

## C. Schema and Studio conventions

### C1. Requirements established in conversation (apply to every conversion)

| # | Requirement | Tag | Evidence |
|---|---|---|---|
| 1 | Pages are an **ordered `pageBuilder` array** of typed block objects. No per-page schemas, no numbered section fields. | REQ + IMPL | `SRC:63b2fa5f`; `studio/schemaTypes/documents/page.ts` |
| 2 | Editors can add, remove, and reorder blocks without code changes. | REQ + IMPL | same; Sanity array behavior, `PageBuilder.astro` renders in array order |
| 3 | Reuse an existing block when the content structure fits; extend with an optional field only when ~90% overlaps. | REQ (original brief) + HIST | `SRC:63b2fa5f`; `LESSONS-LEARNED.md` |
| 4 | Each block has a **clear editor-facing type name** (Hero, Feature Grid, Pull Quote…). | REQ + IMPL | `GH:444d5b6c` 2026-09-25; commit `7fbd2c6`; all 15 block files |
| 5 | The **collapsed block row must show the block type**, not just an inner headline. | REQ + IMPL | `GH:444d5b6c` ("every single block needs its clear label shown"); `7fbd2c6` |
| 6 | Content headline or first text line is secondary information (the subtitle). | REQ-derived + IMPL | `GH:444d5b6c`; each `preview.prepare` |
| 7 | Internal `name` is separate from the editor `title`. | IMPL | e.g. `name: 'heroCentered'`, `title: 'Hero'` |
| 8 | Structured fields for structured content; Portable Text only for prose inside a block. | REQ | `SRC:63b2fa5f` |
| 9 | Never one opaque HTML field for a page. | REQ | `SRC:63b2fa5f` ("Avoid raw source HTML") |
| 10 | Design is controlled by components and **constrained options**, never editor-entered CSS. | REQ + IMPL | `SRC:63b2fa5f`; `sectionSettings.ts` |
| 11 | Don't invent fields. Every field must be one the user wants. | REQ | `GH:444d5b6c` ("a bunch of these blocks have content fields in them we never discussed"); `GH:24f7a603` (assistant admitted adding "fields an editor *might* want") |
| 12 | Hide optional or situational fields behind a checkbox/radio so the default editor screen stays short. | REQ (repeated) + IMPL | see C4 |
| 13 | Every Studio option must actually change the site. A setting that no component reads is a bug. | REQ | `GH:499d4bf5` 2026-10-01 (padding options "have to actually affect the padding") |

### C2. Verified names in this project (project-specific; do not copy blindly)

Only names confirmed in the current code.

- **Documents** (`schemaTypes/index.ts`): `page`, `siteSettings` (singleton), `newsMention`, `uploadedFile`.
- **Shared objects**: `link`, `action`, `imageWithAlt`, `seo`, `sectionSettings`, `mapEmbed`, `navigationDestination`, `navigationLink`, `navigationItem`.
- **Blocks (15)**: `heroCentered`, `richTextSection`, `textImageSection`, `twoColumnImageSection`, `featureGrid`, `statGrid`, `calloutBand`, `pullQuote`, `resourceSpotlight`, `statementHighlight`, `tagList`, `newsGrid`, `logoCloud`, `teamGrid`, `newsletterSignup`.
- `page` fields in order: `title`, `slug`, `pageBuilder`, `seo` (**SEO is last, below page content**, REQ `GH:81e58f0d`).
- `sectionSettings` fields: `background` (default/tinted/light/gray/gold/white), `width` (narrow/standard), `alignment` (left/center), `removeTopPadding`, `removeBottomPadding`, `anchorId` (regex-limited). The object is collapsible and starts collapsed (REQ `GH:b9ec9dbf`).
- `action`: `link` + `style` titled **"Button visual style"** with two radio choices: "Regular (filled gold)" = `primary`, "Outline" = `outline` (REQ `GH:ba04a25e`, `GH:7af2a3ab`).
- `link`: `label`, `linkType` radio (internal/file/external), one destination field shown at a time, `openInNewTab` (default false).
- `seo`: `metaTitle`, `metaDescription`, `noIndex`. No share image (removed on request, `GH:81e58f0d`).
- Desk order: Pages, Uploads (PDFs & documents), News Mentions, Media Library (images) shortcut, Site Settings (REQ `GH:7af2a3ab` for the first four; the Media shortcut came from `GH:b1c53590`).

### C3. Preview convention (IMPL)

Every block's `preview.prepare` returns a **fixed type label as `title`** and the content as `subtitle`. Example (`heroCentered.ts`): `{title: 'Hero', subtitle: heading, media}`.

Details to copy:

- Fallback chain for blocks that often have no heading: `richTextSection` uses heading, then eyebrow, then the first line of body text, then the first column heading, so two blocks of the same type can be told apart.
- `calloutBand` and `newsletterSignup` use a "CTA:" prefix. **INFER**: the user said "if it's a cta it needs to say cta" but no block was named that. The agent chose these two (`GH:444d5b6c`) and the user did not confirm which blocks they meant.
- The block's schema `title` should equal the preview label so the "Add item" menu matches the collapsed row. **Verified mismatch:** `richTextSection` has schema title "Rich Text Section" but preview title "Rich Text". All other 14 match.
- Blocks with no heading show only the type name (no "Untitled" text).

### C4. Progressive-disclosure pattern (REQ, repeated; IMPL)

The user asked for this many times, in capital letters when it was missed. Pattern:

- A boolean or radio controls whether dependent fields appear: `hasDropdown` ("Add a dropdown?"), `showMarker` ("Show icon?"), "Add images?", `addBottomLine` ("Add a bottom line?"), `linkType` radio.
- **Never hide stored data.** Each `hidden` callback also returns visible when the field already holds a value, so existing content does not look deleted (`featureGrid.ts` `hideMarkerFields`, `hasDropdown` logic).
- Collapse rarely used sub-objects (`options: {collapsible: true, collapsed: true}`) as on `sectionSettings` and the feature grid `trailingLink`.
- Keep the stored field names stable so existing documents keep working.

Evidence: `GH:884b4eba` (nav radio + dropdown toggle), `GH:7af2a3ab` (link-type question on grid links), `GH:67204279` (Show icon?, Add images?), `GH:a2920942` (bottom line), `GH:b9ec9dbf` (collapsed settings).

### C5. Editorial options that must work end to end

- **Padding**: "Remove top padding" / "Remove bottom padding" checkboxes add `pt-0` / `pb-0` to the section (REQ `GH:06a04bed` 2026-09-25 ~12:55). **IMPL** in 8 of 15 blocks. **AGREED-GAP / open**: 7 blocks have no `settings` field (`calloutBand`, `heroCentered`, `logoCloud`, `newsGrid`, `newsletterSignup`, `pullQuote`, `teamGrid`). The agent asked whether to add them and no answer is in the transcripts.
- **Width and alignment** appear in `sectionSettings` but only `RichTextSection.astro` reads them (verified by grep). They are hidden only for `textImageSection`. Other blocks still show options that do nothing. Contradicts C1 #13.
- **Buttons**: only two styles, as above. Legacy `outlineGold` is still tolerated by `buttonClass()`.
- **Links**: `#` anchors, `mailto:`, `tel:`, and `https://` are accepted by `link.externalUrl`. This is a plain `string` with custom validation because Sanity's `url` type cannot accept `#` (REQ `GH:7af2a3ab`; fix verified in `link.ts`). Note `navigationDestination.externalUrl` still uses the stricter `url` type, so a nav item cannot be `#`.
- **Open in new tab**: checkbox under every link, default off. The one item the client asked to open in a new tab ("Get Network Updates") is set on the `newsletterSignup` block, which has its own `openInNewTab` (REQ `GH:507008bb`).
- **Menu items have no separate link label**: the menu item's own label is the only label (REQ `GH:24f7a603`; `navigationDestination` has no label field).
- **Label-only nav items** are valid without error (REQ `GH:444d5b6c`).

### C6. Reusable documents versus inline

- Documents exist for things with their own lifecycle: `newsMention` (curated reference list on `newsGrid`) and `uploadedFile` (PDF/doc library, linkable from any link or rich-text annotation).
- Everything else is inline in the block (partners, people, tags).
- Resource tags are **a plain string array on `resourceSpotlight` plus a hand-typed `tagList` block** (REQ `GH:542929b3`: "they are to be tags for this page only… not… their own content type"). The earlier `category` document and computed `ResourceTagNav` were removed (HIST `c4e6250`; user: "we don't need a resource category"). Tag labels are therefore typed in two places and can drift. See H-8.

### C7. Not implemented but agreed or suggested

| Item | Status | Evidence |
|---|---|---|
| Lock the homepage slug so editors cannot change it | **REC** (agent offered, user did not answer) | `GH:060b5570` |
| Add padding settings to the 7 blocks that lack them | **AGREED-GAP? unanswered** | `GH:06a04bed` |
| Compute the tag jump-nav from section tags | **REC** (agent offered) | `GH:542929b3` |
| Remove remaining in-use "extra" fields | **Unresolved**: user asked to remove "everything except" image alt text; agent removed 3 unused fields and asked which in-use fields to cut; the answer is not in the transcripts. | `GH:24f7a603` |
| Unset hidden `shareImage` values still stored in the dataset | Open, needs approval | `GH:81e58f0d` |

---

## D. Frontend integration

### D1. Portable principles

- **One dispatcher.** Routes never import or branch on individual block components. They render `<PageBuilder blocks={page.pageBuilder} />`. (**REQ** original brief; **IMPL** `[slug].astro`.)
- **Typed exhaustive dispatch.** A `switch` on `_type`, with a `never` assignment in `default`, makes an unregistered block a *compile error* (`PageBuilder.astro`). In development an unknown `_type` throws with its `_type` and `_key`; in production it renders nothing so one bad document does not break the page (**IMPL**).
- **One component per block, one type per block**, all Sanity types in one `types/sanity.ts`, and TypeScript property names equal to schema field names.
- **Queries**: one place (`lib/queries.ts`). Project only what components read. Resolve references inline for the blocks that have them. Resolve links in one shared projection so components never follow references. Comment every query (**REQ** original brief).
- **Images**: build URLs through one helper (`lib/sanity.ts` `urlFor`). **Request the original resolution and size with CSS** (REQ `GH:9828ad45`; see H-6). Always render an `alt` from the schema.
- **Links**: resolve through one helper (`lib/link.ts` `resolveHref`, `isExternal`) so href and target logic is never re-derived per component.
- **Optional fields**: render a wrapper only when the field has content. Do not output empty tags.
- **A page without a hero still needs an `<h1>`** (the legal pages). `PageBuilder.astro` promotes the first `richTextSection` heading when no hero exists (**IMPL**; accessibility fix from `GH:84135d2e`).

### D2. Project-specific choices (do not assume elsewhere)

| Choice | This project | Evidence |
|---|---|---|
| Framework | Astro, static output, no adapter | `astro.config.mjs` |
| Routing | `index.astro` for the homepage, `[slug].astro` for all other pages, flat slugs (e.g. `/steering-committee/`) | IMPL; "flat-slug" decision reported in `SRC:63b2fa5f` |
| Homepage slug | `homepage`, mapped to `/` in `resolveHref`; excluded from `getAllPageSlugsExceptHome` | IMPL (`90a659e`) |
| Build-time reads | Always with a token (`SANITY_API_TOKEN`), because anonymous queries returned nothing for custom types | IMPL `lib/sanity.ts`, `.env.example` |
| Search | Pagefind index built after `astro build`, plus a static `public/site-search.js` overlay | IMPL |
| Dynamic endpoints | Plain Cloudflare Pages Functions in `functions/api/` (calendar feed, OAuth callback), not Astro routes | IMPL; H-17 |
| Styles | One global `src/styles/site.css` carried over from the source, Bootstrap 5.3.2 from CDN | IMPL |
| Block-specific route exception | Homepage splices the calendar widget beside the newsletter block in `index.astro` | IMPL (documented in file comment) |

### D3. Known frontend gaps

- `site` is not set in `astro.config.mjs` (`defineConfig({})`), so `BaseLayout.astro` emits **no canonical URL and no `og:url`**. The SEO commit (`c4e6250`) said this would be a follow-up. **REC**: confirm the production origin and set `site`.
- Two `urlFor(image).height(120)` calls remain in `FeatureGrid.astro` for card logos. They post-date the "no fixed small sizes" rule (H-6). They request twice the CSS height cap rather than a thumbnail, but **confirm with the user** before treating them as compliant.
- Legacy fallbacks remain: `padTop`/`padBottom` in `types/sanity.ts` and `paddingClass()`, `outlineGold` in `buttonStyle.ts`, and an `action` fallback in `FeatureGrid.astro` and `queries.ts` for the removed "Button (old)" field.

---

## E. Initial content conversion

### E1. What to transfer (checklist)

- Section order exactly as in the source.
- Every headline and all prose (as Portable Text, not HTML strings).
- Every repeated item (cards, partners, people, news, resource entries).
- Images **with alt text**, and relevant metadata. Verify each file exists before running.
- Every link: internal, uploaded file, external, `mailto:`, `tel:`, anchors. Replace links to old `uploads/` paths with Studio uploads.
- Anchor IDs that other links or tag navigation point to.
- Content that existing interactions rely on (calendar feed id, map embed URL, search index text).
- Global content: nav, footer, default SEO, site name, logo.
- A meta title and description for **every public page** (REQ `GH:84135d2e`).

### E2. The project's import approach (HIST)

Seed scripts (`scripts/migrate.mjs`, `scripts/data/*.mjs`, `scripts/lib/*.mjs`) written in the original conversion (`SRC:63b2fa5f`, commit `d521130`), later deleted (`7fbd2c6`). Features worth copying:

- **Preflight canary.** `assertSiteRootIsCorrect()` checks a known file exists. An off-by-one `SITE_ROOT` once made *every* image upload silently fail (`SRC:63b2fa5f`, ~16:38).
- **Fail loudly on missing assets.** `reportMissing({failThreshold})` aborts when more than a few images are missing, since that means a wrong path, not typos.
- **Sequential uploads.** `Promise.all` over 79 logos exceeded Sanity's in-flight limit (`SRC:63b2fa5f` ~16:40).
- **Timeout and retry on uploads.** `@sanity/client` uploads have no default timeout; stalls hung the script silently. Fix: 30 s timeout, 3 attempts (`SRC:fd5a35c4` ~21:55; `uploadImage.mjs`).
- **Two-pass page creation.** Pages reference each other, and strong references fail when the target is missing. Create stub pages first, then fill content (`migrate.mjs`).
- **Stable `_id` and `_key` values** so re-runs are idempotent.
- **Clean up orphans.** A failed run left ~37 unreferenced assets; they were later confirmed gone.

### E3. Hard rule: do not silently overwrite (REQ for this task; supported by history)

The old script used `createOrReplace`, which **replaces whatever is in the dataset**. The agent itself warned that re-running it "would overwrite any edits made in Studio" (`GH:8aecca9e` 2026-09-24 15:30). Separately the user ruled out ad-hoc patch files (H-3). Therefore for any future import:

1. **Identify existing records.** Query the target dataset for every `_id` you intend to write, *including* `drafts.<id>`. Studio shows the draft over the published document.
2. **Dry run.** Print per-document: create / unchanged / would-change, with a field-level diff. Write nothing.
3. **Default to create-only** (`createIfNotExists`). Overwrite only documents on an explicit list the user approves.
4. **Back up** every document you will replace (save JSON outside the repo). `GH:884b4eba` did this before replacing `siteSettings`.
5. **Write inline.** Use a one-line `node --input-type=module -e` call or the Sanity CLI (for example `sanity documents create <file> --replace`). Do not add script files to the repo (REQ, H-3). Scratch copies outside the repo count too; the user objected when one was used (`GH:739bd1cf`).
6. **Verify by reading back** the exact documents written (published and draft).
7. Tell the user to **reload any open Studio tab**; a stale tab saved the old data back over a cleanup (`GH:cfa6440c` 18:20).
8. The Sanity permission classifier may block production writes until the user adds an allow rule (see `.claude/settings.local.json`: `Bash(npx sanity documents create:*)`). The agent cannot grant itself this (`GH:730eb661`).

Any one-time bulk seed of a *new* empty dataset can be scripted, but keep the script out of tracked folders or delete it after use, and never re-run it against live content. **INFER**: the user accepted the original seed script but ruled out repeating this pattern for edits. Confirm this boundary with the user.

---

## F. Design preservation

**Treat the source HTML as the visual baseline.** No redesign. (**REQ**, `SRC:63b2fa5f`: "Do not redesign the source site"; "Preserve existing visual output exactly unless I explicitly approve a design change".)

### F1. Rules

- Reuse the source CSS classes and Bootstrap utilities. Don't expose class names as CMS fields.
- Map each editor option to an **existing** CSS treatment. Example: the original `calloutBand` offered four colors but the stylesheet only defined two; the schema was cut to match (`SRC:63b2fa5f` ~16:16).
- The source stylesheet was deliberately normalized *before* conversion: universal classes, no page-scoped `body.page-x` rules, uniform section padding via Bootstrap classes, headings at weight 800 (**REQ**, `SRC:4ac2f634`, `SRC:f75ce879`, `SRC:99314108`, Sept 2026). New components should use those universal classes rather than add page-scoped CSS.
- Avoid unrequested spacing, padding, or button-size changes. The user objected to each time (H-9, H-10).
- Keep interactions: mobile menu, dropdowns, search, calendar, anchor jumps.

### F2. Corrections and specifics found in history

| Correction | What happened | Evidence | Tag |
|---|---|---|---|
| Section background colors | A binary "tinted" option lost gold/gray/light sections; extended to the real palette. | `SRC:63b2fa5f` ~17:08 | HIST + IMPL (`sectionSettings.ts`) |
| Narrow reading column | `RichTextSection` had a `width` field it never used. | same | HIST |
| Card color cycling | `FeatureGrid` never set `--pillar-color` / `--step-color`; three card layouts had been collapsed into one. | same | HIST |
| Image treatments | One crop style was hard-coded for all text+image sections; an `imageStyle` field was added. | same | HIST + IMPL |
| Dropped details found only by diff | Partner heading icon, checkmark bullet lists, two-column outcomes (all missing from first build). | `SRC:fd5a35c4` 2026-09-22 ~21:17 | HIST |
| Bullet icon on bare lists | A plain rich-text list rendered with no orange icon because only specific classes were styled. Fixed with a `.rich-text-body ul/li` rule. | `GH:3bcc733a` 2026-09-24 | HIST + IMPL (`RichTextSection.astro`) |
| Pink callout | Make the pink box on one page use the same class as the other page's pink card (`pillar-card`). | `GH:f20a3a5f` 2026-09-29 | REQ + IMPL |
| Splitting one source section into several blocks | Each block renders its own `<section>` with `padding: 5em 0`; adjacent sections stack to 10em, and CSS written for the single-section layout (a 3rem margin) added more. The user said they did not authorize the split. | `GH:06a04bed`, `GH:499d4bf5` | REQ |
| Callout bands | Rendered as bare divs; wrapped in a container section with zero padding. | `GH:499d4bf5`; `site.css` | IMPL |
| Contrast and keyboard access | Gold darkened for WCAG AA, skip link, focus handling in mobile menu and search, real `<h1>` on legal pages. The user said to proceed with all of it. This is a **user-approved visual change**. | `GH:84135d2e` 2026-09-24 | REQ + HIST |
| Mobile search | Full-screen on mobile. | `GH:3191abc4` 2026-09-25 | REQ |

### F3. Gaps in how fidelity was checked

- The original conversion had **no browser or screenshot testing** (stated by the agent in `SRC:63b2fa5f` ~17:06 and in `HANDOFF.md`). Verification was a script that compared CSS class names between source and built HTML (`class-diff.mjs`, **HIST**, still on disk in the original folder). It catches missing hooks but not spacing, color, or responsive behavior.
- Known accepted gaps from that review: a few Bootstrap column ratios, `pillar-grid` implemented as a Bootstrap row, `partner-directory` link line not migrated, some per-paragraph classes applied per block. These were presented to the user in `HANDOFF.md`; whether the user explicitly accepted each is not confirmed in the transcripts I read.
- Later agents repeatedly said "I haven't looked at the page" after visual edits. That is accurate, but it means spacing and mobile behavior have mostly been checked by the user, not by tooling.

---

## G. Validation and QA

**Automated checks available in this repo.** Nothing else (no lint script, no unit tests, no visual regression).

| Check | Command | Run in this audit? |
|---|---|---|
| Studio typecheck | `cd studio && npx tsc --noEmit` | **Yes. Exit code 0, no errors printed.** |
| Site typecheck | `npx astro check` (repo root) | **Ran, result inconclusive.** Output was dominated by a large minified bundle, so no pass/fail count could be extracted. Earlier sessions hit the same problem (`GH:67204279`, `GH:047ab610`). Do not report as passed. |
| Site build | `npm run build` (runs `astro build` then Pagefind). Needs `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `SANITY_API_VERSION`, `SANITY_API_TOKEN`. | **No** (documentation-only task; build writes `dist/`). Earlier sessions built successfully using the Sanity CLI token as an env var (memory note; `GH:507008bb` 2026-10-08). |
| Validate all content | `cd studio && npx sanity documents validate` | **No.** The user asked for it on 2026-10-01 and it found 7 errors on 2 documents, which were fixed (`GH:7af2a3ab`). |
| Studio build/deploy | `cd studio && npx sanity build` / `npx sanity deploy` | **No.** Deploy is out of scope here. |
| Studio deploy in CI | `.github/workflows/deploy-studio.yml` on pushes touching `studio/` | Not run (workflow file read only). |

**Manual checks (must be done by a person or browser tool):**

1. **Schema registration and Studio usability.** Every block type in `schemaTypes/index.ts`, in `page.pageBuilder.of`, in `PageBlock` union, and in `PageBuilder.astro`. Open Studio on a page and look.
2. **Block picker and collapsed list.** Open "Add item"; confirm names. Collapse a page's blocks; confirm each row shows the type label first. **Remember the hosted Studio only shows deployed schema.** Run `cd studio && npx sanity deploy` first (H-2).
3. **Add, remove, reorder.** Do it on a throwaway page, then check the built page order.
4. **Complete content transfer.** Compare every source page to its built page: headings, paragraphs, lists, images, links, counts (for example, 79 partner cards). A class-name diff script helps but does not replace reading the page.
5. **Every block type rendered** at least once. Check optional fields empty, one item, many items.
6. **Mobile and desktop visual fidelity.** Side by side with the source at phone, tablet (the mobile menu applies at tablet width, REQ `SRC:b016639f`), and desktop widths.
7. **Links.** Click every internal link, uploaded file, `mailto:`, `tel:`, and anchor. Check the open-in-new-tab behavior.
8. **Images.** Sharp on high-DPI screens (H-6), alt text present, no broken URLs.
9. **Existing interactions.** Mobile menu (including keyboard focus), dropdowns, search overlay, calendar widget, map embed.
10. **Padding/background options.** Toggle each setting on at least one block per block type and confirm the rendered classes change.
11. **Pre-existing pages still work** after any schema change. Run `sanity documents validate`; check for "Unknown field" warnings from removed fields (H-12).
12. **Publish path.** Publish a change in Studio, confirm the webhook fires and the host build passes, and confirm the live page changed. A failing build leaves the old site live with no warning (H-13).
13. **Remaining differences from agreed behavior.** Re-read section C7 and F3 and report each.

Do not tick a manual item unless you actually did it. Say "not verified" instead.

---

## H. Pitfalls and lessons learned

Each lesson lists what went wrong, the correction, how to prevent it, whether it is implemented, and evidence. Ordered by impact.

### H-1. The first audit missed patterns; the gap surfaced only after content was live
- **Went wrong:** The first build dropped a heading icon, list styling, a two-column layout, section backgrounds, and a column-width option. They were found only by diffing rendered classes against the source.
- **Correction:** Schema fields, components, and migration data were extended in several rounds; a class-diff script was added (`SRC:63b2fa5f` 17:06–18:09; `SRC:fd5a35c4` 21:17–22:02).
- **Prevent:** Inventory each region's *classes and details*, not just its text. Diff rendered output against the source *before* declaring a phase done.
- **Implemented:** Yes in the code (HIST/IMPL). The class-diff script was deleted from this repo in `7fbd2c6`; a copy remains in the original folder.

### H-2. "Fixed" was claimed before the user could see it
- **Went wrong:** Block type labels were edited and "fixed" after only a type check. The hosted Studio showed the old previews because Studio had not been deployed. The user was angry and said they would keep going until it showed (`GH:444d5b6c`, 2026-09-25 12:25–12:32).
- **Correction:** Deploy the Studio, then verify. The user later required the exact command `cd studio && npx sanity deploy`.
- **Prevent:** Say plainly what is verified (typecheck) and what is not (visible in Studio). After schema changes, deploy the Studio, then ask for or perform a visual check. Never claim an editor-visible fix from code alone.
- **Implemented:** Practice only. Memory notes: `feedback_studio-deploy-command.md`, `feedback_sanity-deploy-access.md`.

### H-3. Patch/migration script files for content edits were rejected
- **Went wrong:** The agent created `.mjs` apply/patch files. The user: "we don't create patches. we send directly to sanity" and "no mjs patch files!" It also told the agent to delete them (`GH:84135d2e` 14:31; `GH:5f4f51a4`, `GH:e5573e57` 2026-09-25 ~12:34–12:49). The word "patch" itself confused them.
- **Correction:** Edit content with an inline command; delete the `scripts/` folder (`7fbd2c6`). A later session repeated the mistake via a scratchpad copy and was corrected (`GH:739bd1cf` 2026-10-08).
- **Prevent:** Use `node --input-type=module -e` or the Sanity CLI. Update *both* the published document and `drafts.<id>` if a draft exists. Avoid the word "patch" in explanations.
- **Implemented:** Yes (`scripts/` is gone; memory `feedback_sanity-direct-writes.md`).

### H-4. Never commit, push, or open PRs
- **Went wrong:** The agent committed and pushed after the user only described auto-deploy, and kept asking "want me to commit and push?" (`GH:84135d2e` 15:08; `GH:53995c31` 13:07).
- **Correction:** Do file edits and validation, report changed files, stop. The user commits.
- **Implemented:** Yes (memory `feedback_never-commit.md`; user's global CLAUDE.md). Note: a harness reminder in some sessions asks for attribution trailers on commits; the user's own CLAUDE.md forbids them and takes precedence.

### H-5. Reporting "no token" instead of building
- **Went wrong:** The agent said it could not run `astro build` for lack of a local Sanity token, or asked the user to add one to `.env`. The user: you are logged in, so just do it (`GH:542929b3` 09-25, `GH:499d4bf5` 10-01, `GH:507008bb` 10-08).
- **Correction:** Pass the Sanity CLI login token as an environment variable for one command; never write or print it (memory note `feedback_build-with-cli-token.md`).
- **Caveat:** The Claude Code permission classifier blocked some production writes and token reads (`GH:730eb661`). Don't work around it; tell the user exactly which allow rule is needed.
- **Implemented:** Practice only. **Open conflict:** on 2026-09-25 the user also objected to the agent reading the token without asking (`GH:542929b3`). Resolve by following the later, repeated instruction and the memory note.

### H-6. Images served at small fixed widths looked blurry
- **Went wrong:** Components requested fixed small widths from Sanity (`.width(200)`), so Retina displays were soft. The agent first explained and added `srcset`; the user rejected it: "absolutely no small fixed widths! display at full size" and told the agent not to argue (`GH:9828ad45` 2026-09-25 12:39–12:41).
- **Correction:** Removed every `.width()`, `.height()`, and `?w=` from `src/components` (no fixed small widths); CSS controls displayed size.
- **Prevent:** Request the original (`urlFor(img).url()`), size with CSS, and check source resolution (the hero source was only 1435 px wide, a content issue code cannot fix).
- **Implemented:** Mostly. Two `.height(120)` calls were added later in `FeatureGrid.astro` (see D3). Needs user confirmation.

### H-7. Unauthorized restructuring and style changes
- **Went wrong:** Several times the agent made changes not requested: a section split that created huge gaps (`GH:06a04bed`, `GH:499d4bf5`); button padding/size changes (`GH:047ab610`); a Portable Text helper edit (`GH:a2920942`); looking for other logo problems when asked for a second link (`GH:cfa6440c` 18:15, 18:27: "ONLY WORK ON WHAT I TELL YOU TO WORK ON").
- **Correction:** Revert what was not asked, do only the stated change, and say what was touched.
- **Prevent:** State objective, files, risks, validation before touching more than two files (user's global rule). If a fix needs a decision, ask one focused question. Don't "improve" nearby code.
- **Implemented:** Practice only.

### H-8. "Don't make this a weird schema" was read as "delete it"
- **Went wrong:** Asked to avoid a separate resource-category type, the agent deleted the category type, the tag pills, and the jump-nav, and unset the tags on live content (`c4e6250`; `GH:542929b3` 2026-09-25 ~12:42). Tags had to be restored from Git history.
- **Correction:** Restored as a plain string array per section plus a `tagList` block; written inline to published and draft pages.
- **Prevent:** When asked to simplify a model, preserve the *content and its visible result*; change only where it is stored. Confirm before deleting data. Check Git history first to restore.
- **Implemented:** Yes. Residual risk: tags typed twice (C6).

### H-9. Section padding options that do nothing
- **Went wrong:** Editors set "remove padding" in Studio and nothing changed. Three causes: only two block components applied the class; the stat block had never had settings saved; neighboring sections each added their own padding (`GH:06a04bed`, `GH:499d4bf5`).
- **Correction:** Checkboxes added; `paddingClass()` applied in 8 block components; callout bands wrapped in a section.
- **Prevent:** For each option, test one block of every type that shows it. Never show an option a component ignores.
- **Implemented:** Partly (see C5). Seven blocks lack the option; width/alignment show everywhere but only one block reads them.

### H-10. Speculative schema fields
- **Went wrong:** The agent modeled generously (published date, caption, outlet name, featured flag, second link label, per-block width/alignment) without checking need. The user: "there are so many extraneous and unnecessary fields" (`GH:24f7a603` 2026-09-29).
- **Correction:** Three unused fields removed; others hidden behind toggles; menu link label removed via a label-free `navigationDestination` type.
- **Prevent:** Add a field only when it is rendered *and* requested. Don't reuse a shared type (like `link`) where you need fewer fields; make a leaner type.
- **Implemented:** Partly. Remaining in-use extras were not removed; see C7.

### H-11. Slug edited in Studio broke the production build
- **Went wrong:** The homepage slug was changed from `home` to `homepage` in Studio. The code did `getPageBySlug('home')`, so every Cloudflare build failed and the live site stayed on the last good build, so none of the user's later changes appeared (`GH:060b5570` 2026-10-01 ~17:50–17:55).
- **Correction:** Code changed to `homepage` (`90a659e`); links to that slug resolve to `/`.
- **Prevent:** Treat routing-critical slugs as non-editable, or read the homepage by document ID. A silent "old site still live" is the symptom; check the host's build log first.
- **Implemented:** Code fix yes; lock **not** implemented (REC offered, unanswered).

### H-12. Removing a schema field left "Unknown field" errors
- **Went wrong:** Removed fields (`outletName`, `featured`, `publishedAt`, a link `label`, the "Button (old)" action) remained in stored documents, and Studio flagged them. The user: "fix the problem, I don't want to ignore it" (`GH:884b4eba`, `GH:730eb661`, `GH:cfa6440c`).
- **Correction:** Cleared the stored values inline after backing them up, or kept the data visible while migrating it. When cleaning live content the agent asked first.
- **Prevent:** Query for stored values *before* removing a field. Migrate or clear them in the same step. Remind the user to reload Studio tabs. Use `sanity documents validate` to list everything.
- **Implemented:** Yes for those cases. Legacy fallbacks remain in code (D3).

### H-13. Deleting a draft deleted the document; publish did not reach the site
- **Went wrong:** Deleting the draft of a new news item removed the whole item. The user also asked why published changes did not show (`GH:730eb661`, `GH:060b5570`).
- **Correction:** Restore via Studio's deleted-document view ("Restore most recent revision"); tell editors to use **Discard changes**, not Delete. For the site: Sanity webhook → Cloudflare deploy hook → rebuild; failures keep the old site live.
- **Prevent:** Give editors that guidance. Check the webhook log and host build log first.
- **Implemented:** Documented in `DEPLOYMENT_STEPS.md` (local, gitignored).

### H-14. News/reference blocks don't pick up new documents automatically
- **Went wrong:** A new `newsMention` did not appear because `newsGrid` holds a hand-picked reference list (`GH:730eb661`).
- **Correction:** Added to the grids by direct write; the home grid stays at 3 items. User also wanted it first on the news page; not confirmed done.
- **Prevent:** Tell editors that curated lists need the new document added to each block. Agree ordering rules.

### H-15. Upload / PDF handling
- **Went wrong:** The source linked `/uploads/*.pdf`; those files were not in the repo, so links 404'd (`GH:84135d2e`).
- **Correction:** New `uploadedFile` document and a "Link to: Uploaded file" option; the user uploaded the PDFs; links were relinked by filename (script, later deleted). Rich text gained page and upload link annotations (`BODY_PROJECTION`).
- **Prevent:** Plan a Studio home for any asset folder in the source and inventory the files.

### H-16. SEO was an explicit requirement that was claimed but not visible
- **Went wrong:** Descriptions existed in published documents but a draft overrode them (`GH:5f4f51a4`).
- **Correction:** Wrote the missing field to the draft; reminded that publishing is the user's step. `seo` sits last on the page (REQ `GH:81e58f0d`); the share image was removed (REQ).
- **Prevent:** Check drafts as well as published documents. Remember canonical URLs need `site` (D3).

### H-17. Wrong hosting adapter and wrong deploy command
- **Went wrong:** The agent swapped to `@astrojs/cloudflare` v14, which targets Workers, not the user's existing Pages project (`SRC:fd5a35c4` 22:38). Later it gave the user `npm run push:studio` and defended it; the user said it was "NOT A COMMAND" for them and gave `cd studio && npx sanity deploy` (`GH:507008bb` 2026-10-08).
- **Correction:** Astro stayed static; the calendar moved to `functions/api/calendar.js` (Pages Function); deploy command fixed. **Observation:** the root `package.json` does define `push:studio` as `cd studio && npx sanity deploy`, so the user's failure was probably a working-directory mismatch (**INFER**; not confirmed). Per the user's rule, record their report as true and use the command they gave.
- **Prevent:** Ask about the existing host/build model before choosing an adapter. Test commands before handing them over, and don't argue when the user says one failed.
- **Implemented:** Yes.

### H-18. Behavior and communication preferences (apply to the agent, not the schema)
- **Do exactly what was asked; no lectures** about things the user said are handled (`GH:96816c20`, `GH:53995c31`).
- **Never deny a reported problem.** Ask questions to locate it (user's global rule "refusal of reality"; reinforced `SRC:1f122012`, "IF I TELL YOU SOMETHING DOESN'T WORK, IT DOESN'T WORK").
- **Give check-ins on long jobs and don't say you'll be notified automatically**; the user needs to see how time and money are spent (`SRC:63b2fa5f` 18:07).
- **Batch fixes, then validate once**; don't re-verify after every micro-edit (`SRC:63b2fa5f` 17:21).
- **Short answers when asked** ("tldr" appears repeatedly).
- **Say what you did not verify** and when you can't see the Studio or the rendered site.

---

## I. Evidence and audit coverage

### I1. Sources reviewed

| Source | What was reviewed |
|---|---|
| Current repo (`main`, clean at start) | `studio/` (config, `schemaTypes/index.ts`, `page.ts`, all 15 block schemas for titles/previews/settings, `link`, `action`, `navigationItem`, `sectionSettings`, `seo`, `imageWithAlt`, `newsMention`, `uploadedFile`), `src/` (`PageBuilder.astro`, `lib/*`, `[slug].astro`, `index.astro`, `HeroCentered.astro`, parts of `FeatureGrid.astro`, `BaseLayout.astro` canonical logic), `astro.config.mjs`, `.env.example`, `package.json` scripts, `.github/workflows/deploy-studio.yml`, `DEPLOYMENT_STEPS.md`, `.claude/settings.local.json`, gitignore. |
| Local Git | All 25 commits on `main` listed; `--stat` for 17 commits; partial diffs read for `8958208` and `5ad09d4` (section settings, text+image schema), the `d521130` file list, and file-at-commit reads of the deleted scripts (`migrate.mjs`, `uploadImage.mjs`, `sanityClient.mjs`, `class-diff.mjs`). Only branch: `main`/`origin/main`. |
| GitHub (`gh`, authenticated as the repo owner) | `gh pr list --state all` and `gh issue list --state all` returned nothing. **Actions run history and commit comments were not queried.** |
| Claude Code transcripts, current repo folder | All 39 sessions (2026-09-24 → 2026-10-08, including this one): **every user message read** (truncated to 700 characters each). Assistant replies read for ~22 sessions (`444d5b6c`, `9828ad45`, `542929b3`, `06a04bed`, `499d4bf5`, `84135d2e`, `8aecca9e`, `24f7a603`, `884b4eba`, `730eb661`, `7af2a3ab`, `67204279`, `b9ec9dbf`, `cfa6440c`, `507008bb`, `d3da5986`, `3ad68307`, `a2920942`, `060b5570`, `b1c53590`, `739bd1cf`, and others in part). |
| Claude Code transcripts, original HTML folder | 46 sessions (2026-09-07 → 2026-09-22) in the `Areas-of-Life…manatee-html-based-site` folder: **every user message read**. The two conversion sessions (`63b2fa5f` 2026-09-22, `fd5a35c4` 2026-09-22) were read in depth: full first prompt (Phases 1–9, ~48,000 characters) and assistant replies. One further session in `-Users-macbebe-Projects-manatee-html-based-site` was a single pasted build log. |
| Memory | All five feedback notes. |
| Files from the earlier project (outside this repo) | `/Users/macbebe/Projects/manatee html based site/astro-build/LESSONS-LEARNED.md` and `HANDOFF.md` read in full; source `*.html`, `assets/`, and `scripts/` located but not opened. |
| Checks run | Studio `tsc --noEmit` (pass). `astro check` ran, result inconclusive. Nothing else. |

### I2. Known gaps in history coverage (coverage is incomplete)

- **No transcripts exist before 2026-09-07**, though the source site's calendar function dates to 2026-09-06. The earliest HTML design decisions are not covered.
- Assistant replies were **not read** for most of the 44 SRC sessions before the conversion (they were HTML edits), and for the remaining GH sessions (`faf82032`, `cbcd50f0`, `96816c20`, `5a806302`, `ba04a25e` beyond the summary, `53995c31` beyond the opening and deployment answers, `eeef7e6c`, `047ab610`, `098a70e0`, and others partly).
- The assistant text I read from `63b2fa5f` was truncated per message (5,000 characters), so the original Phase 1 audit tables and the Phase 3.5 manifest are only partly seen. I did not see the numbered open questions the user answered at 15:19, so the mapping of "1." … "7." to specific decisions is **not** fully verified.
- The `53995c31` (deployment) and `84135d2e` sessions are large (≈1.2 MB each) and only partly read.
- Tool-call contents, subagent transcripts, `file-history`, and Sanity's own document history were not reviewed.
- Sessions on other machines or in claude.ai were not checked.
- **Please supply** (if they exist): any claude.ai/Desktop export of the pre-2026-09-07 discussion; the host's build logs; and your answers to the open questions below.
- `/Users/macbebe/Projects/html-to-astro-sanity.md` (a generic earlier prompt) was glanced at but not reviewed; the original conversion prompt in `SRC:63b2fa5f` supersedes it.

### I3. Major rules and where they come from

| Rule | Tag | Primary evidence |
|---|---|---|
| Ordered page builder; no per-page schemas | REQ + IMPL | `SRC:63b2fa5f`; `page.ts` |
| Constrained variants only | REQ + IMPL | same; `sectionSettings.ts` |
| Single `PageBuilder` dispatcher with exhaustive types | REQ + IMPL | `SRC:63b2fa5f`; `PageBuilder.astro` |
| Type label as collapsed title, content as subtitle | REQ + IMPL | `GH:444d5b6c`; `7fbd2c6` |
| SEO below page content; no share image | REQ + IMPL | `GH:81e58f0d` |
| Remove-padding checkboxes | REQ + IMPL (partial) | `GH:06a04bed`, `GH:499d4bf5` |
| Two button styles, "Button visual style" label | REQ + IMPL | `GH:ba04a25e`, `GH:7af2a3ab` |
| Link-type radio, `#` allowed, open-in-new-tab default off | REQ + IMPL | `GH:884b4eba`, `GH:7af2a3ab`, `GH:507008bb`; `link.ts` |
| Direct Sanity writes, no patch files | REQ | `GH:5f4f51a4`, `GH:e5573e57`, memory |
| Never commit/push | REQ | memory, global CLAUDE.md |
| No fixed small image sizes | REQ + IMPL (mostly) | `GH:9828ad45` |
| Tags are page-local strings | REQ + IMPL | `GH:542929b3` |
| Source HTML is the visual baseline | REQ | `SRC:63b2fa5f` |

### I4. Unresolved contradictions and open items

1. **Token handling**: user objected to the agent reading the CLI token (`GH:542929b3`) and later objected to the agent *not* using it (`GH:507008bb`). Current instruction (memory): use it as an env var, never persist it.
2. **`push:studio`**: user says it is not a working command; `package.json` defines it. Cause unconfirmed.
3. **Deleting extra fields** (C7): the user's "remove everything except…" was only partly carried out.
4. **Blocks without padding settings** and **unused width/alignment** (C5): no decision.
5. **"CTA" label**: which blocks count? The agent chose two.
6. **`richTextSection` label** "Rich Text" vs "Rich Text Section".
7. **Canonical URLs** need `site` in `astro.config.mjs`; not set.
8. **Feature-grid `.height(120)`** vs the no-small-fixed-size rule.
9. **Homepage slug** can still be edited by anyone with Studio access.
10. **News order**: the new Herald-Tribune item was placed last on the news page; the user asked for it first (`GH:730eb661` 16:41); no confirmation it was changed. On the home grid it replaced the third slot; the agent asked whether it should be first (`GH:739bd1cf`, unanswered).
11. **Media Library** shortcut: the user said they dislike "how it adds media"; the agent asked what exactly (`GH:b1c53590`); no answer recorded.
12. **Read-only token for the host build**: repeatedly recommended (`SRC:63b2fa5f`, `SRC:fd5a35c4`); the user says host variables are set; whether it is a Viewer token is not recorded.
13. **Credentials in transcripts**: a write-capable Sanity token and an OAuth client secret were pasted into chat and are stored in plain text in local transcripts. Consider rotating them. They are not reproduced here.
14. **Visual verification**: no tooling-based mobile/desktop verification exists for any phase.
15. **Placeholder buttons** (`#` URLs) on the home page: one was set to a real link (`GH:7af2a3ab`, `GH:cfa6440c`); "Share the Network" is not confirmed.
