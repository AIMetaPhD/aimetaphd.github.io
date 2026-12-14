import catalogData from '../data/catalog.json';
import siteConfigData from '../config/site.config.json';

export type Locale = 'en' | 'zh';

export interface LocalizedText {
  en: string;
  zh: string;
}

export interface TaskDef {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
}

export interface OptionDef {
  id: string;
  label: LocalizedText;
}

export interface CtaLink {
  kind: 'open-website' | 'local-guide' | 'download-source-zip' | 'view-source' | 'use-template' | 'browse-repo';
  label: LocalizedText;
  url: string;
}

export interface MediaGalleryItem {
  src: string;
  width: number;
  height: number;
  alt: LocalizedText;
  caption: LocalizedText;
}

export interface ProjectMedia {
  kind: 'official-screenshot' | 'promo-render' | 'runtime-screenshot-synthetic' | 'live-capture' | 'text-dossier';
  src: string | null;
  width: number | null;
  height: number | null;
  gallery?: MediaGalleryItem[];
  alt: LocalizedText;
  caption: LocalizedText;
  attribution: string;
  license: string;
}

export interface Project {
  id: string;
  archiveNumber: string;
  name: LocalizedText;
  repoName: string | null;
  emoji: string;
  profileSection: 'for-people' | 'for-builders';
  featuredOrder: number | null;
  tasks: string[];
  artifactType: 'local-web-app' | 'template' | 'native-app' | 'demo' | 'reference-list' | 'online-service';
  runMode: 'local-service' | 'docker-stack' | 'template-cli' | 'macos-build' | 'online-web' | 'docs-reference';
  stage: 'released' | 'candidate' | 'pre-release' | 'tag-only' | 'public-no-release' | 'live-site' | 'archived' | 'reference';
  shortSummary: LocalizedText;
  problem: LocalizedText;
  audience: LocalizedText;
  whatItDoes: LocalizedText;
  stageNote: LocalizedText;
  platformRequirements: LocalizedText;
  knownLimits: LocalizedText;
  stack: string[];
  runCommand: string | null;
  defaultPort: number | null;
  license: {
    spdx: string;
    note: LocalizedText;
  };
  source: {
    url: string;
    repo: string | null;
    branch: string | null;
    commitSha: string | null;
    checkedAt: string;
  };
  release: {
    tag: string | null;
    url: string | null;
    hasDownloadableArchive: boolean;
    archiveAssetName: string | null;
    archiveKind: 'source-zip' | 'none';
  };
  ctas: {
    primary: CtaLink;
    secondary: CtaLink[];
  };
  media: ProjectMedia;
  tags: string[];
}

export interface Catalog {
  version: string;
  checkedAt: string;
  sourceReadme: {
    url: string;
    commitSha: string;
  };
  tasks: TaskDef[];
  runModes: OptionDef[];
  stages: OptionDef[];
  projects: Project[];
}

export const catalog: Catalog = catalogData as Catalog;
export const siteConfig = siteConfigData;

export function normalizeBase(baseUrl: string = import.meta.env.BASE_URL || '/'): string {
  const clean = baseUrl.startsWith('/') ? baseUrl : `/${baseUrl}`;
  return clean.endsWith('/') ? clean : `${clean}/`;
}

export function withBase(routePath: string, baseUrl: string = import.meta.env.BASE_URL || '/'): string {
  const base = normalizeBase(baseUrl);
  const rel = routePath.replace(/^\/+/, '');
  return `${base}${rel}`;
}

export function localePrefix(locale: Locale): string {
  return locale === 'zh' ? '/zh/' : '/';
}

export function routeForLocale(locale: Locale, subpath: string = '', baseUrl: string = import.meta.env.BASE_URL || '/'): string {
  const cleanSub = subpath.replace(/^\/+/, '');
  const locPath = locale === 'zh' ? `zh/${cleanSub}` : cleanSub;
  return withBase(locPath, baseUrl);
}

export function switchLocalePath(currentPathname: string, targetLocale: Locale, baseUrl: string = import.meta.env.BASE_URL || '/'): string {
  const base = normalizeBase(baseUrl);
  let rel = currentPathname;
  if (base !== '/' && rel.startsWith(base)) {
    rel = rel.slice(base.length);
  } else {
    rel = rel.replace(/^\/+/, '');
  }
  if (rel === 'zh' || rel.startsWith('zh/')) {
    rel = rel.replace(/^zh\/?/, '');
  }
  if (rel === '404.html' || rel === '404/' || rel === '404') {
    return targetLocale === 'zh' ? withBase('zh/404/', base) : withBase('404.html', base);
  }
  return routeForLocale(targetLocale, rel, base);
}

export function getFeaturedProjects(): Project[] {
  return catalog.projects
    .filter((p) => typeof p.featuredOrder === 'number')
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));
}

export function getProjectBySlug(slug: string): Project | undefined {
  return catalog.projects.find((p) => p.id === slug);
}

export function getTaskLabel(taskId: string, locale: Locale): string {
  return catalog.tasks.find((t) => t.id === taskId)?.label[locale] ?? taskId;
}

export function getRunModeLabel(modeId: string, locale: Locale): string {
  return catalog.runModes.find((m) => m.id === modeId)?.label[locale] ?? modeId;
}

export function getStageLabel(stageId: string, locale: Locale): string {
  return catalog.stages.find((s) => s.id === stageId)?.label[locale] ?? stageId;
}

export interface FilterCriteria {
  query?: string;
  task?: string;
  mode?: string;
  stage?: string;
}

export function filterProjects(projects: Project[], criteria: FilterCriteria = {}): Project[] {
  const q = (criteria.query || '').trim().toLowerCase();
  const task = criteria.task && criteria.task !== 'all' ? criteria.task : '';
  const mode = criteria.mode && criteria.mode !== 'all' ? criteria.mode : '';
  const stage = criteria.stage && criteria.stage !== 'all' ? criteria.stage : '';

  return projects.filter((project) => {
    if (task && !project.tasks.includes(task)) return false;
    if (mode && project.runMode !== mode) return false;
    if (stage && project.stage !== stage) return false;
    if (!q) return true;

    const haystack = [
      project.id,
      project.archiveNumber,
      project.repoName || '',
      project.name.en,
      project.name.zh,
      project.shortSummary.en,
      project.shortSummary.zh,
      project.problem.en,
      project.problem.zh,
      project.whatItDoes.en,
      project.whatItDoes.zh,
      ...project.stack,
      ...project.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}
