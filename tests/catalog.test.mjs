import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCatalog } from '../scripts/validate-catalog.mjs';
import { generateProfileSnippet, applySnippetToReadme } from '../scripts/generate-profile-snippet.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'catalog.json'), 'utf-8'));

function filterProjectsForTest(projects, { query = '', task = 'all', mode = 'all', stage = 'all' } = {}) {
  const q = query.trim().toLowerCase();
  return projects.filter((project) => {
    if (task !== 'all' && !project.tasks.includes(task)) return false;
    if (mode !== 'all' && project.runMode !== mode) return false;
    if (stage !== 'all' && project.stage !== stage) return false;
    if (!q) return true;
    const corpus = [
      project.id,
      project.repoName || '',
      project.name.en,
      project.name.zh,
      project.shortSummary.en,
      project.shortSummary.zh,
      ...project.stack,
      ...project.tags,
    ]
      .join(' ')
      .toLowerCase();
    return corpus.includes(q);
  });
}

test('catalog passes strict schema, link, media, and privacy validation', () => {
  const errors = validateCatalog(ROOT);
  assert.deepEqual(errors, []);
});

test('combined task, runMode, stage, and keyword filters handle matches and empty states', () => {
  const tokenMatches = filterProjectsForTest(catalog.projects, {
    task: 'ai-efficiency',
    mode: 'local-service',
    query: 'token',
  });
  assert.equal(tokenMatches.length, 1);
  assert.equal(tokenMatches[0].id, 'antigravity-token-dashboard');

  const latexMatches = filterProjectsForTest(catalog.projects, {
    task: 'research-writing',
    query: 'latex',
  });
  assert.ok(latexMatches.length >= 2);

  const emptyMatches = filterProjectsForTest(catalog.projects, {
    task: 'community-learning',
    mode: 'docker-stack',
  });
  assert.equal(emptyMatches.length, 0);
});

test('featured works have strict 1..3 ordering and local verified screenshots', () => {
  const featured = catalog.projects
    .filter((p) => typeof p.featuredOrder === 'number')
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
  assert.deepEqual(
    featured.map((p) => p.featuredOrder),
    [1, 2, 3]
  );
  for (const item of featured) {
    assert.ok(item.media?.src, `${item.id} must have verified local media`);
  }
});

test('ShortcutSense has no fabricated installer download CTA when release assets are empty', () => {
  const shortcut = catalog.projects.find((p) => p.id === 'shortcutsense');
  assert.ok(shortcut);
  assert.equal(shortcut.release.hasDownloadableArchive, false);
  const allCtas = [shortcut.ctas.primary, ...shortcut.ctas.secondary];
  assert.equal(
    allCtas.some((c) => c.kind === 'download-source-zip'),
    false
  );
});

test('profile README generator reflects catalog count and preserves unrelated sections', () => {
  const snippet = generateProfileSnippet(ROOT);
  assert.ok(snippet.includes(`**${catalog.projects.length}`));
  assert.ok(snippet.includes('https://aimetaphd.github.io/'));
  assert.ok(!/C:\\Users\\/i.test(snippet));

  const sampleReadme = [
    'Intro paragraph kept intact.',
    '',
    '| | | for people |',
    '|---|---|---|',
    '| old | old | old |',
    '',
    '| | | for builders |',
    '|---|---|---|',
    '| old2 | old2 | old2 |',
    '',
    '> From AI ideas to useful things | 把 AI 想法做成有用的东西',
    '',
    'Footer kept intact.',
  ].join('\n');

  const updated = applySnippetToReadme(sampleReadme, snippet);
  assert.ok(updated.startsWith('Intro paragraph kept intact.'));
  assert.ok(updated.includes('Footer kept intact.'));
  assert.ok(updated.includes('<!-- PRODUCT_GALLERY_START -->'));
  assert.ok(!updated.includes('| old | old | old |'));
});
