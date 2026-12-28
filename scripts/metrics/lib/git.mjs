import { spawnSync } from "node:child_process";
import { REPO_ROOT } from "./paths.mjs";

/**
 * @param {string[]} args
 * @param {{ cwd?: string }} [options]
 * @returns {{ ok: boolean; stdout: string; stderr: string; status: number | null }}
 */
export function runGit(args, options = {}) {
  const result = spawnSync("git", args, {
    cwd: options.cwd ?? REPO_ROOT,
    encoding: "utf8",
    windowsHide: true,
  });
  return {
    ok: result.status === 0,
    stdout: (result.stdout ?? "").replace(/\s+$/, ""),
    stderr: (result.stderr ?? "").trim(),
    status: result.status,
  };
}

/**
 * @param {string} ref
 * @param {{ cwd?: string }} [options]
 * @returns {string | null}
 */
export function revParse(ref, options = {}) {
  const result = runGit(["rev-parse", "--verify", ref], options);
  return result.ok ? result.stdout : null;
}

/**
 * @param {string} ref
 * @param {{ cwd?: string }} [options]
 */
export function refExists(ref, options = {}) {
  return Boolean(revParse(ref, options));
}

/**
 * @param {string} a
 * @param {string} b
 * @param {{ cwd?: string }} [options]
 * @returns {string | null}
 */
export function mergeBase(a, b, options = {}) {
  const result = runGit(["merge-base", a, b], options);
  return result.ok ? result.stdout : null;
}

/**
 * @param {{ cwd?: string }} [options]
 * @returns {string | null}
 */
export function currentHead(options = {}) {
  return revParse("HEAD", options);
}

/**
 * @param {{ cwd?: string }} [options]
 * @returns {string | null}
 */
export function currentBranch(options = {}) {
  const result = runGit(["rev-parse", "--abbrev-ref", "HEAD"], options);
  if (!result.ok || result.stdout === "HEAD") return null;
  return result.stdout;
}

/**
 * @param {{ cwd?: string }} [options]
 * @returns {string[]}
 */
export function listBranchNames(options = {}) {
  const result = runGit(
    ["branch", "-a", "--format=%(refname:short)"],
    options
  );
  if (!result.ok || !result.stdout) return [];
  return result.stdout
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter(Boolean);
}

/**
 * @param {{ cwd?: string }} [options]
 * @returns {string | null}
 */
export function resolveMainRef(options = {}) {
  if (refExists("main", options)) return "main";
  if (refExists("origin/main", options)) return "origin/main";
  if (refExists("master", options)) return "master";
  if (refExists("origin/master", options)) return "origin/master";
  return null;
}
