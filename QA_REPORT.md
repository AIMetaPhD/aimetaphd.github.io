# AIMetaPhD Product Gallery — 增量 QA 验收报告（当前 HEAD `20a8823`）

> 独立 QA 报告（可公开安全版）。本报告不包含本机绝对路径、用户名、私有项目名或未公开内部信息。
> 结论只针对明确候选源码，是增量验收，不替代 `v0.1.0`（`1596b5a`）已通过的全量回归。
> **最新候选：`main` HEAD `982a887521cb030e20304b83533b303134689182`（2026-12-15 复测，DEF-01 / DEF-02 已修复关闭）。** 第 1–6、8–10 节保留第一轮（`20a8823`）记录；第 0 节为第二轮复测记录，最终结论以第 0 节与第 10 节"最终结论（候选 `982a887`）"为准。

## 0. 复测记录（候选 `982a887`，2026-12-15）

- **修复提交**：`982a887521cb030e20304b83533b303134689182` — "fix: label promo renders accurately and show them uncropped (DEF-01, DEF-02)"（2026-12-15T01:54:18+08:00）。Pages 最新 deployment `sha=982a887521cb…`，`created_at=2026-12-14T17:54:47Z`（已上线）。
- **改动范围（6 文件，+27/-4）**：`scripts/validate-catalog.mjs`（新增 `promo-render` kind）、`src/components/ArchiveMediaFrame.astro`（`media-frame--contain` + `object-fit: contain`）、`src/components/DirectoryExplorer.astro`（隐藏原生 search cancel 图标）、`src/data/catalog.json`（Agent Studio `media.kind = promo-render`；X 横版副图 caption 改为 promotional render 措辞）、`src/lib/catalog.ts`、`src/lib/i18n.ts`（EN `Official Promo Render` / ZH `官方宣传渲染图`）。
- **复测范围**：更新既有干净克隆到 `982a887`（`git rev-parse HEAD` 实测一致）；`npm ci`（exit 0）→ `npm run check`（exit 0：catalog 12 项、eslint、astro check 29 files 0 errors/warnings/hints、node --test 5/5、build 32 页）→ `python test_verify.py`（exit 0，`ALL VERIFICATION CHECKS PASSED.`，含子路径构建、12 EN/ZH 详情 HTTP 200、404、Playwright Firefox 交互、No-JS、390/320 零溢出）；独立 Playwright Chromium 针对性复验（`qa-evidence-current/after-fix-browser-check.json`）；本地重新截取并逐张查看 `after-fix-agent-studio-detail-1440.png`（1440×900）与 `after-fix-agent-studio-detail-390.png`（390×844）；线上匿名 curl 复查（`qa-evidence-current/online-check-after-fix.json`）。旧 `v0.1.0` 全量回归、Agent Studio 产品仓库自身测试、性能 lab/axe 仍为 NOT RUN（未重跑，不伪造）。

| Gate | 候选 `20a8823`（首轮） | 候选 `982a887`（复测） | 复测证据 |
|---|---|---|---|
| Gate 1 — Code Quality | PASS | **PASS** | 干净副本 `npm ci` exit 0；`npm run check` exit 0（validate 12 项 / eslint / astro check 0 errors / 5 tests / 32 页）；事实核查结论不变（Release/Tag 仍为 0，`public-no-release` 正确） |
| Gate 2 — Functional Correctness | PASS | **PASS** | `python test_verify.py` exit 0 `ALL VERIFICATION CHECKS PASSED.`；Chromium：目录搜索 `Agent Studio` 1 条，自定义清除按钮仅 1 个且可见，点击后输入清空、恢复 12 卡；320px Agent Studio 详情 EN/ZH 溢出仍为 0 |
| Gate 3 — Product Acceptance | PASS（附 DEF-01） | **PASS（DEF-01 CLOSED）** | EN 详情胶囊标签 `Official Promo Render`、ZH `官方宣传渲染图`；线上匿名 curl 实测两页均含新标签且不再含 `Official Repo Screenshot`/`仓库公开截图`；不再有 `live workbench` 表述 |
| Gate 4 — Design & 审图 | PASS（附 DEF-02） | **PASS（DEF-02 CLOSED）** | 1440 与 390 新截图逐张查看：1200×630 宣传图完整显示，右侧状态栏 `DRAFT / DEPLOYED / VERIFIED`、右栏文案与底部 `github.com/AIMetaPhD/agent-studio-oss V0.1.0` 均完整无裁切；`getComputedStyle(img).objectFit = "contain"`，图自然尺寸 1200×630、容器 1238×774、上下以 `--ground-alt` 留边，视觉与 Archive Index 一致 |

### DEF-01 复测：**CLOSED**
- `/projects/agent-studio/` 主图标签实测 = `Official Promo Render`；`/zh/projects/agent-studio/` = `官方宣传渲染图`（Chromium DOM 与线上 curl 双证）。
- 线上首页/目录页仍出现 `Official Repo Screenshot` 是 PaperRelay / PaperFamiliar 等既有真实仓库截图的正常标签，与 Agent Studio 无关。
- X 横版副图 caption 已改为 "headline above the Agent Studio workbench UI (promotional render)" / "…（官方宣传渲染图）"。
- **观察（非缺陷）**：`ProjectDossier.astro` 只渲染 `gallery.slice(1)`，因此详情页实际显示的 Threads 副图 caption 为 "Portrait 4:5 promo for Threads." / "Threads 4:5 竖版宣传图。"（未改，措辞已是 promo/宣传图，且主 caption 已写明 "Official promotional render… Threads 1080×1350 variant"）；被修改的 X 横版 caption 当前不在详情页直接渲染。无事实误导，不构成新缺陷。

