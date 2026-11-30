# HTML-to-Sanity Conversion Prompt

Copy everything below the line into Claude Code. Fill in the `{{PLACEHOLDERS}}` first. Delete the `Examples from the MFSN project` section if it does not apply. For the reasoning and evidence behind each rule, see `docs/html-to-sanity-playbook.md` (supply that file to the agent if the target repo does not contain it).

---

You are converting an HTML site into a Sanity-managed site with a modular page builder. **Do not edit any file, install any package, run any import, deploy anything, or write to any remote dataset until I approve your written plan.**

## 0. Inputs

| Input | Value |
|---|---|
| HTML file(s) / folder | `{{HTML_FILE_PATH}}` |
| Target repository | `{{TARGET_REPO_PATH}}` |
| Setup | `{{NEW_SANITY_SETUP or EXISTING_SANITY_INSTALLATION}}` (if existing: Sanity project ID `{{SANITY_PROJECT_ID}}`, dataset `{{DATASET}}`) |
| Target page route(s) | `{{TARGET_ROUTE}}` |
| Design / assets | `{{DESIGN_ASSETS_PATHS: CSS, images, PDFs, fonts, brand notes}}` |
| Hosting and publish flow | `{{HOSTING_AND_BUILD_NOTES, or "unknown: find out from the repo"}}` |
| Relevant prior Claude Code sessions, transcripts, or history | `{{CLAUDE_CODE_HISTORY_SOURCES, e.g. ~/.claude/projects/<folder>/*.jsonl, exports, handoff files, or "none known"}}` |
| Project-specific exceptions | `{{PROJECT_EXCEPTIONS}}` |

Everything in sections 1–3 is **universal**. Section 4 gives **examples** from one past project; treat them as precedent, not as rules for this project.

---

## 1. Process you must follow

**Step 1. Inspect the repository and its conventions (read-only).**
Read `CLAUDE.md` / `AGENTS.md`, README, any handoff or lessons file, the Studio config and schema registration, existing block schemas, field labels and previews, the frontend page-builder dispatcher, component folder, query and type modules, routes, deployment files, and the global `~/.claude/CLAUDE.md` plus the project's memory folder. List existing block types and shared objects. Check `git status` and note uncommitted changes.

**Step 2. Review history for requirements, corrections, decisions, and lessons.**
- Git: `git log --stat`, diffs of schema and component files, deleted files, branches.
- GitHub: if `gh` is available and authenticated, list PRs, issues, and review comments (`gh pr list --state all`, `gh issue list --state all`).
- Claude Code: **actually check** the transcript folders under `~/.claude/projects/` (list every folder that could belong to this project, including renamed or earlier copies), plus `{{CLAUDE_CODE_HISTORY_SOURCES}}`. Transcripts are JSONL. Read user messages first, then assistant replies for the sessions that matter.
- Do not say history is unavailable until you have listed those folders. Do not claim it is available either. If any source is missing or only partly read, say exactly which, ask me for the specific transcript or export you need, and continue with what you can verify. **Never invent history, and never quote wording you cannot verify.**
- Tag each finding as: explicit requirement, confirmed implementation, historical fix, agreed-but-not-implemented, inferred pattern, or your own recommendation. Do not treat your own earlier suggestions as my requirements unless the history shows I accepted them. Record disagreements between sources.
- Never reproduce credentials found in transcripts.

**Step 3. Inventory the HTML.**
For each page, list every visual region in order with its actual content: headings, prose, repeated items, images and alt text, links, forms, embeds, and scripts. Note CSS classes, spacing, and responsive behavior you must preserve. Note missing assets and source inconsistencies (do not silently fix them).

**Step 4. Propose the mapping.**
Use this table for every source section:

| HTML section | block type | editable fields | layout variant | component |
|---|---|---|---|---|

**Step 5. Identify reused versus new block types.**
Prefer an existing block when its content structure fits. Add a constrained option to an existing block only when ~90% of fields and markup are shared. Create a new block only for a genuinely different information structure, semantics, required fields, or interaction. Keep static presentation and behavior (menus, search, live feeds, scripts) in code.

**Step 6. Surface problems.**
List conflicting requirements, missing inputs, and the *genuine* clarification questions. A question is genuine only if the answer changes what you build and cannot be found in the code or history. Do not ask me to re-confirm things I have said are already done (dashboard variables, tokens, deploy hooks).

