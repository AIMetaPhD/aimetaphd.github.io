import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const VALID_ARTIFACT_TYPES = new Set([
  'local-web-app',
  'template',
  'native-app',
  'demo',
  'reference-list',
  'online-service',
]);

const VALID_RUN_MODES = new Set([
  'local-service',
  'docker-stack',
  'template-cli',
  'macos-build',
  'online-web',
  'docs-reference',
]);

const VALID_STAGES = new Set([
  'released',
  'candidate',
  'pre-release',
  'tag-only',
  'public-no-release',
  'live-site',
  'archived',
  'reference',
]);

const VALID_CTA_KINDS = new Set([
  'open-website',
  'local-guide',
  'download-source-zip',
  'view-source',
  'use-template',
  'browse-repo',
]);

const VALID_MEDIA_KINDS = new Set([
  'official-screenshot',
  'promo-render',
  'runtime-screenshot-synthetic',
  'live-capture',
  'text-dossier',
]);

const FORBIDDEN_PATTERNS = [
  /C:\\\\?Users\\\\?[A-Za-z0-9_\u4e00-\u9fff.-]+/i,
  /\/Users\/[A-Za-z0-9_.-]+/,
  /\/home\/[A-Za-z0-9_.-]+/,
  /WIN-[A-Z0-9]{6,}/,
  /"visible"\s*:\s*false/i,
];

function fail(errors, msg) {
  errors.push(msg);
}