### DEF-02 复测：**CLOSED**
- `ArchiveMediaFrame` 对 `promo-render` 应用 `object-fit: contain; object-position: center`，容器背景 `--ground-alt`。
- 1440×900 截图：宣传图完整呈现（含右侧状态栏与右栏全文），无右侧裁切；390×844 截图：缩略图完整，无裁切；320px 详情 EN/ZH 横向溢出 = 0。
- 搜索框副产修复复测：输入 `Agent Studio` 后输入框视觉上仅 1 个 ×（`after-fix-search-clear-1440.png`），`[data-clear-search]` 计数 1、可见，点击后 input 值为空且可见卡片恢复 12 条。

### 复测中新发现的问题
- **无新缺陷**。观察项：① Threads 副图 caption 未采用 "promotional render" 字面措辞（语义仍为 promo/宣传图，见上）；② DEF-01 观察项（两张 promo PNG 未出现在 `agent-studio-oss` pinned 树中）未变化，仍建议补素材来源链接；③ 检查时点 `AIMetaPhD/AIMetaPhD` Profile README 已同步到 12 项（HEAD `463b2273e00533c54c1fb4969b59cbf188d6f22e`，2026-12-14T17:31:40Z，"docs: sync Product Gallery block to 12 projects (add Agent Studio)"，含 Agent Studio 行与 `/projects/agent-studio/` 链接），第 8 节"漂移"状态已解除；Release `v0.1.0` 仍指向旧提交 `1596b5a`（11 项），版本对齐仍待后续发版。

### 线上匿名复查（复测，`online-check-after-fix.json`）
- `https://aimetaphd.github.io/` 200、`/zh/` 200、`/directory/` 200、`/projects/agent-studio/` 200（含 `Official Promo Render`、`Official promotional render`、`Public Source · No Release`、`#quick-start`，无旧 pill）、`/zh/projects/agent-studio/` 200（含 `官方宣传渲染图`、`暂无 Release`，无旧 pill）、`/media/agent-studio-promo-x.png` 200、`/404.html` 200、不存在路径 **404**；目录页 HTML 含隐藏原生搜索取消图标的 CSS（`::-webkit-search-cancel-button`）。

## 1. 候选版本与执行环境

| 项目 | 实际值 |
|---|---|
| 候选源码 | `AIMetaPhD/aimetaphd.github.io` `main` HEAD `20a8823d204def60d23712e56fdfd1a0f47f3e0e`（"feat: add Agent Studio to the product catalogue"，2026-12-07T13:04:24Z） |
| 上一版本 / Release 基线 | `1596b5ad2124f07ad2bbfc2de22268565042715f` = Release `v0.1.0` 指向提交（11 个项目，早于 Agent Studio） |
| 干净副本 | 从 `https://github.com/AIMetaPhD/aimetaphd.github.io.git` 全新 `git clone` 到临时目录，`git rev-parse HEAD` 实测等于 `20a8823d…`，工作树干净 |
| 线上 Pages 部署 | GitHub deployment `github-pages`，`sha=20a8823d204def60d23712e56fdfd1a0f47f3e0e`，`created_at=2026-12-07T13:05:19Z` |
| QA 执行日期 | 2026-12-15（UTC+8） |
| 环境 | Windows 11，Node.js `v24.12.0`，npm `11.6.2`，Python `3.13.9`，git `2.55.0.windows.4`，gh `2.89.0`；Playwright Firefox（`test_verify.py`）与 Playwright Chromium（独立 QA 脚本）均可用 |

### 实际执行的命令与退出码（均由本 QA 亲自运行）

| 步骤 | 位置 | 命令 | 退出码 | 关键输出 |
|---|---|---|---|---|
| 干净克隆 | 临时目录 | `git clone https://github.com/AIMetaPhD/aimetaphd.github.io.git` | 0 | HEAD 与候选一致 `20a8823d…` |
| 安装依赖 | 干净副本 | `npm ci` | 0 | `added 393 packages … in 17s`；npm audit 提示 `6 vulnerabilities (1 low, 4 moderate, 1 critical)`（未自动修复） |
| 全量检查 | 干净副本 | `npm run check` | 0 | 见下 5 项全部通过 |
| ├ catalog 校验 | 干净副本 | `node scripts/validate-catalog.mjs` | 0 | `Catalog validation PASSED (12 public works verified, checkedAt=2026-12-07).` |
| ├ ESLint | 干净副本 | `eslint .` | 0 | 无报错输出 |
| ├ 类型检查 | 干净副本 | `node scripts/run-astro.mjs check && tsc --noEmit` | 0 | Astro `Result (29 files): 0 errors, 0 warnings, 0 hints` |
| ├ 单元测试 | 干净副本 | `node --test tests/*.test.mjs` | 0 | `tests 5 / pass 5 / fail 0` |
| └ 静态构建 | 干净副本 | `npm run build` | 0 | `32 page(s) built`，含 `/projects/agent-studio/`、`/zh/projects/agent-studio/`、`sitemap-index.xml` |
| 端到端验收套件 | 干净副本 | `python test_verify.py` | 0 | 子路径构建 `/subpath-preview/` 通过；`HTTP routes & 404 verified across 12 EN/ZH dossiers`；`Playwright Firefox desktop interactive checks`；`No-JS progressive enhancement check`；`Mobile 390px and 320px zero horizontal overflow checks`；`ALL VERIFICATION CHECKS PASSED.` |
| Profile 片段生成 | 干净副本 | `npm run profile:generate` | 0 | 输出 `**12 verified public tools…**` / `**12 个公开项目**`，包含 Agent Studio（№ 12）条目与 `/projects/agent-studio/` 链接 |
| 本地 Chromium 实操 | 本地干净副本构建产物（临时端口静态服务） | 独立 Playwright Chromium 脚本（`qa-evidence-current/browser-check.json`） | 0 | 见 Gate 2 表 |
| 线上匿名复查 | 公网 | 无认证 `curl`（`qa-evidence-current/online-check.json`） | 0 | 见第 6 节 |

