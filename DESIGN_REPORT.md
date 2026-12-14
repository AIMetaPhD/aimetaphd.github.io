# DESIGN_REPORT.md — AIMetaPhD Product Gallery

## 1. Design Skill & Reference Provenance

- **Primary Skill declared in the original plan**: `awwwards-web-design` (upstream `https://github.com/owenisas/awwwards-web-design`, `v1.0.0`, commit `454614764cab3dac18e6165a5eb3ef067659c2cd`, MIT, author `owenisas`, "Last updated: 2026-09-25").
  - Loaded from the project-scoped skill copy `awwwards-web-design/SKILL.md` (plus `references/quality-gates.md`, `references/jury-lens.md`) in the author's workspace; the skill declares itself MIT and re-distributable from the upstream URL above.
- **Original build-phase skill record (historical, retained for honesty)**: the build-phase author report listed `reference-driven-web-design` as its primary local skill and `awwwards-web-design` as a read-only reference. This deviation was disclosed in [Issue #1](https://github.com/AIMetaPhD/aimetaphd.github.io/issues/1); the project owner accepted Gates 1–3 and asked not to mechanically re-design to agency-portfolio templates.
- **Closure-phase actual loading (2026-12-15)**:
  - Main developer: invoked the `awwwards-web-design` Skill tool for this project and read `SKILL.md` (workflow: Brief → Jury lens → Direction → Signature → System → Imagery → Interaction → Build → QA gates → Self-score) before reviewing screenshots.
  - Independent QA Subagent: listed no Skill-tool entry in its context, so it directly read `SKILL.md` and confirmed `references/quality-gates.md` and `references/jury-lens.md` exist (same version/commit); recorded in [QA_REPORT.md](QA_REPORT.md) §6.1.
- **Direction Chosen**: **Archive Index** — light warm-paper archival ground (`#F6F5F1`), crisp hairline borders (`#D8D4C9` / `#8C887E` for >=3:1 interactive controls), vermilion index accent (`#B83A1E`), tabular monospace numbering (`№ 01`–`№ 12`), and real product screenshots as the primary visual subject.

## 2. Live Reference Discovery (Before Implementation)

Five live references were inspected prior to component implementation:
1. `gilhuybrecht.com` — editorial spacing, warm off-white surface rhythm, restrained accent usage.
2. `brand.dropbox.com` — structured index cards and clear typographic hierarchy.
3. `akaru.fr` — numbered index ledger and active state contrast.
4. `topconf-paper-figure-gallery` — figure-first academic specimen framing with provenance captions.
5. `muse-invite-hub.pages.dev` — live AIMetaPhD static web tool layout and status badge clarity.

Applied: warm neutral ground, hairline rules, numbered archive ledger, real-media-first specimen bench, explicit provenance captions; rejected: WebGL scenes, custom cursors, hidden-until-scroll content, external font CDN, and oversized agency-style hero type.

## 3. Design System & Token Summary

| Token | Value | Purpose |
|---|---|---|
| `--ground` | `#F6F5F1` | Primary archival paper surface |
| `--ground-surface` | `#FFFFFF` | Specimen bench & card surface |
| `--ground-alt` | `#EFECE4` | Media header bar & subtle bands |
| `--ink` | `#171716` | Primary text (>=15:1 contrast on `#F6F5F1`) |
| `--ink-muted` | `#4A4842` | Secondary copy (>=7:1 contrast) |
| `--border` | `#D8D4C9` | Structural hairlines |
| `--border-strong` | `#8C887E` | Interactive input/button borders (>=3.3:1 UI contrast) |
| `--accent` | `#B83A1E` | Vermilion index marker & primary action |
| `--font-display` | `"Fraunces Variable", Georgia, serif` | Self-hosted via `@fontsource-variable/fraunces` (zero external CDN) |

## 4. Visual & Accessibility Verification (`S'''` = `d49a26218c4238f363faae7b6d14c1112a9c1cf6`)

- **First-Screen Fold (`1440×900`)**: Specimen Bench tabs 01–03 and both primary/secondary CTAs (`Inspect dossier →`, `Local Run Guide`) fit completely above `y = 900` in both EN (`879 / 879 / 898 px`) and ZH (`831 / 783 / 828 px`).
- **Typography & Tap Targets**: Minimum body/caption size `12px` (`0` nodes under `12px`), `0` interactive targets under `24px`, `0` primary/chip/footer/task targets under `44px`.
- **WCAG 2.2 AA (`axe-core`)**: `0` violations across all 9 audited routes (`/`, `/zh/`, `/directory/`, `/zh/directory/`, `/projects/paperrelay/`, `/projects/shortcutsense/`, `/about/`, `/404.html`, `/zh/404/`).
- **Responsive & Resilience**: `0px` horizontal overflow across `320px`, `360px`, `390px`, `720px`, `1440px`, and WCAG SC 1.4.12 text-spacing stress; full No-JS fallback; live `prefers-reduced-motion` support.
- **Advisory Note (`awwwards-web-design` v1.0.0 SOTD Lens)**: Strict agency-portfolio SOTD rules in `awwwards-web-design` (`Fraunces` display font ban, `60–150px` H1 statement size, single-CTA-only pairing, entrance choreography) were intentionally traded off where they conflicted with the `1440×900` Specimen Bench fold, Archive Index clarity, and `0 KB` runtime JS budget under `reference-driven-web-design`.

## 5. Closure Addendum (2026-12-15, candidate `982a887`)

### 5.1 Context

The 2026-12-07 commit `20a8823` added the 12th entry (Agent Studio) after the 11-project `v0.1.0` gate run. Per the plan, this addendum records the delta design review rather than re-running old-product acceptance and without redesigning the accepted Archive Index system.

### 5.2 Screenshots reviewed individually (full-size, not montages)

| File (relative to repo) | Viewport | Finding |
|---|---|---|
| `evidence/baseline-v0.1.0/home_1440.png` | 1440×900 | Baseline Archive Index home (11-project era; header `Directory (11)`); specimen bench, numbering, real PaperRelay screenshot complete. |
| `evidence/baseline-v0.1.0/directory_1440.png` | 1440×900 | Baseline directory `?task=research-writing`; filter panel and cards aligned, no clipping. |
| `evidence/baseline-v0.1.0/home_390.png` | 390×844 | Baseline mobile home; headline wraps naturally, stacked CTAs, no overflow. |
| `evidence/baseline-v0.1.0/directory_390.png` | 390×844 | Baseline mobile directory; controls stack vertically, adequate touch heights. |
| `qa-evidence-current/agent-studio-detail-1440.png` | 1440×900 | Pre-fix dossier: found DEF-02 (1200×630 promo render cropped ~19% on right in fixed 16:10 `cover` frame). |
| `qa-evidence-current/agent-studio-detail-390.png` | 390×844 | Pre-fix mobile dossier: same right-side crop visible. |
| `qa-evidence-current/home-390-current.png` | 390×844 | 12-project homepage mobile: identical layout to baseline, no regression. |
| `qa-evidence-current/not-found-1440.png` | 1440×900 | 404 page: clear code/title/reset CTA; footer index lists 12 works; no overflow. |
| `evidence/current/home_1440_head.png` | 1440×900 | 12-project home (`Directory (12)`), specimen bench and main/secondary CTAs fully within fold. |
| `evidence/current/directory-search-agent-studio_1440.png` | 1440×900 | Search `Agent Studio` → 1 of 12; found duplicate native + custom clear icons (`×` ×2); fixed by hiding native search cancel icon. |
| `evidence/current/dossier-agent-studio_1440_head.png` | 1440×900 | Post-fix: pill reads **Official Promo Render**; full 1200×630 composition visible, right status bar no longer cropped. |
| `evidence/current/dossier-agent-studio_390_head.png` | 390×844 | Post-fix mobile dossier: labels wrap naturally, CTAs 44px+, no overflow, promo render uncropped. |
| `evidence/current/404_1440.png` | 1440×900 | 12-project 404 with back links. |

### 5.3 Defects fixed in the single main version

| ID | Severity | Issue | Fix in `982a887` | Verification |
|---|---|---|---|---|
| DEF-01 | Low (content accuracy) | Promo render was labelled `Official Repo Screenshot`; Threads caption said "live workbench". | Added `promo-render` media kind (catalog type + validator + EN/ZH labels `Official Promo Render` / `官方宣传渲染图`), applied to Agent Studio, corrected X/Threads caption wording; added media provenance to `THIRD_PARTY_NOTICES.md`. | Local built EN/ZH dossier shows new pill and caption; after-fix screenshots reviewed full-size; QA re-test recorded in `QA_REPORT.md`. |
| DEF-02 | Medium/low (visual crop) | 1200×630 promo render cropped ~19% on the right by `.media-viewport { aspect-ratio: 16/10 }` + `object-fit: cover`. | `ArchiveMediaFrame` adds `media-frame--contain` for `promo-render`; uses `object-fit: contain`, centered, on `--ground-alt`. Existing 16:10 captures unchanged. | After-fix 1440/390 captures show complete promo composition; QA re-test. |
| (QA UX observation) | Low | Directory search showed browser-native cancel icon plus custom clear button (two `×`). | Hid `::-webkit-search-cancel-button`, `::-webkit-search-decoration`, `::-ms-clear` in `DirectoryExplorer`; custom clear button remains the single affordance. | After-fix capture shows single clear icon; search clear works (1 → 12 results). |

### 5.4 Outcome

The Archive Index direction, type system, palette, spacing, numbering, and interaction model are unchanged. The delta preserves the accepted design and resolves the only visible accuracy/cropping issues found on the 12th entry. No WebGL, sound, or video is used; N/A by design.