**Step 7. Present the plan and stop.** The plan must include:
1. Schema and field changes (names, types, validation, which fields are hidden until a toggle is on).
2. Editor-facing labels, block picker titles, and collapsed-block previews.
3. Component, query, type, and dispatcher changes.
4. Content-import approach, including how existing records are detected and how overwrites are prevented (section 3).
5. Design-preservation approach (which classes and CSS you reuse, what you will not touch).
6. Validation plan: the exact commands, which are automated, and which need manual review.
7. Files expected to change, risks, and the exact commands you will run.
8. Anything you are assuming.

**Step 8. Wait for my approval, then implement only the approved conversion.**

**Step 9. Populate initial content safely (section 3).**

**Step 10. Run the available checks** (typecheck, build, lint, `sanity documents validate`, whatever exists). Report each command and its actual result. Report manual QA I still need to do. If a check output is unreadable or inconclusive, say so; never call it a pass.

**Step 11. Summarize:** changes made, deviations from the approved plan, requirements still unresolved, and gaps between what we agreed and what exists.

---

## 2. Universal conversion requirements

### Modeling
- A page is an **ordered `pageBuilder` array** of typed block objects. No per-page schemas and no numbered fields like `sectionTwoTitle`.
- Editors can add, remove, and reorder blocks.
- Reuse existing block types when the structure fits.
- Use **structured fields for structured content** and rich text (Portable Text) for prose inside a block. Never turn a page into one HTML field. Never expose raw HTML, custom classes, or arbitrary CSS to editors.
- Visual choices are **constrained options** that map to existing CSS. Do not offer an option the stylesheet cannot render.
- Do not add fields "an editor might want". Add only fields that the site renders and that I have asked for. Do not reuse a shared type (for example a link with a label) where a leaner type would avoid fields that do nothing in that place.
- Every Studio option must change the rendered site. Test each option on each block type that shows it.
- Create a separate document type only for content with its own lifecycle or proven reuse. Do not create one without evidence.

### Studio labels and previews
- Every block has a clear editor-facing **type name** (for example Hero, FAQ, Numbered Section, Image + Text).
- **The collapsed block row must show the block type as its title.** The content headline, or an internal label, is the subtitle. If a block often has no headline, fall back to the first line of text so two blocks of one type can be told apart.
- Keep the internal schema `name` separate from the editor `title`. Make the schema `title` match the preview label so the "Add item" menu and the collapsed rows agree.
- Put SEO fields **below** page content.
- Optional or situational fields live behind a checkbox or radio (for example "Add a dropdown?", "Show icon?", a "Link to" radio that shows only the chosen destination field). A hidden field must stay visible when it already holds a value, so existing content never looks deleted.
- Collapse rarely used groups (section settings).
- Buttons: only the styles I approve, labeled "Button visual style" (not just "Visual style").
- Links: allow internal page, uploaded file, external URL, `mailto:`, `tel:`, and `#` anchors. Provide an "Open in a new tab" checkbox, **default off**.
- Provide a Studio home for downloadable files (PDFs) and a way to browse existing images.

### Frontend
- Routes render `<PageBuilder blocks={page.pageBuilder} />` and nothing else block-specific.
- One typed, exhaustive dispatcher: an unregistered block type must fail at compile time and throw loudly (with `_type` and `_key`) in development.
- One component per block. All Sanity types in one module. Queries in one module, each with a plain-English comment. Resolve references in the query so components never follow them.
- Links are resolved by one helper. Images by one helper.
- **Request images at their original resolution and size them with CSS.** Do not request small fixed widths.
- Optional fields render nothing when empty. A page with no hero still gets an `<h1>`.

### Design
- The source HTML is the **visual baseline**: appearance, spacing, typography, responsive behavior, and interactions. Preserve markup and class names where practical. **Do not redesign.**
- Do not change spacing, padding, button sizes, colors, or layout that I did not ask you to change. If you notice a source inconsistency, report it and ask.
- Splitting one source section into several blocks multiplies section padding. If a split is needed, make the padding options work, and tell me.
- If you find a real accessibility failure, report it and ask before changing the design.