> 说明：本 QA 未修改产品源码，未 commit / push / 创建 Release。本报告与 `qa-evidence-current/` 之外未新增文件。工作树中其他未提交变更（非本 QA 产生）未纳入本次判定。

---

## 2. Gate 1 — Code Quality（当前 HEAD 干净副本）：**PASS**

| 预期 | 实际 | 证据 | 结果 |
|---|---|---|---|
| 干净克隆可复现安装与构建 | `git clone` → `npm ci`（exit 0）→ `npm run check`（exit 0） | 第 1 节命令表 | PASS |
| catalog 校验通过且为 12 个公开项目 | `Catalog validation PASSED (12 public works verified, checkedAt=2026-12-07).` | 同上 | PASS |
| lint / 类型检查 / 单测 / build 全通过 | eslint 0；astro check 29 files 0 errors/warnings/hints；node --test 5/5；32 页构建 | 同上 | PASS |
| 新条目事实一致、未升级成熟度 | 见第 3 节事实核查表；`stage=public-no-release`，`release.tag=null`，无下载/安装包按钮 | GitHub API 实测（公开） | PASS |
| 无私有/内部信息泄露 | `validate-catalog.mjs` 的禁止模式扫描通过；Catalog 中 Agent Studio 仅引用公开仓库、公开提交与宣传图；`validateAt` 检查无命中 | 同上 | PASS |

**备注（非缺陷）**：`npm ci` 的 npm audit 报告 6 个依赖告警（1 low / 4 moderate / 1 critical），属上游依赖审计信息，未影响构建与测试；建议另行排期处理，不在本次增量范围。

---

## 3. Agent Studio 事实核查表（来源：`https://github.com/AIMetaPhD/agent-studio-oss`，本 QA 用 `gh api` 实测）

| 核查项 | Catalog 声明 | 实测（2026-12-15） | 结论 |
|---|---|---|---|
| 仓库公开 | `AIMetaPhD/agent-studio-oss` | `private: false`、`archived: false`、`default_branch: main`，HTTPS 可匿名访问 | 一致 |
| 许可证 | MIT | GitHub API `license.spdx_id = MIT`；README 结尾 `License: MIT`；仓库根目录有 `LICENSE` / `THIRD_PARTY_NOTICES.md` | 一致 |
| 固定提交 | `61cce6f2c6c2eddcd66e4ea8b3dba5ebe8583eec` | 提交存在：2026-12-07T12:15:51Z，消息 `Agent Studio v0.1.0: local-first native capability workbench` | 一致 |
| 分支当前位置 | branch `main` | 检查时 `main` HEAD 为 `015a94366c9628ffa4bc9f0c4e024898204761d3`（2026-12-07T13:08:35Z，`docs: add workbench hero image to README`），比 pin 晚 1 个文档提交 | 可接受（已 pin，未跟随漂移）；作为维护提示记录 |
| 运行命令 | `npm install && npm run build && npm start` | pinned README `## Quick start` 逐字给出 `npm install` / `npm run build` / `npm start`；`package.json` 0.1.0 的 `build`/`start` 脚本一致 | 一致 |
| 默认端口 | `4317` | README：`Open http://127.0.0.1:4317`，且注明服务仅绑定 127.0.0.1 | 一致 |
| 平台要求 | Node.js 24+、npm、至少一个 Claude Code / Codex / Gemini CLI | README `Requirements: Node.js 24+ (tested on 24.12), npm, and at least one of the target CLIs on PATH` | 一致 |
| Release / Tag | `release.tag=null`，`hasDownloadableArchive=false`，`stage=public-no-release` | GitHub API `releases` 长度 `0`，`tags` 长度 `0`；仓库无 Release 页面 | 一致，阶段标签正确，未把源码状态写成已发布 |
| 阶段说明 | "Public v0.1.0 source (MIT). Verified locally on Windows 11 with Node 24: 65 automated tests, ESLint and a TypeScript strict build pass…" | README 含 `npm run lint` / `typecheck` / `test` / `build` 自测命令与同样的限制说明；描述为作者本机自测，**未**写成本站独立验收通过 | 一致（作者自测未被升级为独立验收）；"65 项测试"未由本 QA 复跑产品仓库测试，见第 8 节未覆盖边界 |
| 已知限制 | Designer 需真实模型无 mock 回退；原生验证取决于 CLI 与登录；Skill 是指令非沙箱；v0.1 不执行自动化/多智能体工作流 | 与 pinned README `## Known limitations` 逐条对应（另 README 提及 Codex 版本兼容与"非无 JS 应用"，未写入 gallery 但不矛盾） | 一致 |
| CTA 主按钮 | EN `Local Run Guide` / ZH `本地运行指南` → `https://github.com/AIMetaPhD/agent-studio-oss#quick-start` | 本地与线上 HTML 实测链接一致；README 存在 `## Quick start` 标题，GitHub 锚点 `#quick-start` 有效 | 一致 |
| CTA 次按钮 | EN `View Source` / ZH `查看源码` → `https://github.com/AIMetaPhD/agent-studio-oss` | 本地与线上 HTML 实测链接一致 | 一致 |
| 媒体说明 | caption/attribution 写明 `Official promotional render of the v0.1.0 UI (X 1200×630)` / `官方宣传渲染图`；同时 `media.kind = "official-screenshot"` | 实际素材确为带大标题的宣传渲染图（1200×630 与 1080×1350），不是工作台原样截图；页面主图上方胶囊标签渲染为 `Official Repo Screenshot` / `仓库公开截图`；画廊副图 caption 写 `headline over the live workbench` / `标题叠在实际工作台界面之上` | **部分不一致 → DEF-01（低）**；宣传渲染图本身已在 caption/attribution 明确说明，未冒充未经说明的截图，但 kind 标签与副图措辞不准确 |
| 素材来源可追溯性 | attribution 称 "Official promotional render of the Agent Studio v0.1.0 workbench UI." | pinned 提交的 `agent-studio-oss` 仓库仅含 `docs/screenshots/agent-studio-workbench.png`；两张 promo PNG 未出现在该仓库 pinned 树中（`main` 后续提交添加的是 workbench hero 图） | 观察项：素材未能在产品仓库 pinned 树中复核，建议补来源链接；不单独定性为缺陷 |

