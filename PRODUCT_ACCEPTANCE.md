# PRODUCT_ACCEPTANCE.md — AIMetaPhD Product Gallery

## 1. Acceptance Verdict

- **Overall Status**: **ACCEPTED for v0.1.1** — Gates 1–4 + anonymous online re-check passed on the v0.1.1 application source `982a887` (delta over the already-accepted 11-project baseline `d49a262` / release `v0.1.0` → `1596b5a`).
- **v0.1.1 Application Source (`S`)**: `982a887521cb030e20304b83533b303134689182` (`fix: label promo renders accurately and show them uncropped (DEF-01, DEF-02)`), superseding delta candidate `20a8823` (`feat: add Agent Studio to the product catalogue`).
- **Evidence / Docs Commit (`E`)**: the commit immediately following `982a887` on `main` that adds this report, `QA_REPORT.md`, `HANDOFF_TO_CHATGPT.md`, `DESIGN_REPORT.md`, `THIRD_PARTY_NOTICES.md` attribution, and `evidence/` + `qa-evidence-current/`; application code under `src/`, `public/`, `scripts/`, `tests/`, `package*.json` is unchanged from `982a887`.
- **Release**: [`v0.1.1`](https://github.com/AIMetaPhD/aimetaphd.github.io/releases/tag/v0.1.1) targets `982a887`. Previous [`v0.1.0`](https://github.com/AIMetaPhD/aimetaphd.github.io/releases/tag/v0.1.0) targets `1596b5a` (11 projects).
- **Live Site**: https://aimetaphd.github.io/ (Chinese: https://aimetaphd.github.io/zh/)
- **Profile README Integration (12 projects)**: [`AIMetaPhD/AIMetaPhD@463b227`](https://github.com/AIMetaPhD/AIMetaPhD/commit/463b2273e00533c54c1fb4969b59cbf188d6f22e) — targeted replacement inside `PRODUCT_GALLERY_START/END` only; count 11→12, Agent Studio row added, unrelated content untouched.
- **Independent QA Report**: [QA_REPORT.md](QA_REPORT.md) (pre-fix candidate `20a8823` + after-fix re-test on `982a887`).

## 2. Gate Summary (delta for the 12-project version; old `v0.1.0` full regression not re-run)

| Gate | Verdict | Evidence |
|---|---|---|
| **Gate 1 — Code Quality** | **PASS** | Clean clone of `982a887`: `npm ci` exit 0; `npm run check` exit 0 (catalog validation PASSED, 12 public works; ESLint 0 errors/0 warnings; `astro check` 29 files 0 errors/warnings/hints; `node --test` 5/5; build 32 pages incl. `/projects/agent-studio/` + `/zh/projects/agent-studio/`). GitHub Actions CI run [49353492048](https://github.com/AIMetaPhD/aimetaphd.github.io/actions/runs/49353492048) success. See `QA_REPORT.md` §1–2 and re-test record. |
| **Gate 2 — Functional Correctness** | **PASS** | Independent QA ran `python test_verify.py` on clean clone (`ALL VERIFICATION CHECKS PASSED.`, exit 0: subpath build, 12 EN/ZH dossiers, 404, Playwright Firefox interactions, No-JS, 320/390 zero overflow) and independent Playwright Chromium flows (directory 12 cards; search `Agent Studio` → 1 of 12; ZH switch keeps query; dossier badges + CTAs; back keeps query; 404 returns to directory; 0 console errors). Post-fix: main-developer and QA spot checks confirm single search clear control and uncropped promo render; `evidence/current/local_browser_report.json`. |
| **Gate 3 — Product Acceptance** | **PASS** | Agent Studio facts verified against public `AIMetaPhD/agent-studio-oss` at pinned commit `61cce6f` (public, MIT, README quick start `npm install && npm run build && npm start`, port 4317, 0 releases/tags → `public-no-release` accurate, CTA `#quick-start` correct, author self-test not upgraded to independent QA). Single-source generation (`npm run profile:generate`) yields 12 projects including Agent Studio, matching the synced Profile README `463b227`. DEF-01 fixed in `982a887`. |
| **Gate 4 — awwwards-web-design** | **PASS** | Skill loaded by developer (Skill tool) and independently by QA (direct `SKILL.md` + references read; `awwwards-web-design` v1.0.0, commit `4546147`). All baseline and current screenshots inspected individually full-size (`DESIGN_REPORT.md` §5.2). DEF-02 (promo render right-side crop) and DEF-01 (media kind label) fixed in `982a887`; after-fix 1440×900 and 390×844 captures show complete promo composition and `Official Promo Render` label; 320/390 zero horizontal overflow; no WebGL/video/sound by design. |
| **Post-Release Anonymous Online Check** | **PASS** | Anonymous curl/Playwright against https://aimetaphd.github.io/: `/`, `/zh/`, `/directory/`, `/zh/directory/`, `/projects/agent-studio/`, `/zh/projects/agent-studio/`, both promo images, `/404.html` → HTTP 200 with expected 12-project content and `Official Promo Render`; missing path → HTTP 404. Pages deployment for `982a887` succeeded (run [49353492449](https://github.com/AIMetaPhD/aimetaphd.github.io/actions/runs/49353492449)). |

## 3. Defect Closure

| ID | Severity | Status | Fix / verification |
|---|---|---|---|
| DEF-01 | Low — media kind label said `Official Repo Screenshot` for a promo render; Threads caption wording. | **CLOSED** in `982a887` | New `promo-render` kind across type/validator/i18n/catalog; labels `Official Promo Render` / `官方宣传渲染图`; captions corrected; provenance added to `THIRD_PARTY_NOTICES.md`; verified locally, live, and by QA re-test. |
| DEF-02 | Medium/Low — 1200×630 promo render cropped ~19% right in 16:10 `cover` frame. | **CLOSED** in `982a887` | `media-frame--contain` uses `object-fit: contain` for `promo-render`; existing captures unchanged; verified in 1440×900 and 390×844 screenshots and by QA re-test. |
| UX-01 | Low — duplicate clear icons (`×`) in directory search (native + custom). | **CLOSED** in `982a887` | Native webkit/ms search-cancel styling hidden; custom clear button remains (search 1 → clear → 12); verified in `evidence/current/directory-search-agent-studio_1440.png` and local browser checks. |

## 4. Core Requirements Checklist

| Requirement | Evidence | Status |
|---|---|---|
| Verified public catalog only (12 works, 0 private leakage) | `src/data/catalog.json`, `scripts/validate-catalog.mjs` PASSED; QA privacy scan | PASS |
| Honest maturity stages & boundaries (no Mock/tag/self-test inflation) | Catalog `stage`, `stageNote`, `knownLimits`; QA fact table (`QA_REPORT.md` §3) | PASS |
| Single catalog drives site + Profile README snippet | `npm run profile:generate` → 12; `tests/catalog.test.mjs`; Profile README `463b227` | PASS |
| Local Web APP reproducibility (`npm ci && npm run build && npm start`) | Clean clone `npm ci` + `npm run check`; `test_verify.py`; CI run 49353492048 | PASS |
| Bilingual EN/ZH routes, URL state, back restore, empty state, 404, No-JS | `test_verify.py`; QA Chromium checks; `evidence/current/` | PASS |
| Subpath compatibility, zero external runtime CDN, self-hosted font | `test_verify.py` `/subpath-preview/`; `@fontsource-variable/fraunces` | PASS |
| Real media with provenance | `public/media/`, `THIRD_PARTY_NOTICES.md` (incl. Agent Studio promo renders), `QA_REPORT.md` | PASS |
| Release / Tag aligned with accepted source | `v0.1.1` → `982a887`; `v0.1.0` → `1596b5a`; CI + Pages runs for `982a887` | PASS |
| Profile README updated | `AIMetaPhD/AIMetaPhD@463b227` (12 projects, Agent Studio row) | PASS |
| Independent QA + durable evidence | `QA_REPORT.md`, `qa-evidence-current/`, `evidence/`, Issue #1 | PASS |

## 5. Reproducible Local Launch

```bash
git clone https://github.com/AIMetaPhD/aimetaphd.github.io.git
cd aimetaphd.github.io
npm ci
npm run build
npm start
# Open http://127.0.0.1:4321/ (or pass --port 4322)
```

## 6. Known Non-Blocking Notes

- **Codex CLI automated check: NOT RUN** — on the Windows host `codex exec` failed with `Missing optional dependency @openai/codex-win32-x64`; ESLint, Astro check, `tsc --noEmit`, `node --test`, `test_verify.py`, and Playwright checks were executed instead.
- **`npm audit`**: production install reports 4 moderate advisories in the Astro/SVGO/css-select chain (build tooling); the critical `cross-spawn` advisory is build-time only (`--omit=dev` shows 0 critical). Not auto-fixed to avoid mutating the accepted lockfile; schedule separately.
- **Agent Studio source**: catalog pins `61cce6f`; upstream `main` has one later docs-only commit (`015a943`, README + workbench hero image). The two promo render PNGs are not in the pinned public tree; their provenance/attribution is recorded in the catalog and `THIRD_PARTY_NOTICES.md`.
- **Issue #1** remains open for the project owner's final confirmation, as requested by the owner.
