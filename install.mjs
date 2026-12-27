#!/usr/bin/env node
/**
 * Everything Code - cross-platform installer / setup helper.
 * Works on Windows, macOS, and Linux (Node >= 22.5).
 *
 * Usage:
 *   node install.mjs                      install deps (if needed) + print setup help
 *   node install.mjs claude  [workspace]  configure Claude Code / Claude Desktop + hooks (evidence, memory, ec-guard)
 *                                          add --no-guard to skip the ec-guard hook
 *   node install.mjs vscode  [workspace]  configure VS Code (MCP + Copilot rule)
 *   node install.mjs antigravity          install the global Antigravity plugin
 *   node install.mjs all     [workspace]  claude + vscode + antigravity
 */
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'dist', 'cli.js');
const fail = (m) => { console.error('\n[everything-code] ' + m); process.exit(1); };

const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 22 || (maj === 22 && min < 5)) {
  fail(`Node >= 22.5.0 required (found ${process.versions.node}). Get it from https://nodejs.org`);
}

if (!existsSync(join(HERE, 'node_modules'))) {
  console.log('[everything-code] Installing runtime dependencies for your platform (one-time)...');
  // npm ci installs exactly the versions this release was tested with (package-lock.json)
  const npm = (cmd) => spawnSync(`npm ${cmd} --omit=dev --no-audit --no-fund`, { cwd: HERE, stdio: 'inherit', shell: true });
  let r = existsSync(join(HERE, 'package-lock.json')) ? npm('ci') : npm('install');
  if (r.status !== 0) r = npm('install');
  if (r.status !== 0) fail('npm install failed. Run it manually: npm install --omit=dev');
}

const target = (process.argv[2] || '').toLowerCase();
const flags = process.argv.slice(3).filter((a) => a.startsWith('--'));
const ws = process.argv.slice(3).find((a) => !a.startsWith('--')) || process.cwd();
if (['claude', 'vscode', 'all'].includes(target) && !(existsSync(ws) && statSync(ws).isDirectory())) {
  fail(`Project folder not found: ${ws}`);
}
// Claude: MCP + hooks, so Claude calls ec on every request instead of skipping it
const claude = () => { run(['setup-claude', ws]); run(['setup-hook', ws, ...flags]); };
const run = (args) => {
  console.log(`\n[everything-code] ecode ${args.join(' ')}`);
  const r = spawnSync(process.execPath, ['--no-warnings', CLI, ...args], { stdio: 'inherit' });
  if (r.status !== 0) fail(`setup step failed: ${args.join(' ')}`);
};

if (target === 'claude') claude();
else if (target === 'vscode') run(['setup-vscode', ws]);
else if (target === 'antigravity') run(['setup-antigravity']);
else if (target === 'all') { claude(); run(['setup-vscode', ws]); run(['setup-antigravity']); }
else {
  console.log(`
Everything Code is installed. Now configure your AI coding tool:

  node install.mjs claude  <your-project-folder>   Claude Code / Claude Desktop
  node install.mjs vscode  <your-project-folder>   VS Code (Copilot / MCP)
  node install.mjs antigravity                     Antigravity (global plugin)
  node install.mjs all     <your-project-folder>   all of the above

Then index your project:  node "${CLI}" index <your-project-folder>

Everything Code is free with attribution (Built by Asad Eshteiwi - www.Duplsmp.com).
`);
}