---

## 4. Gate 2 — Functional Correctness（当前 HEAD 增量）：**PASS**

### 4.1 自动化端到端（本 QA 亲自执行）

- 在干净副本运行 `python test_verify.py`，退出码 0，`ALL VERIFICATION CHECKS PASSED.`：
  - catalog / eslint / typecheck / unit / build / `/subpath-preview/` 子路径构建 / 还原根构建全部 `[PASS]`；
  - `HTTP routes & 404 verified across 12 EN/ZH dossiers`；
  - Playwright Firefox 桌面交互（Specimen Bench 选项卡点击与键盘、目录组合筛选、空结果与重置、筛选+滚动进入详情后返回恢复、中英切换、reduced-motion 实时切换、无 console 错误）；
  - No-JS 渐进增强（目录 12 张卡片可见）；
  - 390px 与 320px 零横向溢出（6 核心路由 + 全部 12 个详情路由）。

### 4.2 独立 Playwright Chromium 实操（本 QA 亲自执行，本地干净副本构建产物）

证据文件：`qa-evidence-current/browser-check.json`（原始 JSON）。

| 预期 | 实际 | 结果 |
|---|---|---|
| 首页展示 12 个项目且含 Agent Studio | 页头导航 `Directory (12)`；首页正文含 `Agent Studio`（首页不使用 `data-dir-card` 属性，卡片计数以目录页与无 JS 检查计） | PASS |
| 目录初始 12 条 | `directory_cards_initial = 12` | PASS |
| 目录搜索 `Agent Studio` 命中 1 条（№ 12） | `search_agent_studio_count = 1`，URL `/directory/?q=Agent+Studio`，命中卡片显示 `№ 12 / Public Source · No Release / Local Web APP / Runs on 127.0.0.1 / Agent Studio (agent-studio-oss)` | PASS |
| 切换中文保留搜索词与结果 | URL `/zh/directory/?q=Agent+Studio`，输入框值仍为 `Agent Studio`，可见卡片 `1` 条 | PASS |
| 进入详情（中文） | `/zh/projects/agent-studio/`，H1 `Agent Studio (agent-studio-oss)`；阶段徽标 `公开源码 · 暂无 Release`；其余徽标 `本地 Web 应用` / `本机 127.0.0.1 服务` / `Agent 协作与接续`；主 CTA `本地运行指南 ↗` → `https://github.com/AIMetaPhD/agent-studio-oss#quick-start`；次 CTA `查看源码 ↗` → `https://github.com/AIMetaPhD/agent-studio-oss` | PASS |
| 返回目录保留筛选 | `back_url = /zh/directory/?q=Agent+Studio`，可见卡片 `1` 条 | PASS |
| 404 页可回目录 | `/404.html` 含指向 `/directory/` 的链接（含 `/zh/directory/` 入口） | PASS |
| 320px 零横向溢出 | 8 条路由（含 EN/ZH Agent Studio 详情）`scrollWidth - innerWidth` 均为 `0` | PASS |
| 390px Agent Studio 详情零横向溢出 | `0` | PASS |
| 无 console / page error | `console_errors: []`、`errors: []` | PASS |

**Gate 2 结论：PASS。**

---

## 5. Gate 3 — Product Acceptance（当前 HEAD 增量）：**PASS（附 DEF-01 低严重度内容标注缺陷）**

