# Evidence Index

Public-safe, reproducible evidence for the AIMetaPhD Product Gallery v0.1.1 closure (2026-12-15). No local absolute paths, account names, or private-project data are stored here.

| Path | Produced by | What it proves |
|---|---|---|
| `evidence/baseline-v0.1.0/` | Original 2026-11 v0.1.0 QA (previously only on the `qa-evidence` branch) | Baseline 1440×900 / 390×844 screenshots of the 11-project release (`home`, `directory`). Header shows `Directory (11)`. |
| `evidence/current/` | Main developer, Playwright Chromium against the built site of candidate `982a887` | 12-project home, Agent Studio dossier EN/ZH (post-fix), directory search (`Agent Studio` → 1 of 12, single clear icon), task filter (`agent-collab` → 5), 404, 390×844 mobile captures, and `local_browser_report.json` (cards, URLs, overflow 0px, console errors 0, failed requests 0). |
| `qa-evidence-current/` | Independent QA Subagent | Pre-fix 12-project captures documenting DEF-01/DEF-02 (`agent-studio-detail-1440.png`, `agent-studio-detail-390.png`, `home-390-current.png`, `not-found-1440.png`), `browser-check.json`, `online-check.json`, plus post-fix spot-check captures (`after-fix-*.png`) and the re-test record appended in `QA_REPORT.md`. |
| `QA_REPORT.md` | Independent QA Subagent | Gate 1–4 conclusions, defect log, re-test, online anonymous check, NOT RUN/BLOCKED boundaries. |

Version mapping: Release `v0.1.0` → `1596b5a` (11 projects); `20a8823` adds Agent Studio (12 projects, delta QA candidate); `982a887` fixes DEF-01/DEF-02 and is the v0.1.1 application source; the docs/evidence commit follows it without changing application code.
