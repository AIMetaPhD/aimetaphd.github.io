import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function formatProjectRow(project, siteUrl) {
  const detailEn = `${siteUrl}/projects/${project.id}/`;
  const primaryUrl = project.source?.url || project.ctas?.primary?.url;
  const displayName = project.repoName && project.name.en !== project.repoName
    ? `${project.name.en}`
    : project.name.en;
  const releaseBadge = project.release?.tag && project.release?.url && project.stage === 'released'
    ? ` (${project.release.tag})`
    : '';
  const en = project.shortSummary.en.replace(/\|/g, '\\|');
  const zh = project.shortSummary.zh.replace(/\|/g, '\\|');
  return `| ${project.emoji || '•'} | [${displayName}](${primaryUrl})${releaseBadge} | ${en}<br>${zh}<br>[Gallery Dossier](${detailEn}) |`;
}

export function generateProfileSnippet(rootDir = ROOT) {
  const catalog = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'data', 'catalog.json'), 'utf-8'));
  const siteConfig = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'config', 'site.config.json'), 'utf-8'));
  const siteUrl = siteConfig.links.siteUrl.replace(/\/$/, '');
  const galleryRepoUrl = siteConfig.links.repoUrl;

  const peopleProjects = catalog.projects.filter((p) => p.profileSection === 'for-people');
  const builderProjects = catalog.projects.filter((p) => p.profileSection === 'for-builders');

  const lines = [
    `<!-- PRODUCT_GALLERY_START -->`,
    `### 🗂️ [AIMetaPhD Product Gallery](${siteUrl}/) · [Source](${galleryRepoUrl})`,
    ``,
    `Browse all **${catalog.projects.length} verified public tools, templates, and archives** by task, run mode, and honest maturity stage in the interactive web gallery (EN / 中文): **${siteUrl}/**`,
    ``,
    `按任务、运行方式与真实发布阶段浏览全部 **${catalog.projects.length} 个公开项目**：**[${siteUrl}/](${siteUrl}/)**`,
    ``,
    `| | | for people |`,
    `|---|---|---|`,
    ...peopleProjects.map((p) => formatProjectRow(p, siteUrl)),
    ``,
    `| | | for builders |`,
    `|---|---|---|`,
    `| 🗂️ | [AIMetaPhD Product Gallery](${galleryRepoUrl}) | Bilingual Archive Index showcase and Local Web APP for discovering AIMetaPhD's public tools, demos, and templates by task and verified maturity stage.<br>面向公开作品的本地优先 Web 应用与 GitHub Pages 展示站：按任务、运行方式与真实阶段检索项目（[Live](${siteUrl}/)）。 |`,
    ...builderProjects.map((p) => formatProjectRow(p, siteUrl)),
    `<!-- PRODUCT_GALLERY_END -->`,
  ];

  return lines.join('\n') + '\n';
}

export function applySnippetToReadme(existingReadme, snippet) {
  const startMarker = '<!-- PRODUCT_GALLERY_START -->';
  const endMarker = '<!-- PRODUCT_GALLERY_END -->';

  if (existingReadme.includes(startMarker) && existingReadme.includes(endMarker)) {
    const startIdx = existingReadme.indexOf(startMarker);
    const endIdx = existingReadme.indexOf(endMarker) + endMarker.length;
    return existingReadme.slice(0, startIdx) + snippet.trimEnd() + existingReadme.slice(endIdx);
  }

  // First-time targeted replacement of the two legacy tables (`| | | for people |` through the end of the builders table)
  const peopleIdx = existingReadme.indexOf('| | | for people |');
  const quoteAnchor = existingReadme.indexOf('> From AI ideas to useful things');
  if (peopleIdx === -1 || quoteAnchor === -1 || quoteAnchor <= peopleIdx) {
    throw new Error('Could not locate expected target tables in Profile README without disturbing unrelated content.');
  }
  const before = existingReadme.slice(0, peopleIdx).trimEnd();
  const after = existingReadme.slice(quoteAnchor).trimStart();
  return `${before}\n\n${snippet.trimEnd()}\n\n${after}`;
}

if (process.argv[1] === __filename) {
  const args = process.argv.slice(2);
  const snippet = generateProfileSnippet();

  const outIdx = args.indexOf('--out');
  const applyIdx = args.indexOf('--apply');

  if (outIdx !== -1 && args[outIdx + 1]) {
    const outPath = path.resolve(args[outIdx + 1]);
    fs.writeFileSync(outPath, snippet, 'utf-8');
    console.log(`Generated Profile README snippet at ${outPath}`);
  }

  if (applyIdx !== -1 && args[applyIdx + 1]) {
    const targetPath = path.resolve(args[applyIdx + 1]);
    const current = fs.readFileSync(targetPath, 'utf-8');
    const updated = applySnippetToReadme(current, snippet);
    fs.writeFileSync(targetPath, updated, 'utf-8');
    console.log(`Updated Profile README target at ${targetPath}`);
  }

  if (outIdx === -1 && applyIdx === -1) {
    process.stdout.write(snippet);
  }
}