- **目录/筛选/详情/搜索/中英/返回/404**：见第 4.2 节实测，全部符合预期。
- **新增条目的内容与 CTA 一致性**：见第 3 节事实核查表；运行命令、端口、平台要求、限制、许可、未发布阶段均与公开来源一致；CTA 文案与目标匹配（本地运行指南 → `#quick-start`，查看源码 → 仓库主页）。
- **未把自测升级为独立验收**：stageNote 明确写 "Verified locally on Windows 11 with Node 24…"，属作者本机自测的如实转述；无 "QA passed / independently verified" 表述。
- **宣传渲染图说明**：`caption` 与 `attribution`（EN/ZH）均明确标注为 official promotional render / 官方宣传渲染图，并非未经说明的截图；但 `media.kind` 被标为 `official-screenshot`，导致页面标签显示 `Official Repo Screenshot` / `仓库公开截图`，且画廊副图 caption 写 "headline over the live workbench"，与"宣传渲染图"事实不符 → **DEF-01（低严重度）**，详见第 7 节。
- **单一内容源**：`npm run profile:generate` 输出 12 项且含 Agent Studio（№ 12、Gallery Dossier 链接 `/projects/agent-studio/`），与 catalog 的 12 项一致；catalog 修改无需手改多处模板。

**Gate 3 结论：PASS**（DEF-01 不影响功能与主要事实，但建议修正标注）。

---

## 6. Gate 4 — Design & 逐张审图（实际加载 `awwwards-web-design`）：**PASS（附 DEF-02 中/低严重度视觉裁切缺陷）**

### 6.1 Skill 实际加载记录

- 本环境 Skill 工具列表中没有可直接调用的 `awwwards-web-design` 条目，因此按任务指引直接读取本地文件：
  - `AgentStudio/.claude/skills/awwwards-web-design/SKILL.md` — frontmatter `metadata.version: "1.0.0"`, `author: owenisas`, `homepage: https://github.com/owenisas/awwwards-web-design`, `license: MIT`, "Last updated: 2026-09-25"；上游基线 commit `454614764cab3dac18e6165a5eb3ef067659c2cd`（任务材料给定）。
  - 同目录 `references/quality-gates.md`、`references/jury-lens.md` 存在（已确认文件存在并读取 `SKILL.md` 工作流：Brief → Jury lens → Direction → Signature → System → Imagery → Interaction → Build → QA gates）。
- 按任务要求，未因该 Skill 中面向代理作品集站点的条文（如禁用 Fraunces、超大 H1）与既有 Archive Index 方向冲突而要求重设计；只报告实际影响产品质量/可用性的缺陷。

### 6.2 逐张全尺寸查看的既有截图（来自公开 `qa-evidence` 分支，本 QA 用 curl 下载后逐张查看）

| 截图（公开 URL） | 实际尺寸 | 观察（逐张查看，非拼图） | 结果 |
|---|---|---|---|
| `https://raw.githubusercontent.com/AIMetaPhD/aimetaphd.github.io/qa-evidence/home_1440.png` | 1440×900 | 首页首屏：中性纸面底色、衬线大标题、清晰 Archive Index 层级；Specimen Bench（№ 01 PaperRelay、№ 02 Agent Continuity、№ 03 Antigravity Token Lens）与主/次 CTA 完整位于首屏；右侧真实仓库截图完整、无截断。**注：截图内容为 11 项目时期（页头 `Directory (11)`）的 v0.1.0 状态，非当前 12 项目 HEAD。** | PASS（历史证据） |
| `https://raw.githubusercontent.com/AIMetaPhD/aimetaphd.github.io/qa-evidence/directory_1440.png` | 1440×900 | 目录页 `?task=research-writing`：筛选器、`Showing 4 of 11 verified public works`、两列卡片（№ 01 与 № 05）对齐；编号、真实素材、边框与留白一致，无截断/重叠。同为 11 项目状态。 | PASS（历史证据） |
| `https://raw.githubusercontent.com/AIMetaPhD/aimetaphd.github.io/qa-evidence/home_390.png` | 390×844 | 移动首屏：标题与副文案自然换行，`Browse full directory (11)` 与 `Profile README` 按钮堆叠正确，Specimen Bench 卡片未溢出。同为 11 项目状态。 | PASS（历史证据） |
| `https://raw.githubusercontent.com/AIMetaPhD/aimetaphd.github.io/qa-evidence/directory_390.png` | 390×844 | 移动目录首屏：搜索框、两个下拉、用户任务胶囊纵向排布，触控目标高度足够，无横向溢出。同为 11 项目状态。 | PASS（历史证据） |

### 6.3 当前 HEAD 本地补拍新截图（本 QA 亲自用 Playwright Chromium 截取，存于 `qa-evidence-current/`）

| 文件（相对项目目录） | 视口 | 查看结论 |
|---|---|---|
| `qa-evidence-current/agent-studio-detail-1440.png` | 1440×900 | Archive Index 方向一致（纸面、衬线标题、编号 `№ 12`、徽标、双 CTA 层级清楚）；**发现 DEF-02**：主媒体框内 1200×630 宣传图被固定 16:10 容器 `object-fit: cover` 裁切，右侧约 19% 被截掉（原图右上角 `DRAFT/DEPLOYED/VERIFIED` 状态栏被切，正文行在 "…supported by" 处截断）。 |
| `qa-evidence-current/agent-studio-detail-390.png` | 390×844 | 移动详情首屏：徽标换行自然，按钮并排且高度足够，标题/摘要无截断，无横向溢出；主图同样出现 DEF-02 的右侧裁切（缩略图中右侧面板被切掉）。 |
| `qa-evidence-current/home-390-current.png` | 390×844 | 当前 HEAD 首页移动首屏：`Browse full directory (12)`，布局与既有 `home_390.png` 完全一致，无回归。 |
| `qa-evidence-current/not-found-1440.png` | 1440×900 | 404 页：错误码、标题、说明与回目录按钮清晰；页脚 `Archive Index · 12 public works` 与 12 项跳转表（含 `12 Agent Studio`）完整、无溢出。观察：EN 404 页沿用既有中英双语混排（含中文第三按钮），为旧版既有设计，不属本次增量缺陷。 |

