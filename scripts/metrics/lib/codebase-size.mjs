import fs from "node:fs";
import path from "node:path";
import {
  currentBranch,
  currentHead,
  listBranchNames,
  mergeBase,
  refExists,
  resolveMainRef,
  revParse,
  runGit,
} from "./git.mjs";
import { getMetricsDir, REPO_ROOT } from "./paths.mjs";

const PRODUCT_AREAS = new Set(["src", "migrations"]);

/**
 * @typedef {{ filesChanged: number; insertions: number; deletions: number; linesChanged: number }} SizeSlice
 */

function emptySlice() {
  return { filesChanged: 0, insertions: 0, deletions: 0, linesChanged: 0 };
}

function addToSlice(slice, insertions, deletions) {
  slice.filesChanged += 1;
  slice.insertions += insertions;
  slice.deletions += deletions;
  slice.linesChanged += insertions + deletions;
}

/**
 * @param {string} filePath
 */
export function classifyPath(filePath) {
  const normalized = String(filePath).replace(/\\/g, "/");
  if (normalized.startsWith("src/")) return "src";
  if (normalized.startsWith("migrations/")) return "migrations";
  if (normalized.startsWith("openspec/")) return "openspec";
  if (normalized.startsWith(".metrics/")) return "metrics";
  return "other";
}

/**
 * Destino de um path de rename no `git diff --numstat`.
 * Formatos: `old => new` e `prefix/{old => new}/suffix`.
 * @param {string} filePath
 */
export function resolveNumstatPath(filePath) {
  const raw = String(filePath).replace(/\\/g, "/");
  const braced = raw.match(/^(.*)\{(.*) => (.*)\}(.*)$/);
  if (braced) {
    return `${braced[1]}${braced[3]}${braced[4]}`;
  }
  const simple = raw.match(/^(.*) => (.*)$/);
  if (simple) return simple[2];
  return raw;
}

/**
 * @param {string} numstat
 * @returns {{ path: string; insertions: number; deletions: number }[]}
 */
export function parseNumstat(numstat) {
  const rows = [];
  for (const line of String(numstat).split(/\r?\n/)) {
    if (!line.trim()) continue;
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const insertions = parts[0] === "-" ? 0 : Number(parts[0]);
    const deletions = parts[1] === "-" ? 0 : Number(parts[1]);
    const filePath = resolveNumstatPath(parts.slice(2).join("\t"));
    rows.push({
      path: filePath,
      insertions: Number.isFinite(insertions) ? insertions : 0,
      deletions: Number.isFinite(deletions) ? deletions : 0,
    });
  }
  return rows;
}

/**
 * @param {{ path: string; insertions: number; deletions: number }[]} rows
 */
export function summarizeRows(rows) {
  const byArea = {
    src: emptySlice(),
    migrations: emptySlice(),
    openspec: emptySlice(),
    metrics: emptySlice(),
    other: emptySlice(),
  };
  const total = emptySlice();
  const product = emptySlice();

  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row.path)) continue;
    seen.add(row.path);
    const area = classifyPath(row.path);
    addToSlice(byArea[area], row.insertions, row.deletions);
    addToSlice(total, row.insertions, row.deletions);
    if (PRODUCT_AREAS.has(area)) {
      addToSlice(product, row.insertions, row.deletions);
    }
  }

  return { total, product, byArea };
}

function baselinesFile() {
  return path.join(getMetricsDir(), "git-baselines.json");
}

