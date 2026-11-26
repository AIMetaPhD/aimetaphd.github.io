# AIMetaPhD Product Gallery

Archive Index showcase and **Local Web APP** for AIMetaPhD's verified public tools, agent workflows, research templates, and archived demos.

- **Live site**: https://aimetaphd.github.io/
- **Repository**: https://github.com/AIMetaPhD/aimetaphd.github.io
- **Profile hub**: https://github.com/AIMetaPhD/AIMetaPhD

Built with static **Astro + TypeScript** and zero external runtime CDN dependencies. The exact same codebase and build output serve both the local static web application (`http://127.0.0.1:4321`) and GitHub Pages.

## Local Web APP Quick Start

Prerequisites: **Node.js >= 22.12.0** and **npm**.

```bash
git clone https://github.com/AIMetaPhD/aimetaphd.github.io.git
cd aimetaphd.github.io
npm ci
npm run build
npm start
```

Open **http://127.0.0.1:4321** in your browser. Once built, browsing, search, multi-facet filtering, bilingual views (`/zh/`), project dossiers, and screenshots operate without internet access (opening external repository or live-site links still requires internet).

### Port Already in Use?

If port `4321` is occupied on your machine, start on another port:

```bash
npm start -- --port 4322
```

## Single Source of Truth (`src/data/catalog.json`)

Every page, dossier, task counter, and Profile README candidate block is generated from one validated file:

- `src/data/catalog.json` — single content source (tasks, run modes, maturity stages, source commit SHAs, licenses, verified screenshots/media).
- `src/config/site.config.json` — brand name, site URL, base path, and repository links.

Validate the catalog and run all checks:

```bash
npm run check
```

Generate the Profile README candidate block from `catalog.json` (one-way generation; does not touch unrelated sections):

```bash
npm run profile:generate
```

## Fork & Subpath Deployment

To adapt this gallery for your own projects:

1. Edit `src/config/site.config.json` (`brand`, `links.siteUrl`, `links.basePath`, `links.repoUrl`).
2. Replace `src/data/catalog.json` and add local `.webp`/`.png` screenshots under `public/media/`.
3. Run `npm run validate:catalog` and `npm run build`.

If deploying to a GitHub Pages **project subpath** (e.g. `https://<user>.github.io/<repo>/`) instead of a root user site:

```bash
SITE_URL=https://<user>.github.io BASE_PATH=/<repo>/ npm run build
BASE_PATH=/<repo>/ npm start
```

## Verification

Run the automated verification suite (schema validation, ESLint, `astro check` + `tsc`, `node --test`, root & subpath builds, and Playwright Firefox end-to-end checks):

```bash
python test_verify.py
```

## License & Attribution

- Gallery source code: **MIT License** ([LICENSE](LICENSE)).
- Self-hosted display font (`Fraunces Variable`), third-party tools, and project screenshots retain their original licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