### 6.4 其它 Gate 4 检查项

- 320px 横向溢出：本 QA 用 Chromium 实测 8 条核心路由（含 `/projects/agent-studio/`、`/zh/projects/agent-studio/`）全部为 `0`；`test_verify.py` 另在 Firefox 覆盖 390/320 全部页面，亦通过。
- 截断/溢出/错位/对比度：新项目卡片与详情除 DEF-02 外未发现溢出、错位或对比度问题；阶段徽标 `Public Source · No Release` 为既有琥珀色样式，可读。
- 视觉方向一致性：中性纸面、编号 `№ 12`、真实素材、清晰层级与既有一致；未要求重设计。
- 未使用 WebGL，不适用。

**Gate 4 结论：PASS，附 DEF-02（中/低严重度，建议修复后复核）。**

---

## 7. 缺陷列表

### DEF-01（低严重度，内容准确性 / 标注不一致）
- **复现**：打开 `/projects/agent-studio/` 或 `/zh/projects/agent-studio/`（本地或线上）；主媒体框顶部标签显示 `Official Repo Screenshot` / `仓库公开截图`；下方 caption 同一素材写 `Official promotional render of the v0.1.0 UI` / `官方宣传渲染图`；副图（Threads）caption 写 `headline over the live workbench` / `标题叠在实际工作台界面之上`。
- **原因**：`catalog.json` 中 Agent Studio 的 `media.kind` 设为 `"official-screenshot"`，而 `src/lib/i18n.ts` 将 `official-screenshot` 固定映射为 `Official Repo Screenshot` / `仓库公开截图`；该素材实为带大标题叠字的宣传渲染图，且未出现在 `agent-studio-oss` pinned 提交的仓库树中（仓库仅有 `docs/screenshots/agent-studio-workbench.png`）。
- **影响**：访问者会把宣传渲染图理解为仓库内的原样工作台截图，与 caption 自相矛盾；影响新项目素材的准确表述，不影响功能/导航。
- **最小修复**：为宣传渲染图增加独立 `media.kind`（如 `promo-render`，标签 `Official Promo Render` / `官方宣传渲染图`，同步 `src/lib/catalog.ts` 类型与 `i18n.ts` 标签），或至少将 Agent Studio 归入与 caption 一致的 kind，并把副图 caption 的 "live workbench" 改为 "promotional render"；同时在 caption/attribution 中补充 promo 素材来源链接（如原仓库/发布渠道）。
- **状态（2026-12-15，候选 `982a887` 复测）：CLOSED** — 已新增 `promo-render` kind 与 EN/ZH 标签，Agent Studio 主图标签实测为 `Official Promo Render` / `官方宣传渲染图`；X 横版副图 caption 已改为 promotional render 措辞。素材来源链接仍作为观察项保留（不影响关闭）。

### DEF-02（中/低严重度，视觉裁切）
- **复现**：在 1440×900 或 390×844 打开 `/projects/agent-studio/`（及目录卡片、首页相关卡片），观察主媒体图：右侧约 19% 被裁切（原图右上 `DRAFT/DEPLOYED/VERIFIED` 状态栏与右侧面板内容被切，正文行在 `…supported by` 处截断）。
- **原因**：`src/components/ArchiveMediaFrame.astro` 的 `.media-viewport` 固定 `aspect-ratio: 16 / 10`，图片 `object-fit: cover; object-position: top left`。Agent Studio promo X 为 1200×630（约 1.905:1）；实测自然尺寸 1200×630 在容器 1238×774 中按高度缩放为约 1474×774，右侧约 236px（约 19%）被裁。
- **影响**：新项目主视觉信息不完整（状态栏与右栏文案被切），是本次增量新增项目上可见的视觉质量缺陷；不影响布局稳定性、无溢出。
- **最小修复**：对 `official-screenshot`/宣传图使用素材自身宽高比（如 `aspect-ratio: attr(data-ratio)` 或内联 `aspect-ratio: 1200 / 630`），或对宣传图改为 `object-fit: contain` 并配合中性底色；同时保留现有 16:10 截图类项目的展示不变。修复后复测 1440/390/320 的详情页与目录卡片即可。
- **状态（2026-12-15，候选 `982a887` 复测）：CLOSED** — `promo-render` 使用 `object-fit: contain` 居中于现有框内；1440×900 与 390×844 新截图逐张查看确认宣传图完整无裁切，320px 详情零溢出；另修复目录搜索框原生取消图标与自定义 × 重复问题。

> 除以上两项外，未发现阻断功能、阻断访问或影响多数页面的缺陷；**无阻断缺陷（no blocker）**。

---

## 8. 线上匿名复查结果（2026-12-15，无认证 curl；原始 JSON：`qa-evidence-current/online-check.json`）