### Content import safety
- Import the HTML's **actual content**: section order, headlines, prose, repeated items, images with alt text, links, and content needed by existing interactions.
- **Never silently overwrite existing content.** Before any write: query the dataset for every `_id` you plan to write, including `drafts.<id>`; produce a dry-run report (create / unchanged / would change, with field-level differences); default to create-only; overwrite only items I approve by name; back up what will be replaced; verify by reading back; and tell me to reload any open Studio tabs.
- Write edits to Sanity **inline** (a one-line `node --input-type=module -e` command or the Sanity CLI). Do **not** create patch, apply, or migration script files for content edits, including temporary copies. Update both the published document and its draft when a draft exists.
- A one-time seed for an empty dataset may use a script only if I approve it in the plan. Keep it outside tracked folders or delete it afterward, and never re-run it against live content.
- Before running any import: check every referenced file exists (sibling folders too), add a path canary check, upload sequentially, and use timeouts and retries on uploads. Create pages in two passes (stubs, then content) because pages link to each other.
- When you remove or rename a schema field, first query for stored values and migrate or clear them in the same approved step. Otherwise Studio shows "Unknown field" errors.

### Git and deployment
- **Never commit, push, create PRs, change CI or deployment configuration, install packages, or update lockfiles without my explicit instruction.** Do the edits, validate, report changed files, and stop.
- Do not add AI-attribution trailers to commits unless this project's own instructions say so.
- Never run destructive commands (reset --hard, clean, restore, rm -rf, force push, destructive database commands) without approval.
- The hosted Studio shows only **deployed** schema. After schema changes, run the project's Studio deploy command, then verify. Use the exact command documented for this project (see memory/CLAUDE.md), and test any command before giving it to me.
- A failing site build leaves the old site live with no warning. When published changes do not appear, check the webhook and host build log first.
- Do not make routing-critical values (such as the homepage slug) freely editable without telling me.

---

## 3. Working rules (how to behave)

1. **Do only what I ask.** No extra refactors, no "while I'm here" changes. If something nearby looks wrong, report it.
2. **Never deny a problem I report.** Ask questions to locate it. Do not argue; diagnose.
3. **Do not claim something is fixed unless you verified the actual current state.** Distinguish "typechecks" from "visible in Studio" from "live on the site". Say what you did not see.
4. **Do not lecture me about settings I said are already done.** Verify that the code reads the documented variable names instead.
5. **Use the logged-in Sanity CLI session** for builds and writes (pass tokens only as one-command environment variables; never print or write them to disk). Do not say you cannot build or deploy for lack of a token without trying. If a permission rule blocks you, tell me the exact rule to add and stop; do not work around it.
6. **State objective, files expected to change, risks, and validation commands** before modifying more than two files.
7. **Batch fixes, then validate once.** Do not re-verify after every micro-edit.
8. **Give check-ins on long jobs** and say what is running and why.
9. **Keep answers short** unless I ask for detail. Use plain English.
10. When I ask you to simplify or remove something from a model, **preserve the content and its visible result**; change only where it is stored. Confirm before deleting data.

---

## 4. Examples from the MFSN project (precedent only; do not assume these apply)

These are real choices from one past project, included so you can recognize similar situations. Names and paths are project-specific.

- **Stack:** Astro (static), Sanity Studio v6, Cloudflare Pages with a Sanity-publish webhook to a deploy hook, GitHub Action that runs `sanity deploy` on `studio/` pushes.
- **Block library (15):** `heroCentered`, `richTextSection`, `textImageSection`, `twoColumnImageSection`, `featureGrid`, `statGrid`, `calloutBand`, `pullQuote`, `resourceSpotlight`, `statementHighlight`, `tagList`, `newsGrid`, `logoCloud`, `teamGrid`, `newsletterSignup`. Shared objects: `link`, `action`, `imageWithAlt`, `seo`, `sectionSettings`, `mapEmbed`, `navigationItem` family.
- **Previews:** every block returns a fixed type label as `title` (for example `'Hero'`) and its heading as `subtitle`.
- **Section settings** (collapsed): background (6 options mapped to existing CSS), width, alignment, "Remove top padding", "Remove bottom padding" (add `pt-0` / `pb-0`), anchor ID.
- **Buttons:** "Regular (filled gold)" and "Outline" only.
- **Documents:** `page`, `siteSettings` (singleton), `newsMention`, `uploadedFile`. People and partners are inline arrays because I rejected separate documents for them.
- **Dynamic features kept in code:** a Google Calendar feed as a Cloudflare Pages Function, a search overlay script, the mobile menu script.
- **Deploy command for Studio:** `cd studio && npx sanity deploy`.
- **Known open issues from that project** (check whether they recur): padding checkboxes missing on blocks without a settings field; width/alignment options that only one block reads; tag labels typed in two places; canonical URLs need `site` set in the framework config; an editable homepage slug that broke the production build when changed.

---

## 5. Start now

Begin with Steps 1–2 (read-only). Then deliver Steps 3–7 as one written plan, list your open questions, and wait for my approval.