export function validateCatalog(rootDir = ROOT) {
  const catalogPath = path.join(rootDir, 'src', 'data', 'catalog.json');
  const raw = fs.readFileSync(catalogPath, 'utf-8');
  const errors = [];

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(raw)) {
      fail(errors, `Forbidden private/internal token matched ${pattern} in catalog.json`);
    }
  }

  let catalog;
  try {
    catalog = JSON.parse(raw);
  } catch (err) {
    return [`Invalid JSON in catalog.json: ${err.message}`];
  }

  if (!catalog.version || !catalog.checkedAt || !Array.isArray(catalog.projects)) {
    fail(errors, 'catalog.json must define version, checkedAt, and projects array.');
    return errors;
  }

  const taskIds = new Set((catalog.tasks || []).map((t) => t.id));
  const modeIds = new Set((catalog.runModes || []).map((m) => m.id));
  const stageIds = new Set((catalog.stages || []).map((s) => s.id));

  const seenSlugs = new Set();
  const seenArchiveNumbers = new Set();
  const featuredOrders = new Set();

  for (const project of catalog.projects) {
    const id = project.id;
    if (!id || !/^[a-z0-9-]+$/.test(id)) {
      fail(errors, `Invalid project id: ${String(id)}`);
      continue;
    }
    if (seenSlugs.has(id)) {
      fail(errors, `Duplicate project slug: ${id}`);
    }
    seenSlugs.add(id);

    if (!project.archiveNumber || seenArchiveNumbers.has(project.archiveNumber)) {
      fail(errors, `${id}: missing or duplicate archiveNumber (${project.archiveNumber})`);
    }
    seenArchiveNumbers.add(project.archiveNumber);

    for (const locField of ['name', 'shortSummary', 'problem', 'audience', 'whatItDoes', 'stageNote', 'platformRequirements', 'knownLimits']) {
      if (!project[locField]?.en || !project[locField]?.zh) {
        fail(errors, `${id}: missing bilingual field "${locField}.en" or "${locField}.zh"`);
      }
    }

    if (!Array.isArray(project.tasks) || project.tasks.length === 0) {
      fail(errors, `${id}: must belong to at least one task`);
    } else {
      for (const taskId of project.tasks) {
        if (!taskIds.has(taskId)) {
          fail(errors, `${id}: unknown task "${taskId}"`);
        }
      }
    }

    if (!VALID_ARTIFACT_TYPES.has(project.artifactType)) {
      fail(errors, `${id}: invalid artifactType "${project.artifactType}"`);
    }
    if (!VALID_RUN_MODES.has(project.runMode) || !modeIds.has(project.runMode)) {
      fail(errors, `${id}: invalid runMode "${project.runMode}"`);
    }
    if (!VALID_STAGES.has(project.stage) || !stageIds.has(project.stage)) {
      fail(errors, `${id}: invalid stage "${project.stage}"`);
    }

    if (!project.source?.url?.startsWith('https://') || !project.source?.checkedAt) {
      fail(errors, `${id}: source.url (https://) and source.checkedAt are required`);
    }

    // Release vs download rule
    const rel = project.release || {};
    if (rel.hasDownloadableArchive) {
      if (!rel.archiveAssetName || rel.archiveKind !== 'source-zip') {
        fail(errors, `${id}: downloadable archive must specify archiveAssetName and archiveKind="source-zip"`);
      }
    }

    // Validate CTAs
    const allCtas = [project.ctas?.primary, ...(project.ctas?.secondary || [])].filter(Boolean);
    if (!project.ctas?.primary) {
      fail(errors, `${id}: missing primary CTA`);
    }
    for (const cta of allCtas) {
      if (!VALID_CTA_KINDS.has(cta.kind)) {
        fail(errors, `${id}: invalid CTA kind "${cta.kind}"`);
      }
      if (!cta.url || !cta.url.startsWith('https://')) {
        fail(errors, `${id}: CTA "${cta.kind}" must have a real https:// URL`);
      }
      if (!cta.label?.en || !cta.label?.zh) {
        fail(errors, `${id}: CTA "${cta.kind}" missing bilingual label`);
      }
      if (cta.kind === 'download-source-zip') {
        if (!rel.hasDownloadableArchive) {
          fail(errors, `${id}: download-source-zip CTA cannot exist when release.hasDownloadableArchive is false`);
        }
        const joinedLabel = `${cta.label.en} ${cta.label.zh}`.toLowerCase();
        if (joinedLabel.includes('installer') || joinedLabel.includes('安装包')) {
          fail(errors, `${id}: source archive CTA must not be labeled as an installer/安装包`);
        }
      }
      if (cta.kind === 'open-website' && project.artifactType !== 'online-service') {
        fail(errors, `${id}: open-website CTA reserved for online-service entries`);
      }
    }

    // Validate Media
    const media = project.media;
    if (!media || !VALID_MEDIA_KINDS.has(media.kind)) {
      fail(errors, `${id}: invalid media.kind "${media?.kind}"`);
    } else if (media.src) {
      if (!media.src.startsWith('/media/')) {
        fail(errors, `${id}: local media.src must reside under /media/ (got ${media.src})`);
      }
      const diskPath = path.join(rootDir, 'public', media.src.replace(/^\//, ''));
      if (!fs.existsSync(diskPath)) {
        fail(errors, `${id}: referenced media file does not exist on disk: ${diskPath}`);
      }
      if (!media.width || !media.height) {
        fail(errors, `${id}: media with src must declare explicit width and height`);
      }
      for (const extra of media.gallery || []) {
        const extraDisk = path.join(rootDir, 'public', extra.src.replace(/^\//, ''));
        if (!fs.existsSync(extraDisk)) {
          fail(errors, `${id}: referenced gallery media missing on disk: ${extraDisk}`);
        }
      }
    }

    if (project.featuredOrder !== null && project.featuredOrder !== undefined) {
      if (!Number.isInteger(project.featuredOrder) || project.featuredOrder < 1) {
        fail(errors, `${id}: featuredOrder must be a positive integer or null`);
      }
      if (featuredOrders.has(project.featuredOrder)) {
        fail(errors, `${id}: duplicate featuredOrder ${project.featuredOrder}`);
      }
      featuredOrders.add(project.featuredOrder);
      if (!media?.src) {
        fail(errors, `${id}: featured project must have real verified media (media.src !== null)`);
      }
    }
  }

  // Scan src/ and public/ for forbidden leaked terms
  for (const folder of ['src', 'public']) {
    const baseDir = path.join(rootDir, folder);
    if (!fs.existsSync(baseDir)) continue;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(astro|ts|js|mjs|json|css|md|svg|html)$/i.test(entry.name)) {
          const text = fs.readFileSync(full, 'utf-8');
          for (const pat of FORBIDDEN_PATTERNS) {
            if (pat.test(text)) {
              fail(errors, `Forbidden private/internal reference (${pat}) found in ${path.relative(rootDir, full)}`);
            }
          }
        }
      }
    };
    walk(baseDir);
  }

  return errors;
}

if (process.argv[1] === __filename) {
  const errors = validateCatalog();
  if (errors.length > 0) {
    console.error('Catalog validation FAILED:');
    for (const err of errors) {
      console.error(' -', err);
    }
    process.exit(1);
  }
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'catalog.json'), 'utf-8'));
  console.log(`Catalog validation PASSED (${catalog.projects.length} public works verified, checkedAt=${catalog.checkedAt}).`);
}