| URL | HTTP | 关键内容实测 |
|---|---|---|
| `https://aimetaphd.github.io/` | 200 | 39,938 B；含 `Agent Studio`、`Directory (12)`、`Public Source · No Release` 等 |
| `https://aimetaphd.github.io/zh/` | 200 | 40,179 B；含 `Agent Studio`、`公开源码 · 暂无 Release` |
| `https://aimetaphd.github.io/directory/` | 200 | 68,147 B；12 张目录卡片（`data-dir-card` 出现 13 次含模板/脚本引用），含 Agent Studio 与 `#quick-start` 链接 |
| `https://aimetaphd.github.io/zh/directory/` | 200 | 68,532 B；同上（中文标签） |
| `https://aimetaphd.github.io/projects/agent-studio/` | 200 | 23,886 B；`Public Source · No Release`、`Official Repo Screenshot`、`Official promotional render…`、`https://github.com/AIMetaPhD/agent-studio-oss#quick-start`、端口 4317 |
| `https://aimetaphd.github.io/zh/projects/agent-studio/` | 200 | 23,974 B；`公开源码 · 暂无 Release`、`仓库公开截图`、`官方宣传渲染图`、`Local Run Guide`/`本地运行指南` 同目标 |
| `https://aimetaphd.github.io/media/agent-studio-promo-x.png` | 200 | 193,337 B，`image/png`（与仓库资产字节数一致） |
| `https://aimetaphd.github.io/media/agent-studio-promo-threads.png` | 200 | 289,683 B（curl 解码后 520,939 字节），PNG 有效 |
| `https://aimetaphd.github.io/404.html` | 200 | 10,073 B |
| `https://aimetaphd.github.io/qa-nonexistent-path-probe/` | **404** | 10,073 B（与 404.html 同尺寸的 404 页面） |

### Release / 版本关系（GitHub API 实测）
- Release `v0.1.0`：`tag_name=v0.1.0`，`published_at=2026-11-27T18:03:49Z`，无附件资产（`assets: []`），tag 指向提交 **`1596b5ad2124f07ad2bbfc2de22268565042715f`**（11 个项目，**不含** Agent Studio）。
- 当前 HEAD `20a8823d…` 已部署到 Pages（deployment `sha=20a8823d…`，2026-12-07T13:05:19Z），但尚未打新 Tag/Release；即线上站点已含 12 项目，Release `v0.1.0` 仍是旧的 11 项目版本——版本关系需在后续发版时对齐（观察项，非本次增量缺陷）。

### 原 Profile README 状态（检查时点 2026-12-15）
- `AIMetaPhD/AIMetaPhD` `main` HEAD 为 `b1b876631ea39762e60309aab371f699ae2a8267`（2026-11-27T18:03:47Z，`docs: link AIMetaPhD Product Gallery and update catalog table`）。
- 内容仍写 "Browse all **11 verified public tools, templates, and archives**"、"浏览全部 **11 个公开项目**"，目录表为 11 项（含 Gallery 自身行），**缺 Agent Studio（№ 12）行**——与 catalog 生成的 12 项片段存在漂移。

### 单一内容源验证（E）
- 在干净副本执行 `npm run profile:generate`（exit 0）：生成片段计数 `**12`、`**12 个公开项目`，包含 `| 🧩 | [Agent Studio](https://github.com/AIMetaPhD/agent-studio-oss) | … |` 与 `https://aimetaphd.github.io/projects/agent-studio/`。
- 与 catalog `projects.length = 12` 一致；与远端 Profile README（11 项、无 Agent Studio）**不一致/漂移**，需主线程按计划定点同步（仅改 Gallery 区块与 Agent Studio 行，保留其他内容）。

---

## 9. 未覆盖边界与 NOT RUN / BLOCKED 说明

| 项目 | 状态 | 说明 |
|---|---|---|
| 旧版本 `v0.1.0`（11 项目）全量回归 | NOT RUN | 按任务范围不重做；引用 Issue #1 既有 Gate 1–3 结论与 `qa-evidence` 截图，仅作历史对照。 |
| Agent Studio 产品仓库自身测试（65 项）与本地启动 | NOT RUN | 不属于本 Gallery 增量验收范围；仅通过 GitHub API 与 README 核对 catalog 声明，未运行 `agent-studio-oss` 的 `npm install/npm test`，故 "65 tests / ESLint / strict build pass" 属作者声明，未经本 QA 复跑。 |
| GitHub Actions 最新 CI Run | NOT RUN | 未在本轮触发/读取 CI；以本地干净克隆 `npm ci` + `npm run check` + `python test_verify.py` 实测为准。 |
| 线上浏览器实机交互（Playwright 访问线上） | NOT RUN | 线上验证采用匿名 curl 状态码与关键内容检查；交互与截图验证在本地干净副本构建产物上用 Playwright Chromium/Firefox 完成（线上部署 sha 与本地 HEAD 一致，已核对）。 |
| 移动性能 lab / axe-core / 双引擎线上回归 | NOT RUN | 非本次增量要求；旧版本证据引用 Issue #1。 |
| 阻塞项（BLOCKED） | 无 | 本次环境未阻塞 git / npm / Playwright / curl，所有计划内命令均已实际运行。 |

---

## 10. 最终结论

### 最终结论（候选 `982a887`，2026-12-15 复测后）