export function readGitBaselines() {
  const file = baselinesFile();
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

/**
 * Grava o HEAD atual na primeira apply do change. Não sobrescreve.
 * @param {string} changeSlug
 */
export function captureGitBaseline(changeSlug) {
  if (!changeSlug) return null;
  const baselines = readGitBaselines();
  if (baselines[changeSlug]?.baseSha) return baselines[changeSlug];

  const baseSha = currentHead();
  if (!baseSha) return null;

  const entry = {
    baseSha,
    branch: currentBranch(),
    capturedAt: new Date().toISOString(),
  };
  fs.mkdirSync(getMetricsDir(), { recursive: true });
  baselines[changeSlug] = entry;
  fs.writeFileSync(baselinesFile(), JSON.stringify(baselines, null, 2), "utf8");
  return entry;
}

function branchMatchesSlug(branchName, slug) {
  const name = branchName.replace(/^origin\//, "");
  return name === slug || name === `feat/${slug}` || name.endsWith(`/${slug}`);
}

/**
 * @param {string} changeSlug
 * @param {{ cwd?: string }} [options]
 * @returns {string | null}
 */
export function findChangeBranch(changeSlug, options = {}) {
  const preferred = [`feat/${changeSlug}`, `origin/feat/${changeSlug}`];
  for (const candidate of preferred) {
    if (refExists(candidate, options)) return candidate;
  }

  const matches = listBranchNames(options).filter((name) =>
    branchMatchesSlug(name, changeSlug)
  );
  const local = matches.find((name) => !name.startsWith("origin/"));
  return local ?? matches[0] ?? null;
}

function diffNumstat(fromRef, toRef, options = {}) {
  const result = runGit(["diff", "--numstat", fromRef, toRef], options);
  if (!result.ok) return null;
  return parseNumstat(result.stdout);
}

function worktreeRows(options = {}) {
  const cwd = options.cwd ?? REPO_ROOT;
  const tracked = runGit(["diff", "--numstat", "HEAD"], options);
  const rows = tracked.ok ? parseNumstat(tracked.stdout) : [];
  const untracked = runGit(
    ["ls-files", "--others", "--exclude-standard"],
    options
  );
  if (!untracked.ok || !untracked.stdout) return rows;

  const seen = new Set(rows.map((r) => r.path));
  for (const rel of untracked.stdout.split(/\r?\n/)) {
    const filePath = rel.trim().replace(/\\/g, "/");
    if (!filePath || seen.has(filePath)) continue;
    const abs = path.join(cwd, filePath);
    let insertions = 0;
    try {
      const buf = fs.readFileSync(abs);
      if (buf.includes(0)) {
        insertions = 0;
      } else {
        const text = buf.toString("utf8");
        insertions = text.length === 0 ? 0 : text.split(/\r?\n/).length;
        if (text.endsWith("\n") || text.endsWith("\r\n")) insertions -= 1;
      }
    } catch {
      insertions = 0;
    }
    rows.push({ path: filePath, insertions, deletions: 0 });
  }
  return rows;
}

function mergeRows(baseRows, extraRows) {
  const map = new Map();
  for (const row of baseRows) map.set(row.path, { ...row });
  for (const row of extraRows) {
    const prev = map.get(row.path);
    if (!prev) {
      map.set(row.path, { ...row });
      continue;
    }
    prev.insertions += row.insertions;
    prev.deletions += row.deletions;
  }
  return [...map.values()];
}

/**
 * @param {string} changeSlug
 * @param {{ from?: string; to?: string; cwd?: string }} [options]
 */
export function resolveCodebaseRange(changeSlug, options = {}) {
  const gitOpts = { cwd: options.cwd };

  if (options.from && options.to) {
    const fromSha = revParse(options.from, gitOpts);
    const toSha = revParse(options.to, gitOpts);
    if (!fromSha || !toSha) {
      return {
        ok: false,
        quality: "none",
        note: "Refs --from/--to inválidas.",
      };
    }
    return {
      ok: true,
      from: fromSha,
      to: toSha,
      fromRef: options.from,
      toRef: options.to,
      quality: "cli-refs",
      includeWorktree: currentHead(gitOpts) === toSha,
    };
  }

  const branch = findChangeBranch(changeSlug, gitOpts);
  const mainRef = resolveMainRef(gitOpts);
  if (branch && mainRef) {
    const fromSha = mergeBase(mainRef, branch, gitOpts);
    const toSha = revParse(branch, gitOpts);
    if (fromSha && toSha) {
      return {
        ok: true,
        from: fromSha,
        to: toSha,
        fromRef: `${mainRef}...${branch}`,
        toRef: branch,
        quality: "change-branch",
        includeWorktree: currentHead(gitOpts) === toSha,
      };
    }
  }

  const baseline = readGitBaselines()[changeSlug];
  if (baseline?.baseSha && revParse(baseline.baseSha, gitOpts)) {
    const toSha = currentHead(gitOpts);
    if (toSha) {
      return {
        ok: true,
        from: baseline.baseSha,
        to: toSha,
        fromRef: baseline.baseSha,
        toRef: "HEAD",
        quality: "apply-baseline",
        includeWorktree: true,
      };
    }
  }

  const head = currentHead(gitOpts);
  const branchNow = currentBranch(gitOpts);
  if (head && branchNow && branchMatchesSlug(branchNow, changeSlug) && mainRef) {
    const fromSha = mergeBase(mainRef, "HEAD", gitOpts);
    if (fromSha) {
      return {
        ok: true,
        from: fromSha,
        to: head,
        fromRef: `${mainRef}...HEAD`,
        toRef: "HEAD",
        quality: "current-branch",
        includeWorktree: true,
      };
    }
  }

  return {
    ok: false,
    quality: "none",
    note: "Não foi possível resolver o intervalo Git deste change. Use --from e --to, ou mantenha a branch feat/<change>.",
  };
}

function ratio(value, lines) {
  if (value == null || !lines) return null;
  return (value / lines) * 100;
}

/**
 * @param {string} changeSlug
 * @param {{ from?: string; to?: string; cwd?: string; tokens?: number | null; listPriceUsd?: number | null }} [options]
 */
export function measureChangeSize(changeSlug, options = {}) {
  const range = resolveCodebaseRange(changeSlug, options);
  if (!range.ok) {
    return {
      quality: "none",
      note: range.note,
      from: null,
      to: null,
      fromRef: null,
      toRef: null,
      includeWorktree: false,
      total: emptySlice(),
      product: emptySlice(),
      byArea: {
        src: emptySlice(),
        migrations: emptySlice(),
        openspec: emptySlice(),
        metrics: emptySlice(),
        other: emptySlice(),
      },
      tokensPer100ProductLines: null,
      listPriceUsdPer100ProductLines: null,
    };
  }

  const committed = diffNumstat(range.from, range.to, { cwd: options.cwd });
  if (!committed) {
    return {
      quality: "none",
      note: "Falha ao calcular git diff --numstat.",
      from: range.from,
      to: range.to,
      fromRef: range.fromRef,
      toRef: range.toRef,
      includeWorktree: false,
      total: emptySlice(),
      product: emptySlice(),
      byArea: {
        src: emptySlice(),
        migrations: emptySlice(),
        openspec: emptySlice(),
        metrics: emptySlice(),
        other: emptySlice(),
      },
      tokensPer100ProductLines: null,
      listPriceUsdPer100ProductLines: null,
    };
  }

  const rows = range.includeWorktree
    ? mergeRows(committed, worktreeRows({ cwd: options.cwd }))
    : committed;
  const summary = summarizeRows(rows);
  const productLines = summary.product.linesChanged;

  return {
    quality: range.quality,
    note:
      range.quality === "change-branch"
        ? "Intervalo da branch do change contra a base em main. Tamanho de produto = src/ + migrations/."
        : range.quality === "apply-baseline"
          ? "Intervalo do HEAD gravado no início da apply até o estado atual, incluindo working tree."
          : null,
    from: range.from,
    to: range.to,
    fromRef: range.fromRef,
    toRef: range.toRef,
    includeWorktree: Boolean(range.includeWorktree),
    ...summary,
    tokensPer100ProductLines: ratio(options.tokens, productLines),
    listPriceUsdPer100ProductLines: ratio(options.listPriceUsd, productLines),
  };
}

export function attachUsageRatios(codebase, usage) {
  if (!codebase) return codebase;
  const productLines = codebase.product?.linesChanged ?? 0;
  return {
    ...codebase,
    tokensPer100ProductLines: ratio(usage?.totalTokens, productLines),
    listPriceUsdPer100ProductLines: ratio(usage?.listPriceUsd, productLines),
  };
}
