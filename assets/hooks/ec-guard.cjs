// ec-guard: steers Claude Code to Everything Code (ec) before Grep/Glob on code files.
// Installed by `ecode setup-hook` (skip with --no-guard, remove with `ecode remove-hook`).
//   node ec-guard.cjs mark  -> PostToolUse on ec: remember ec was used in this session
//   node ec-guard.cjs check -> PreToolUse on Grep|Glob: block (exit 2) until ec was used
// Fail-open by design, so Claude never gets stuck:
//   - EC_GUARD_OFF=1 disables it
//   - projects without an ec index (.everything-code/index.db) are never blocked
//   - after MAX_BLOCKS refusals in one session (ec missing/broken) Grep/Glob are allowed
//   - any internal error allows the call
// .cjs on purpose: works even when a stray package.json higher up says "type": "module" or is malformed.
const fs = require('fs'), os = require('os'), path = require('path');
const MAX_BLOCKS = 2;
const mode = process.argv[2];
let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  try {
    run();
  } catch (e) {
    process.exit(0);
  }
});

function run() {
  let j = {};
  try { j = JSON.parse(raw.replace(/^﻿/, '').trim() || '{}'); } catch (e) { process.exit(0); }
  const sid = String(j.session_id || 'nosession').replace(/[^\w-]/g, '');
  const marker = path.join(os.tmpdir(), 'ec-guard-' + sid);
  const counter = marker + '.blocks';
  if (mode === 'mark') { try { fs.writeFileSync(marker, String(Date.now())); } catch (e) {} process.exit(0); }
  if (mode !== 'check' || process.env.EC_GUARD_OFF === '1' || fs.existsSync(marker)) process.exit(0);

  const cwd = j.cwd || process.cwd();
  if (!fs.existsSync(path.join(cwd, '.everything-code', 'index.db'))) process.exit(0);

  const ti = j.tool_input || {};
  const CODE = /\.(js|mjs|cjs|ts|tsx|jsx|php|py|css|scss|html?|vue|go|rs|java|cs|rb|sh|ps1|sql)\b/i;
  const TYPES = /^(js|ts|php|py|css|html|vue|go|rust|java|cs|ruby|sh|sql)$/i;
  const hay = [j.tool_name === 'Glob' ? ti.pattern || '' : '', ti.glob || '', ti.path || ''].join(' ');
  let code;
  if (j.tool_name === 'Grep') {
    // A broad search (no glob/type, path is a folder) counts as a code search too.
    const p = ti.path || '';
    const isNonCodeFile = /\.(md|txt|log|json|ya?ml|csv|ini|env|xml)$/i.test(p);
    code = CODE.test(hay) || (ti.type && TYPES.test(ti.type)) || (!ti.glob && !ti.type && !isNonCodeFile);
  } else {
    code = CODE.test(hay);
  }
  if (!code) process.exit(0);

  let blocks = 0;
  try { blocks = Number(fs.readFileSync(counter, 'utf8')) || 0; } catch (e) {}
  if (blocks >= MAX_BLOCKS) process.exit(0);
  try { fs.writeFileSync(counter, String(blocks + 1)); } catch (e) {}

  process.stderr.write(
    'ec-guard: use Everything Code first for code search: mcp__everything-code__ec with ws="' + cwd + '". ' +
    'If it is not loaded yet: ToolSearch "select:mcp__everything-code__ec". ' +
    'After the first ec call in this session Grep/Glob are allowed. ' +
    'If ec is unavailable, retry Grep/Glob: the guard steps aside after ' + MAX_BLOCKS + ' refusals.'
  );
  process.exit(2);
}