| 关卡 | 结论 | 依据 |
|---|---|---|
| **Gate 1 — Code Quality** | **PASS** | 干净副本（HEAD `982a887`）`npm ci` exit 0、`npm run check` exit 0（catalog 12 项 / eslint / astro check 29 files 0 errors/warnings/hints / 5 tests pass / 32 页构建）；Agent Studio 事实核查维持一致 |
| **Gate 2 — Functional Correctness** | **PASS** | `python test_verify.py` exit 0（`ALL VERIFICATION CHECKS PASSED.`）；Chromium 复验搜索/清除/12 卡/320 零溢出 |
| **Gate 3 — Product Acceptance** | **PASS** | DEF-01 CLOSED（`Official Promo Render` / `官方宣传渲染图`）；单一内容源可生成 12 项；远端 Profile README 已同步为 12 项并含 Agent Studio；Release `v0.1.0` 仍指旧 `1596b5a`（待后续发版对齐，不阻断） |
| **Gate 4 — Design & 审图** | **PASS** | DEF-02 CLOSED（宣传图完整无裁切，`object-fit: contain`）；1440/390 after-fix 截图逐张查看，方向与 Archive Index 一致；320px 零溢出 |
| **线上匿名复查** | **PASS** | Pages 已部署 `982a887`；匿名 curl 各路由 200、不存在路径 404、新标签/新措辞上线 |

**结论**：候选 `982a887` 四关全部 PASS，DEF-01 与 DEF-02 均 CLOSED，无新增缺陷、无阻断缺陷，本轮增量验收闭环。未重跑的旧版本全量回归与产品仓库自身测试保持 NOT RUN（见第 9 节）。

---

### 第一轮结论（候选 `20a8823`，保留备查）

| 关卡 | 结论 | 依据摘要 |
|---|---|---|
| **Gate 1 — Code Quality** | **PASS** | 干净克隆 `npm ci` exit 0；`npm run check` exit 0（12 项 catalog、eslint、astro check 29 files 0 errors、node --test 5/5、32 页构建）；Agent Studio 事实核查全部一致 |
| **Gate 2 — Functional Correctness** | **PASS** | `python test_verify.py` exit 0；独立 Chromium 实操：目录 12 卡、搜索 Agent Studio 1 条、中文保留、详情 CTA/徽标正确、返回保留查询、404 可回目录、320/390 零溢出、0 console 错误 |
| **Gate 3 — Product Acceptance** | **PASS**（附 DEF-01 低严重度标注不一致） | 阶段/许可/运行方式/CTA 与来源一致；未把作者自测升级为独立验收；宣传渲染图 caption 已说明但 kind 标签错误；单一内容源生成 12 项，远端 Profile README 仍为 11 项（漂移待同步） |
| **Gate 4 — Design & 审图** | **PASS**（附 DEF-02 中/低严重度裁切） | 已实际加载 `awwwards-web-design` v1.0.0；4 张既有截图逐张查看（Archive Index 方向一致，属 11 项目时期）；4 张当前 HEAD 新截图逐张查看；新项目主图被固定 16:10 框裁掉右侧约 19%；320px 零溢出 |
| **线上匿名复查** | **PASS**（附版本/README 漂移观察） | 7 类路由及资源 200，不存在路径 404；部署 sha=`20a8823`；Release v0.1.0 仍指向 11 项目旧提交 `1596b5a`；Profile README 仍为 11 项、缺 Agent Studio |

**总结**：当前 HEAD `20a8823` 的增量验收在 Gate 1–4 均可通过，核心功能、单一内容源、新条目事实与线上部署均闭环；**无阻断缺陷**。存在 2 项建议修复的质量缺陷：**DEF-01**（宣传渲染图被标为 `Official Repo Screenshot`/`仓库公开截图`，副图 caption 写 "live workbench"）与 **DEF-02**（1200×630 宣传图在 16:10 固定框内被 `object-fit: cover` 裁掉右侧约 19%，详情页与卡片可见）。建议在关闭本轮前修复 DEF-02（并一并处理 DEF-01）、重新构建部署后由 QA 复测详情页与目录卡片截图；同时将 `AIMetaPhD/AIMetaPhD` Profile README 同步到 12 项并协调 Release/Tag 版本关系。

---

## 11. 本次创建的证据文件（相对主项目目录）

- `QA_REPORT.md`（本文件）
- `qa-evidence-current/agent-studio-detail-1440.png`（1440×900，当前 HEAD 本地构建 `/projects/agent-studio/` 详情页，新拍）
- `qa-evidence-current/agent-studio-detail-390.png`（390×844，当前 HEAD 本地构建 `/zh/projects/agent-studio/` 详情页，新拍）
- `qa-evidence-current/home-390-current.png`（390×844，当前 HEAD 本地构建首页首屏，新拍）
- `qa-evidence-current/not-found-1440.png`（1440×900，当前 HEAD 本地构建 `/404.html`，新拍）
- `qa-evidence-current/browser-check.json`（Playwright Chromium 实操结果原始 JSON）
- `qa-evidence-current/online-check.json`（匿名 curl 线上复查结果原始 JSON）
- `qa-evidence-current/online-check-after-fix.json`（候选 `982a887` 复测：线上匿名 curl 结果 JSON）
- `qa-evidence-current/after-fix-agent-studio-detail-1440.png`（1440×900，候选 `982a887` 本地构建详情页，复测新拍）
- `qa-evidence-current/after-fix-agent-studio-detail-390.png`（390×844，候选 `982a887` 本地构建详情页，复测新拍）
- `qa-evidence-current/after-fix-search-clear-1440.png`（1440 宽目录搜索框输入态，确认仅 1 个 ×，复测新拍）
- `qa-evidence-current/after-fix-browser-check.json`（候选 `982a887` 的 Chromium 复验结果 JSON）
