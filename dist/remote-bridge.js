const a31_0x4c0785=a31_0x2ec4;(function(_0x1c75a6,_0x306091){const _0x31357d=a31_0x2ec4,_0x2ebb0c=_0x1c75a6();while(!![]){try{const _0xf03776=parseInt(_0x31357d(0x1c7))/0x1*(-parseInt(_0x31357d(0x1d6))/0x2)+parseInt(_0x31357d(0x1d0))/0x3+-parseInt(_0x31357d(0x17c))/0x4*(-parseInt(_0x31357d(0x1e8))/0x5)+-parseInt(_0x31357d(0x1d3))/0x6*(parseInt(_0x31357d(0x1a8))/0x7)+parseInt(_0x31357d(0x17d))/0x8*(-parseInt(_0x31357d(0x1de))/0x9)+parseInt(_0x31357d(0x1f3))/0xa+parseInt(_0x31357d(0x1c5))/0xb;if(_0xf03776===_0x306091)break;else _0x2ebb0c['push'](_0x2ebb0c['shift']());}catch(_0x8902bf){_0x2ebb0c['push'](_0x2ebb0c['shift']());}}}(a31_0x17dc,0xd30ae));import a31_0x1f4d38 from'node:fs';import a31_0x4a37ff from'node:os';import a31_0x5d1c6a from'node:path';import{performance}from'node:perf_hooks';import{createRequire}from'node:module';import{openSecret,sealSecret}from'./secret-store.js';import{checkServerIdentity,fingerprintOf,forgetServerIdentity,rememberServerIdentity}from'./ssh-trust.js';function a31_0x2ec4(_0x4020a9,_0x316067){_0x4020a9=_0x4020a9-0x173;const _0x17dca2=a31_0x17dc();let _0x2ec42a=_0x17dca2[_0x4020a9];return _0x2ec42a;}const CONFIG_DIR=a31_0x5d1c6a[a31_0x4c0785(0x1cb)](a31_0x4a37ff['homedir'](),a31_0x4c0785(0x1fd)),SERVERS_FILE=a31_0x5d1c6a[a31_0x4c0785(0x1cb)](CONFIG_DIR,'servers.json'),REMOTE_AGENT_PY=String['raw']`#!/usr/bin/env python3
import sys, os, re, json, time, sqlite3, hashlib

IGNORED_DIRS = {
    '.git', '.hg', '.svn', '.everything-code', 'node_modules', 'vendor', 'dist', 'build', 'out',
    'release', 'releases', 'win-unpacked', 'cache', '.cache', '__pycache__', '.venv', 'venv',
    'uploads', 'upgrade', 'wflogs', 'backups', 'tmp', 'temp', 'logs', 'target', 'bin', 'obj'
}
EXT_LANG = {
    '.py': 'py', '.php': 'php', '.js': 'js', '.jsx': 'jsx', '.ts': 'ts', '.tsx': 'tsx',
    '.html': 'html', '.css': 'css', '.scss': 'css', '.sql': 'sql', '.go': 'go', '.rs': 'rs',
    '.java': 'java', '.cs': 'cs', '.rb': 'rb', '.sh': 'sh', '.md': 'md', '.vue': 'vue'
}
MAX_BYTES = 350000

SYM_PATTERNS = [
    ('cls', re.compile(r'^\s*(?:export\s+)?(?:abstract\s+|final\s+)?class\s+([A-Za-z_]\w*)')),
    ('iface', re.compile(r'^\s*(?:export\s+)?interface\s+([A-Za-z_]\w*)')),
    ('fn', re.compile(r'^\s*(?:export\s+)?(?:public\s+|private\s+|protected\s+|static\s+|async\s+)*(?:function|def|fn|func)\s+([A-Za-z_]\w*)\s*\(([^)]*)')),
    ('fn', re.compile(r'^\s*(?:export\s+)?const\s+([A-Za-z_]\w*)\s*=\s*(?:async\s+)?\(([^)]*)\)\s*=>')),
]

def is_minified(sample):
    lines = sample.split('\n')
    for l in lines[:10]:
        if len(l) > 650:
            return True
    return (len(sample) / max(1, len(lines))) > 230

def parse_file(rel_path, content):
    lines = content.splitlines()
    n = len(lines)
    est_tok = max(1, int(len(content.encode('utf-8', 'ignore')) / 3.8))
    lang = EXT_LANG.get(os.path.splitext(rel_path)[1].lower(), 'txt')
    syms = []
    for idx, raw in enumerate(lines):
        ln = idx + 1
        for kind, pat in SYM_PATTERNS:
            m = pat.match(raw)
            if m:
                name = m.group(1)
                sig = '(' + m.group(2).strip()[:48] + ')' if m.lastindex and m.lastindex >= 2 else ''
                end_ln = min(n, ln + 35)
                if lang == 'py':
                    base_ind = len(raw) - len(raw.lstrip())
                    end_ln = ln
                    for j in range(idx + 1, min(n, idx + 250)):
                        s = lines[j].strip()
                        if not s or s.startswith('#'):
                            continue
                        if (len(lines[j]) - len(lines[j].lstrip())) <= base_ind:
                            break
                        end_ln = j + 1
                else:
                    depth = 0
                    opened = False
                    for j in range(idx, min(n, idx + 300)):
                        depth += lines[j].count('{') - lines[j].count('}')
                        if '{' in lines[j]:
                            opened = True
                        if opened and depth <= 0:
                            end_ln = j + 1
                            break
                syms.append((name, kind, sig, ln, max(ln, end_ln)))
                break
    skel_lines = [f"# {rel_path} ({n}L, ~{est_tok}tok, {lang})"]
    for name, kind, sig, s_ln, e_ln in syms[:80]:
        rng = f"[L{s_ln}]" if s_ln == e_ln else f"[L{s_ln}-{e_ln}]"
        skel_lines.append(f"  {kind} {name}{sig} {rng}")
    skel_text = "\n".join(skel_lines)
    skel_tok = max(1, int(len(skel_text) / 3.8))
    return lang, n, est_tok, skel_tok, skel_text, syms

def open_db(root_dir):
    base = os.path.expanduser('~/.everything-code-remote')
    os.makedirs(base, exist_ok=True)
    h = hashlib.sha1(root_dir.encode('utf-8')).hexdigest()[:12]
    db = sqlite3.connect(os.path.join(base, f'idx_{h}.db'))
    db.execute('PRAGMA journal_mode=WAL;')
    db.execute('PRAGMA synchronous=NORMAL;')
    db.execute('''CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v REAL)''')
    db.execute('''CREATE TABLE IF NOT EXISTS files (
        file_path TEXT PRIMARY KEY, language TEXT, line_count INT,
        est_tokens INT, skel_tokens INT, mtime REAL, size INT, skel_text TEXT
    )''')
    db.execute('''CREATE TABLE IF NOT EXISTS symbols (
        id INTEGER PRIMARY KEY AUTOINCREMENT, file_path TEXT,
        name TEXT, kind TEXT, sig TEXT, start_line INT, end_line INT
    )''')
    db.execute('CREATE INDEX IF NOT EXISTS idx_sym_name ON symbols(name COLLATE NOCASE);')
    db.execute('CREATE INDEX IF NOT EXISTS idx_sym_file ON symbols(file_path);')
    return db

def sync_dir(db, root_dir, force=False):
    t0 = time.time()
    if not force:
        last_row = db.execute("SELECT v FROM meta WHERE k='last_sync'").fetchone()
        if last_row and (t0 - last_row[0]) < 25.0:
            return {'updated': 0, 'unchanged': -1, 'removed': 0, 'ms': 0.0, 'cached': True}
    existing = {r[0]: (r[1], r[2]) for r in db.execute('SELECT file_path, mtime, size FROM files')}
    seen = set()
    updated = 0
    unchanged = 0

    for cur, dirs, files in os.walk(root_dir):
        dirs[:] = [d for d in dirs if d not in IGNORED_DIRS and not d.startswith('.') and 'unpacked' not in d.lower()]
        for fn in files:
            ext = os.path.splitext(fn)[1].lower()
            if ext not in EXT_LANG or fn.endswith('.min.js') or fn.endswith('.min.css'):
                continue
            full = os.path.join(cur, fn)
            rel = os.path.relpath(full, root_dir).replace('\\', '/')
            try:
                st = os.stat(full)
            except OSError:
                continue
            if st.st_size > MAX_BYTES:
                continue
            seen.add(rel)
            prev = existing.get(rel)
            if not force and prev and abs(prev[0] - st.st_mtime) < 0.5 and prev[1] == st.st_size:
                unchanged += 1
                continue
            try:
                with open(full, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read()
            except OSError:
                continue
            if '\0' in content or is_minified(content[:4096]):
                continue
            lang, n, est_tok, skel_tok, skel_text, syms = parse_file(rel, content)
            db.execute('DELETE FROM symbols WHERE file_path = ?', (rel,))
            db.execute('INSERT OR REPLACE INTO files VALUES (?,?,?,?,?,?,?,?)',
                       (rel, lang, n, est_tok, skel_tok, st.st_mtime, st.st_size, skel_text))
            db.executemany('INSERT INTO symbols (file_path,name,kind,sig,start_line,end_line) VALUES (?,?,?,?,?,?)',
                           [(rel, s[0], s[1], s[2], s[3], s[4]) for s in syms])
            updated += 1

    removed = [p for p in existing if p not in seen]
    for p in removed:
        db.execute('DELETE FROM symbols WHERE file_path = ?', (p,))
        db.execute('DELETE FROM files WHERE file_path = ?', (p,))
    db.execute("INSERT OR REPLACE INTO meta VALUES ('last_sync', ?)", (time.time(),))
    db.commit()
    return {'updated': updated, 'unchanged': unchanged, 'removed': len(removed), 'ms': round((time.time() - t0) * 1000, 1)}

SKIP_SCAN_DIRS = IGNORED_DIRS | {
    'proc', 'sys', 'dev', 'etc', 'usr', 'lib', 'lib64', 'run', 'boot', 'snap',
    'lost+found', 'mail', 'ssl', 'certs', 'composer', 'npm', 'pip', 'conda', 'anaconda3',
    'miniconda3', 'cargo', 'rustup', 'docker', 'containerd', 'backups', 'backup'
}

def quick_count_code_files(folder, cap=600):
    cnt = 0
    langs = {}
    for cur, dirs, files in os.walk(folder):
        rel_depth = cur[len(folder):].count(os.sep)
        if rel_depth >= 4:
            dirs[:] = []
        else:
            dirs[:] = [d for d in dirs if d not in IGNORED_DIRS and not d.startswith('.') and 'backup' not in d.lower()]
        for fn in files:
            ext = os.path.splitext(fn)[1].lower()
            if ext in EXT_LANG and not fn.endswith('.min.js') and not fn.endswith('.min.css'):
                cnt += 1
                lg = EXT_LANG[ext]
                langs[lg] = langs.get(lg, 0) + 1
                if cnt >= cap:
                    return cnt, langs
    return cnt, langs

def discover_projects():
    t0 = time.time()
    base_roots = [p for p in ['/home', '/var/www', '/opt', '/srv', '/root'] if os.path.isdir(p)]
    candidates = []
    seen = set()

    for base in base_roots:
        for cur, dirs, files in os.walk(base):
            depth = cur[len(base):].strip('/').count('/') + (1 if cur != base else 0)
            if depth >= 4:
                dirs[:] = []
            else:
                dirs[:] = [
                    d for d in dirs
                    if d not in SKIP_SCAN_DIRS
                    and not d.startswith('.')
                    and not d.startswith('backups_')
                    and not d.endswith('_backup')
                    and 'unpacked' not in d.lower()
                ]

            if cur in ('/home', '/var', '/opt', '/srv', '/root'):
                continue

            entries_set = set(files)
            raw_subdirs = set()
            try:
                raw_subdirs = set(os.listdir(cur))
            except OSError:
                pass

            markers = []
            if '.git' in raw_subdirs:
                markers.append('Git')
            if 'wp-config.php' in entries_set or 'wp-content' in raw_subdirs:
                markers.append('WordPress')
            if 'artisan' in entries_set:
                markers.append('Laravel')
            elif 'composer.json' in entries_set:
                markers.append('PHP')
            if 'package.json' in entries_set:
                markers.append('Node/JS')
            if 'pyproject.toml' in entries_set or 'requirements.txt' in entries_set or 'manage.py' in entries_set:
                markers.append('Python')
            if 'Cargo.toml' in entries_set:
                markers.append('Rust')
            if 'go.mod' in entries_set:
                markers.append('Go')

            base_name = os.path.basename(cur).lower()
            is_web_root = base_name in ('public_html', 'httpdocs', 'htdocs', 'www') or os.path.dirname(cur) == '/var/www'
            direct_code = sum(1 for fn in files if os.path.splitext(fn)[1].lower() in EXT_LANG)

            if markers or is_web_root or (depth >= 2 and direct_code >= 4):
                if cur in seen:
                    continue
                code_cnt, langs = quick_count_code_files(cur, 600)
                if code_cnt == 0 and not markers:
                    continue
                seen.add(cur)
                top_langs = [k.upper() for k, _ in sorted(langs.items(), key=lambda x: -x[1])[:3]]
                score = code_cnt + (120 if 'Git' in markers else 0) + (80 if markers else 0) + (40 if is_web_root and code_cnt > 2 else 0)
                candidates.append({
                    'path': cur,
                    'name': os.path.basename(cur) or cur,
                    'markers': markers or (['Web Root'] if is_web_root else ['Code Folder']),
                    'langs': top_langs,
                    'filesCount': code_cnt,
                    'capped': code_cnt >= 600,
                    'score': score,
                })
                if len(candidates) >= 35:
                    break

    candidates.sort(key=lambda c: (-c['score'], len(c['path'])))
    filtered = []
    for c in candidates:
        redundant = False
        for kept in filtered:
            if c['path'].startswith(kept['path'].rstrip('/') + '/'):
                has_own_app = any(m in c['markers'] for m in ('Node/JS', 'WordPress', 'Laravel', 'Python', 'Go', 'Rust'))
                if not has_own_app:
                    redundant = True
                    break
        if not redundant:
            filtered.append(c)

    return {'ok': True, 'projects': filtered[:20], 'ms': round((time.time() - t0) * 1000, 1)}

def list_remote_dir(target_dir):
    t0 = time.time()
    cur = os.path.abspath(os.path.expanduser(target_dir or '/'))
    if not os.path.isdir(cur):
        cur = '/'
    parent = os.path.dirname(cur) if cur != '/' else ''
    shortcuts = [p for p in ['/home', '/var/www', '/opt', '/srv', '/root', '/'] if os.path.isdir(p)]
    subdirs = []
    code_files = 0
    try:
        for name in sorted(os.listdir(cur)):
            full = os.path.join(cur, name)
            if name.startswith('.') and name != '.github':
                continue
            if os.path.isdir(full):
                if name in ('proc', 'sys', 'dev', 'run', 'node_modules', 'vendor'):
                    continue
                badge = ''
                try:
                    inner = set(os.listdir(full))
                    if '.git' in inner:
                        badge = 'Git'
                    elif 'package.json' in inner:
                        badge = 'Node'
                    elif 'wp-config.php' in inner:
                        badge = 'WP'
                    elif 'public_html' in inner:
                        badge = 'Web'
                except OSError:
                    pass
                subdirs.append({'name': name, 'path': full, 'badge': badge})
            elif os.path.splitext(name)[1].lower() in EXT_LANG:
                code_files += 1
    except OSError:
        pass
    return {
        'ok': True,
        'currentDir': cur,
        'parentDir': parent,
        'shortcuts': shortcuts,
        'subdirs': subdirs[:150],
        'codeFilesHere': code_files,
        'ms': round((time.time() - t0) * 1000, 1),
    }

def main():
    req = json.loads(sys.stdin.read())
    action = req.get('action', 'stats')
    if action == 'discover':
        print(json.dumps(discover_projects()))
        return
    if action == 'ls':
        print(json.dumps(list_remote_dir(req.get('dir', '/'))))
        return
    root = os.path.abspath(os.path.expanduser(req['root']))
    db = open_db(root)
    sync_info = sync_dir(db, root, force=bool(req.get('force')))
    t0 = time.time()

    if action == 'stats' or action == 'sync':
        row = db.execute('SELECT COUNT(*), COALESCE(SUM(line_count),0), COALESCE(SUM(est_tokens),0), COALESCE(SUM(skel_tokens),0) FROM files').fetchone()
        scnt = db.execute('SELECT COUNT(*) FROM symbols').fetchone()[0]
        langs = dict(db.execute('SELECT language, COUNT(*) FROM files GROUP BY language').fetchall())
        print(json.dumps({'ok': True, 'sync': sync_info, 'files': row[0], 'lines': row[1], 'rawTok': row[2], 'skelTok': row[3], 'symbols': scnt, 'langs': langs}))
        return

    if action == 'map':
        rows = db.execute('SELECT file_path, line_count, est_tokens FROM files ORDER BY file_path LIMIT ?', (req.get('limit', 40),)).fetchall()
        print(json.dumps({'ok': True, 'rows': rows, 'ms': round((time.time() - t0)*1000, 2)}))
        return

    if action == 'files':
        q = f"%{req.get('q', '')}%"
        rows = db.execute('SELECT file_path, language, line_count, est_tokens FROM files WHERE file_path LIKE ? ORDER BY est_tokens DESC LIMIT 50', (q,)).fetchall()
        print(json.dumps({'ok': True, 'files': rows, 'ms': round((time.time() - t0)*1000, 2)}))
        return

    if action == 'search':
        q = req.get('q', '').strip()
        like = f"%{q}%"
        rows = db.execute('SELECT file_path, name, kind, sig, start_line, end_line FROM symbols WHERE name LIKE ? OR file_path LIKE ? LIMIT 40', (like, like)).fetchall()
        print(json.dumps({'ok': True, 'hits': rows, 'ms': round((time.time() - t0)*1000, 2)}))
        return

    if action == 'skeleton':
        fp = req.get('file', '').strip().lstrip('./')
        row = db.execute('SELECT skel_text, est_tokens FROM files WHERE file_path = ? OR file_path LIKE ? ORDER BY length(file_path) LIMIT 1', (fp, f'%/{fp}')).fetchone()
        print(json.dumps({'ok': bool(row), 'skeleton': row[0] if row else '', 'rawTok': row[1] if row else 0, 'ms': round((time.time() - t0)*1000, 2)}))
        return

    if action == 'slice':
        fp = req.get('file', '').strip().lstrip('./')
        row = db.execute('SELECT file_path, est_tokens FROM files WHERE file_path = ? OR file_path LIKE ? ORDER BY length(file_path) LIMIT 1', (fp, f'%/{fp}')).fetchone()
        if not row:
            print(json.dumps({'ok': False, 'text': 'File not found on remote server'}))
            return
        rel = row[0]
        s_ln = int(req.get('startLine') or 1)
        e_ln = int(req.get('endLine') or (s_ln + 45))
        sym = req.get('symbol')
        if sym:
            srow = db.execute('SELECT start_line, end_line FROM symbols WHERE file_path = ? AND name = ? LIMIT 1', (rel, sym.split('.')[-1])).fetchone()
            if srow:
                s_ln, e_ln = max(1, srow[0] - 2), srow[1] + 2
        with open(os.path.join(root, rel), 'r', encoding='utf-8', errors='ignore') as f:
            all_lines = f.read().splitlines()
        s_ln = max(1, min(s_ln, len(all_lines)))
        e_ln = max(s_ln, min(e_ln, len(all_lines)))
        out = [f"# [REMOTE] {rel} [L{s_ln}-{e_ln} of {len(all_lines)}L]"]
        for idx in range(s_ln - 1, e_ln):
            out.append(f"{idx + 1}: {all_lines[idx]}")
        print(json.dumps({'ok': True, 'text': '\n'.join(out), 'rawTok': row[1], 'ms': round((time.time() - t0)*1000, 2)}))
        return

    if action == 'grep':
        q = req.get('q', '').strip()
        words = [re.escape(w) for w in q.split() if len(w) >= 2 and w.lower() not in {'button','btn','link','page','code','file'}]
        if not words:
            words = [re.escape(q)]
        pat = re.compile('|'.join(words), re.IGNORECASE)
        matches = []
        for (rel,) in db.execute('SELECT file_path FROM files ORDER BY file_path'):
            if len(matches) >= 25:
                break
            try:
                with open(os.path.join(root, rel), 'r', encoding='utf-8', errors='ignore') as f:
                    txt = f.read()
            except OSError:
                continue
            if not pat.search(txt):
                continue
            for idx, line in enumerate(txt.splitlines()):
                if pat.search(line):
                    matches.append({'filePath': rel, 'line': idx + 1, 'preview': line.strip()[:120]})
                    if len(matches) >= 25:
                        break
        print(json.dumps({'ok': True, 'matches': matches, 'ms': round((time.time() - t0)*1000, 2)}))

if __name__ == '__main__':
    main()
`;export function loadRemoteServers(){const _0x374920=a31_0x4c0785;try{if(!a31_0x1f4d38[_0x374920(0x1e3)](SERVERS_FILE))return[];const _0x289d7e=JSON[_0x374920(0x188)](a31_0x1f4d38['readFileSync'](SERVERS_FILE,_0x374920(0x1c8)));return _0x289d7e[_0x374920(0x1c4)]??[];}catch{return[];}}const isPastedKey=_0x42e7af=>Boolean(_0x42e7af&&_0x42e7af[a31_0x4c0785(0x1ad)](a31_0x4c0785(0x17a)));export function sealStoredServers(){const _0x3187ec=a31_0x4c0785;if(process[_0x3187ec(0x181)]!=='win32')return;const _0x15aace=loadRemoteServers();if(_0x15aace[_0x3187ec(0x1ae)](_0x522e53=>_0x522e53['password']||isPastedKey(_0x522e53[_0x3187ec(0x198)])))saveRemoteServers(_0x15aace);}function sealServer(_0x48e8a5){const _0x1ebfdd=a31_0x4c0785;if(process[_0x1ebfdd(0x181)]!==_0x1ebfdd(0x1e2))return _0x48e8a5;const _0xfe6a1={..._0x48e8a5};return _0xfe6a1['password']&&(_0xfe6a1[_0x1ebfdd(0x1ee)]=sealSecret(_0xfe6a1[_0x1ebfdd(0x1f8)]),delete _0xfe6a1[_0x1ebfdd(0x1f8)]),isPastedKey(_0xfe6a1[_0x1ebfdd(0x198)])&&(_0xfe6a1[_0x1ebfdd(0x18a)]=sealSecret(_0xfe6a1[_0x1ebfdd(0x198)]),delete _0xfe6a1['privateKeyPath']),_0xfe6a1;}export function saveRemoteServers(_0x42c36e){const _0x5d9354=a31_0x4c0785;a31_0x1f4d38[_0x5d9354(0x1a0)](CONFIG_DIR,{'recursive':!![]});const _0x457010=SERVERS_FILE+'.'+process[_0x5d9354(0x1a9)]+'.tmp';a31_0x1f4d38[_0x5d9354(0x185)](_0x457010,JSON[_0x5d9354(0x1b1)]({'servers':_0x42c36e[_0x5d9354(0x19a)](sealServer)},null,0x2)+'\x0a',{'encoding':_0x5d9354(0x1c8),'mode':0x180}),a31_0x1f4d38[_0x5d9354(0x1bf)](_0x457010,SERVERS_FILE);}export function publicServer(_0x5e636b){const _0x272624=a31_0x4c0785,{password:_0x4c94c3,protectedPassword:_0x484623,protectedPrivateKey:_0x1cdeeb,..._0x2a58cc}=_0x5e636b;if(isPastedKey(_0x2a58cc['privateKeyPath']))_0x2a58cc[_0x272624(0x198)]='(pasted\x20key)';return _0x2a58cc;}export function upsertRemoteServer(_0x5152e1){const _0x46bf31=a31_0x4c0785,_0x5f29cf=(_0x5152e1['id']||_0x5152e1[_0x46bf31(0x1bd)]||_0x5152e1[_0x46bf31(0x19c)])[_0x46bf31(0x19f)]()[_0x46bf31(0x1d9)](/[^a-z0-9_-]+/g,'-')[_0x46bf31(0x1d9)](/^-+|-+$/g,'')||_0x46bf31(0x19b),_0x59eec8=loadRemoteServers(),_0x3ef8ab={'id':_0x5f29cf,'label':_0x5152e1[_0x46bf31(0x1bd)]||_0x5152e1['host'],'host':_0x5152e1['host'][_0x46bf31(0x1e1)](),'port':Number(_0x5152e1[_0x46bf31(0x1e4)]||0x16),'username':_0x5152e1[_0x46bf31(0x1fb)][_0x46bf31(0x1e1)]()||_0x46bf31(0x18c),'authType':_0x5152e1['authType'],'password':_0x5152e1['password'],'privateKeyPath':_0x5152e1[_0x46bf31(0x198)],'remotePath':_0x5152e1[_0x46bf31(0x179)]['trim']()||_0x46bf31(0x1b3),'addedAt':new Date()[_0x46bf31(0x178)]()},_0x262eba=_0x59eec8[_0x46bf31(0x1b7)](_0x1e055b=>_0x1e055b['id']===_0x5f29cf);if(_0x262eba>=0x0)_0x59eec8[_0x262eba]=_0x3ef8ab;else _0x59eec8[_0x46bf31(0x1aa)](_0x3ef8ab);return saveRemoteServers(_0x59eec8),_0x3ef8ab;}function a31_0x17dc(){const _0x42fe0b=['symbols','search','exec','2779023htdWIK','subdirs','new','6yUgGVS','hostVerifier','Remote\x20command\x20exited\x20with\x20code\x20','157610yjMLNh','get','values','replace','discoverProjects','shortcuts','resolve','concat','7677AZAxAk','line','toString','trim','win32','existsSync','port','has','resolvePrivateKeyCandidates','currentDir','10tFQNdR','Client','close','length','startLine','searchSymbols','protectedPassword','.txt','runRemoteAction','\x20has\x20changed\x20(now\x20','~/.everything-code-remote\x20(VPS\x20RAM/SSD)','7242100qTdfHr','No\x20SSH\x20private\x20keys\x20found\x20in\x20~/.ssh.\x20Provide\x20a\x20private\x20key\x20path\x20or\x20use\x20Password\x20auth.','data','endsWith','find','password','delete','text','username','getFileSkeleton','.everything-code','langs','startsWith','closeAll','srv','networkTotalMs','now','readSurgicalSlice','toISOString','remotePath','PRIVATE\x20KEY','clear','670540AcPwbr','13448mWZzLJ','filter','SSH\x20authentication\x20failed','lines','platform','end','isFile','ready','writeFileSync','listRemoteDirectory','sync','parse','codeFilesHere','protectedPrivateKey','statSync','root','grep','mkdir\x20-p\x20~/.everything-code-remote\x20&&\x20cat\x20>\x20~/.everything-code-remote/agent_v7.py\x20&&\x20chmod\x20700\x20~/.everything-code-remote/agent_v7.py','matches','set','ensureAgentUploaded','size','skeleton','scopeUri','.ssh','discover','match','privateKeyPath',').\x20Nothing\x20was\x20sent.\x20','map','remote-vps','host','skelTok','files','toLowerCase','mkdirSync','.pub','homedir','getConnectedClient','symbolName','add','rawTok','readFileSync','11918501VgOySn','pid','push','projects','parentDir','includes','some','.old','max','stringify','grepCode','/var/www/html','known_hosts','authType','The\x20identity\x20of\x20','findIndex','preview','name','ssh://','connKey','execOverSsh','label','agentDeployed','renameSync','clients','filePath','unchanged','config','servers','34302565YQoHpw','slice','14ozHgYX','utf8','endLine','once','join','Please\x20enter\x20the\x20SSH\x20password.'];a31_0x17dc=function(){return _0x42fe0b;};return a31_0x17dc();}export function removeRemoteServer(_0x357cfa){const _0x35d17c=a31_0x4c0785,_0x5d0c1b=_0x357cfa[_0x35d17c(0x1d9)](/^ssh:\/\//i,'')[_0x35d17c(0x1e1)]()[_0x35d17c(0x19f)](),_0x3f199c=loadRemoteServers(),_0x14bb6c=_0x3f199c['filter'](_0x5da530=>_0x5da530['id'][_0x35d17c(0x19f)]()!==_0x5d0c1b);saveRemoteServers(_0x14bb6c);for(const _0x1aa851 of _0x3f199c[_0x35d17c(0x17e)](_0x2aa812=>_0x2aa812['id']['toLowerCase']()===_0x5d0c1b)){const _0x2cba4b=_0x13c2f0=>_0x13c2f0[_0x35d17c(0x19c)][_0x35d17c(0x19f)]()===_0x1aa851[_0x35d17c(0x19c)][_0x35d17c(0x19f)]()&&_0x13c2f0['port']===_0x1aa851[_0x35d17c(0x1e4)];if(!_0x14bb6c['some'](_0x2cba4b))forgetServerIdentity(_0x1aa851[_0x35d17c(0x19c)],_0x1aa851[_0x35d17c(0x1e4)]);}return _0x14bb6c[_0x35d17c(0x1eb)]!==_0x3f199c[_0x35d17c(0x1eb)];}export function findRemoteServer(_0x45fa0d){const _0x4511b0=a31_0x4c0785,_0x1fd474=_0x45fa0d[_0x4511b0(0x1d9)](/^ssh:\/\//i,'')[_0x4511b0(0x1e1)]()[_0x4511b0(0x19f)]();return loadRemoteServers()[_0x4511b0(0x1f7)](_0xa4168e=>_0xa4168e['id'][_0x4511b0(0x19f)]()===_0x1fd474||_0xa4168e['label'][_0x4511b0(0x19f)]()===_0x1fd474||_0xa4168e[_0x4511b0(0x19c)]['toLowerCase']()===_0x1fd474);}export function listLocalSshKeys(){const _0x4ce931=a31_0x4c0785,_0x2f0313=a31_0x5d1c6a['join'](a31_0x4a37ff['homedir'](),_0x4ce931(0x195)),_0xf2bb5d=[];try{if(!a31_0x1f4d38[_0x4ce931(0x1e3)](_0x2f0313))return _0xf2bb5d;for(const _0x5df849 of a31_0x1f4d38['readdirSync'](_0x2f0313,{'withFileTypes':!![]})){if(!_0x5df849[_0x4ce931(0x183)]())continue;const _0x2aeff3=_0x5df849[_0x4ce931(0x1b9)]['toLowerCase']();if(_0x2aeff3[_0x4ce931(0x1f6)]('.pub')||_0x2aeff3[_0x4ce931(0x1ff)](_0x4ce931(0x1b4))||_0x2aeff3===_0x4ce931(0x1c3)||_0x2aeff3==='authorized_keys'||_0x2aeff3[_0x4ce931(0x1f6)](_0x4ce931(0x1af))||_0x2aeff3['endsWith'](_0x4ce931(0x1ef)))continue;const _0x421af7=a31_0x5d1c6a['join'](_0x2f0313,_0x5df849['name']);try{const _0x2b5cb2=a31_0x1f4d38[_0x4ce931(0x18b)](_0x421af7);if(_0x2b5cb2[_0x4ce931(0x192)]<0x40||_0x2b5cb2[_0x4ce931(0x192)]>0x8000)continue;const _0x432e68=a31_0x1f4d38[_0x4ce931(0x1a7)](_0x421af7,_0x4ce931(0x1c8))[_0x4ce931(0x1c6)](0x0,0x60);_0x432e68[_0x4ce931(0x1ad)](_0x4ce931(0x17a))&&_0xf2bb5d['push']({'name':_0x5df849[_0x4ce931(0x1b9)],'path':_0x421af7[_0x4ce931(0x1d9)](/\\/g,'/')});}catch{}}}catch{}return _0xf2bb5d;}function normalizePastedPrivateKey(_0x11c63e){const _0x1cb29b=a31_0x4c0785,_0x58908c=_0x11c63e['trim']();if(!_0x58908c[_0x1cb29b(0x1ad)](_0x1cb29b(0x17a)))return null;const _0x245696=/^(-----BEGIN [A-Z0-9 ]+PRIVATE KEY-----)\s*([\s\S]+?)\s*(-----END [A-Z0-9 ]+PRIVATE KEY-----)$/[_0x1cb29b(0x1cf)](_0x58908c);if(!_0x245696)return Buffer['from'](_0x58908c,_0x1cb29b(0x1c8));const _0x5aa400=_0x245696[0x2]['replace'](/\s+/g,''),_0x1cfb84=_0x5aa400[_0x1cb29b(0x197)](/.{1,70}/g)?.[_0x1cb29b(0x1cb)]('\x0a')??_0x5aa400;return Buffer['from'](_0x245696[0x1]+'\x0a'+_0x1cfb84+'\x0a'+_0x245696[0x3]+'\x0a',_0x1cb29b(0x1c8));}class ServerIdentityError extends Error{}class RemoteSshPool{['clients']=new Map();[a31_0x4c0785(0x1be)]=new Set();['resolvePrivateKeyCandidates'](_0x42366a){const _0x3b9d49=a31_0x4c0785,_0x588135=[],_0x253230=new Set(),_0x3abd23=_0x34a22e=>{const _0x4ce7c9=a31_0x2ec4,_0x74b7d8=_0x34a22e[_0x4ce7c9(0x1e0)]('utf8')['trim']();if(!_0x74b7d8||_0x253230[_0x4ce7c9(0x1e5)](_0x74b7d8))return;_0x253230[_0x4ce7c9(0x1a5)](_0x74b7d8),_0x588135[_0x4ce7c9(0x1aa)](_0x34a22e);},_0x41f799=(_0x42366a??'')[_0x3b9d49(0x1e1)]()[_0x3b9d49(0x1d9)](/^["']+|["']+$/g,'')[_0x3b9d49(0x1e1)]();if(_0x41f799){const _0x212d65=normalizePastedPrivateKey(_0x41f799);if(_0x212d65)_0x3abd23(_0x212d65);else{const _0x497e6b=_0x41f799[_0x3b9d49(0x19f)]()[_0x3b9d49(0x1f6)](_0x3b9d49(0x1a1))?_0x41f799[_0x3b9d49(0x1c6)](0x0,-0x4):_0x41f799,_0x2c9779=[_0x497e6b['startsWith']('~')?a31_0x5d1c6a[_0x3b9d49(0x1cb)](a31_0x4a37ff[_0x3b9d49(0x1a2)](),_0x497e6b[_0x3b9d49(0x1c6)](0x1)):a31_0x5d1c6a[_0x3b9d49(0x1dc)](_0x497e6b),a31_0x5d1c6a[_0x3b9d49(0x1cb)](a31_0x4a37ff[_0x3b9d49(0x1a2)](),_0x3b9d49(0x195),_0x497e6b),_0x41f799['startsWith']('~')?a31_0x5d1c6a[_0x3b9d49(0x1cb)](a31_0x4a37ff[_0x3b9d49(0x1a2)](),_0x41f799[_0x3b9d49(0x1c6)](0x1)):a31_0x5d1c6a['resolve'](_0x41f799)];for(const _0x3cbe0e of _0x2c9779){if(a31_0x1f4d38[_0x3b9d49(0x1e3)](_0x3cbe0e)&&a31_0x1f4d38[_0x3b9d49(0x18b)](_0x3cbe0e)[_0x3b9d49(0x183)]())try{const _0x1477ea=a31_0x1f4d38['readFileSync'](_0x3cbe0e);if(_0x1477ea[_0x3b9d49(0x1e0)]('utf8',0x0,0x60)['includes'](_0x3b9d49(0x17a))){_0x3abd23(_0x1477ea);break;}}catch{}}}}for(const _0x1189f7 of listLocalSshKeys()){try{_0x3abd23(a31_0x1f4d38[_0x3b9d49(0x1a7)](_0x1189f7['path']));}catch{}}return _0x588135;}['tryConnectOnce'](_0x5482af,_0x20ddb8){const _0x1dd348=a31_0x4c0785,_0x155ebf=createRequire(import.meta.url)('ssh2'),_0x3239fe=new _0x155ebf[(_0x1dd348(0x1e9))](),_0x499aa2={'host':_0x5482af[_0x1dd348(0x19c)],'port':_0x5482af[_0x1dd348(0x1e4)]||0x16,'username':_0x5482af['username'],'readyTimeout':0x2ee0,'keepaliveInterval':0x3a98,..._0x20ddb8},_0x54d4ee=_0x5482af[_0x1dd348(0x1e4)]||0x16;let _0x5d833f='',_0x265e65=null;return _0x499aa2[_0x1dd348(0x1d4)]=_0x300c46=>{const _0x533511=_0x1dd348;try{_0x5d833f=fingerprintOf(_0x300c46);if(checkServerIdentity(_0x5482af['host'],_0x54d4ee,_0x5d833f)!=='changed')return!![];_0x265e65=new ServerIdentityError(_0x533511(0x1b6)+_0x5482af['host']+':'+_0x54d4ee+_0x533511(0x1f1)+_0x5d833f+_0x533511(0x199)+'If\x20you\x20reinstalled\x20this\x20server,\x20remove\x20it\x20from\x20Everything\x20Code\x20and\x20add\x20it\x20again;\x20otherwise\x20do\x20not\x20connect.');}catch(_0x2080e5){_0x265e65=new ServerIdentityError(_0x2080e5 instanceof Error?_0x2080e5['message']:String(_0x2080e5));}return![];},new Promise((_0x4aafdf,_0x229c59)=>{const _0x1eb5fd=_0x1dd348;_0x3239fe[_0x1eb5fd(0x1ca)](_0x1eb5fd(0x184),()=>{const _0x524fae=_0x1eb5fd;checkServerIdentity(_0x5482af[_0x524fae(0x19c)],_0x54d4ee,_0x5d833f)===_0x524fae(0x1d2)&&rememberServerIdentity(_0x5482af[_0x524fae(0x19c)],_0x54d4ee,_0x5d833f),_0x4aafdf(_0x3239fe);}),_0x3239fe['once']('error',_0x4d2f6e=>{try{_0x3239fe['end']();}catch{}_0x229c59(_0x265e65??_0x4d2f6e);}),_0x3239fe['connect'](_0x499aa2);});}[a31_0x4c0785(0x1bb)](_0x26fe26){const _0x2885aa=a31_0x4c0785;return _0x26fe26[_0x2885aa(0x1fb)]+'@'+_0x26fe26['host']+':'+(_0x26fe26[_0x2885aa(0x1e4)]||0x16)+':'+_0x26fe26[_0x2885aa(0x1b5)]+':'+(_0x26fe26[_0x2885aa(0x198)]??'');}async[a31_0x4c0785(0x1a3)](_0x451e52){const _0x461609=a31_0x4c0785,_0x37c151=this['connKey'](_0x451e52),_0x52d70d=this[_0x461609(0x1c0)][_0x461609(0x1d7)](_0x37c151);if(_0x52d70d)return _0x52d70d;const _0x49bf98=[],_0x41414a=_0x451e52[_0x461609(0x1f8)]||(_0x451e52['protectedPassword']?openSecret(_0x451e52[_0x461609(0x1ee)]):'');if(_0x451e52[_0x461609(0x1b5)]===_0x461609(0x1f8)&&_0x41414a)_0x49bf98[_0x461609(0x1aa)]({'password':_0x41414a});else{const _0x3ad3d3=_0x451e52[_0x461609(0x18a)]?openSecret(_0x451e52[_0x461609(0x18a)]):_0x451e52['privateKeyPath'];for(const _0x1ae0b7 of this[_0x461609(0x1e6)](_0x3ad3d3)){_0x49bf98['push']({'privateKey':_0x1ae0b7});}_0x41414a&&_0x49bf98[_0x461609(0x1aa)]({'password':_0x41414a});}if(_0x49bf98[_0x461609(0x1eb)]===0x0)throw new Error(_0x451e52['authType']===_0x461609(0x1f8)?_0x461609(0x1cc):_0x461609(0x1f4));let _0x14bfd9;for(const _0x2b885a of _0x49bf98){try{const _0x59f627=await this['tryConnectOnce'](_0x451e52,_0x2b885a);return _0x59f627[_0x461609(0x1ca)](_0x461609(0x1ea),()=>{const _0x28f4d6=_0x461609;this['clients'][_0x28f4d6(0x1f9)](_0x37c151),this[_0x28f4d6(0x1be)]['delete'](_0x37c151);}),this[_0x461609(0x1c0)]['set'](_0x37c151,_0x59f627),_0x59f627;}catch(_0x1e09cc){_0x14bfd9=_0x1e09cc;if(_0x1e09cc instanceof ServerIdentityError)break;}}throw _0x14bfd9 instanceof Error?_0x14bfd9:new Error(String(_0x14bfd9??_0x461609(0x17f)));}[a31_0x4c0785(0x1bc)](_0x40fac5,_0x1a9463,_0xbdb285){return new Promise((_0x1a9b82,_0x3ef266)=>{const _0x29b6f4=a31_0x2ec4;_0x40fac5[_0x29b6f4(0x1cf)](_0x1a9463,(_0x211ae8,_0xc20fe1)=>{const _0x14e3d1=_0x29b6f4;if(_0x211ae8)return _0x3ef266(_0x211ae8);const _0x4fcb41=[],_0xcd5834=[];_0xc20fe1['on']('data',_0x214304=>_0x4fcb41[_0x14e3d1(0x1aa)](_0x214304)),_0xc20fe1['stderr']['on'](_0x14e3d1(0x1f5),_0xb636c6=>_0xcd5834[_0x14e3d1(0x1aa)](_0xb636c6)),_0xc20fe1['on'](_0x14e3d1(0x1ea),_0xa322f4=>{const _0x1d19e5=_0x14e3d1,_0x2f79f5=Buffer[_0x1d19e5(0x1dd)](_0x4fcb41)[_0x1d19e5(0x1e0)](_0x1d19e5(0x1c8))[_0x1d19e5(0x1e1)](),_0x53ef91=Buffer[_0x1d19e5(0x1dd)](_0xcd5834)['toString']('utf8')['trim']();if(_0xa322f4!==0x0&&!_0x2f79f5)return _0x3ef266(new Error(_0x53ef91||_0x1d19e5(0x1d5)+_0xa322f4));_0x1a9b82(_0x2f79f5);}),_0xbdb285!==undefined&&_0xc20fe1['write'](_0xbdb285),_0xc20fe1[_0x14e3d1(0x182)]();});});}async[a31_0x4c0785(0x191)](_0x214489,_0x55c88b){const _0x5be0de=a31_0x4c0785,_0xbaee03=this[_0x5be0de(0x1bb)](_0x214489);if(this[_0x5be0de(0x1be)][_0x5be0de(0x1e5)](_0xbaee03))return;await this['execOverSsh'](_0x55c88b,_0x5be0de(0x18e),REMOTE_AGENT_PY),this[_0x5be0de(0x1be)]['add'](_0xbaee03);}async['runRemoteAction'](_0x121153,_0x126c23){const _0x3e3cde=a31_0x4c0785,_0x3919d4=performance[_0x3e3cde(0x176)](),_0x24e1a3=await this[_0x3e3cde(0x1a3)](_0x121153);await this[_0x3e3cde(0x191)](_0x121153,_0x24e1a3);const _0x32fe25=JSON[_0x3e3cde(0x1b1)]({'root':_0x121153[_0x3e3cde(0x179)]||'/',..._0x126c23}),_0x1b9e52=await this[_0x3e3cde(0x1bc)](_0x24e1a3,'python3\x20~/.everything-code-remote/agent_v7.py',_0x32fe25),_0x2749a1=JSON['parse'](_0x1b9e52);return _0x2749a1[_0x3e3cde(0x175)]=performance[_0x3e3cde(0x176)]()-_0x3919d4,_0x2749a1;}async[a31_0x4c0785(0x1da)](_0x19a746){const _0x1a68f2=a31_0x4c0785,_0xc56cde=await this[_0x1a68f2(0x1f0)](_0x19a746,{'action':_0x1a68f2(0x196)});return{'projects':_0xc56cde[_0x1a68f2(0x1ab)]??[],'ms':Number(_0xc56cde['networkTotalMs']||_0xc56cde['ms']||0x0)};}async[a31_0x4c0785(0x186)](_0xa7cb59,_0x581107='/'){const _0x402116=a31_0x4c0785,_0x583e93=await this['runRemoteAction'](_0xa7cb59,{'action':'ls','dir':_0x581107});return{'currentDir':String(_0x583e93[_0x402116(0x1e7)]||'/'),'parentDir':String(_0x583e93[_0x402116(0x1ac)]||''),'shortcuts':_0x583e93[_0x402116(0x1db)]??['/'],'subdirs':_0x583e93[_0x402116(0x1d1)]??[],'codeFilesHere':Number(_0x583e93[_0x402116(0x189)]||0x0),'ms':Number(_0x583e93[_0x402116(0x175)]||_0x583e93['ms']||0x0)};}[a31_0x4c0785(0x173)](){const _0x340629=a31_0x4c0785;for(const _0x5d7f90 of this[_0x340629(0x1c0)][_0x340629(0x1d8)]()){_0x5d7f90['end']();}this['clients'][_0x340629(0x17b)](),this[_0x340629(0x1be)][_0x340629(0x17b)]();}}export const sharedRemoteSshPool=new RemoteSshPool();const remoteStatsCache=new Map();export class RemoteServerEngineAdapter{['srv'];[a31_0x4c0785(0x194)];constructor(_0x32a664){const _0xc502f2=a31_0x4c0785;this[_0xc502f2(0x174)]=_0x32a664,this[_0xc502f2(0x194)]=_0xc502f2(0x1ba)+_0x32a664['id'];}async['getStatsAndSync'](_0x25fbb9=![]){const _0x1f7036=a31_0x4c0785,_0x27a44c=Date[_0x1f7036(0x176)](),_0x3294c9=remoteStatsCache[_0x1f7036(0x1d7)](this[_0x1f7036(0x174)]['id']);if(!_0x25fbb9&&_0x3294c9&&_0x27a44c-_0x3294c9['at']<0x4e20)return _0x3294c9[_0x1f7036(0x1f5)];const _0x54ff0a=await sharedRemoteSshPool[_0x1f7036(0x1f0)](this[_0x1f7036(0x174)],{'action':'stats','force':_0x25fbb9}),_0x46c639=Number(_0x54ff0a['rawTok']||0x0),_0x316598=Number(_0x54ff0a[_0x1f7036(0x19d)]||0x0),_0x35c6d5=_0x46c639>0x0?(_0x46c639-_0x316598)/_0x46c639*0x64:0x0,_0x1b9c8d={'index':{'rootDir':this[_0x1f7036(0x174)][_0x1f7036(0x1fb)]+'@'+this[_0x1f7036(0x174)][_0x1f7036(0x19c)]+':'+this[_0x1f7036(0x174)]['remotePath'],'dbPath':_0x1f7036(0x1f2),'indexedFiles':Number(_0x54ff0a[_0x1f7036(0x19e)]||0x0),'totalSymbols':Number(_0x54ff0a[_0x1f7036(0x1cd)]||0x0),'totalLines':Number(_0x54ff0a[_0x1f7036(0x180)]||0x0),'totalRawTokens':_0x46c639,'totalSkeletonTokens':_0x316598,'compressionRatioPercent':_0x35c6d5,'lastIndexDurationMs':Number(_0x54ff0a[_0x1f7036(0x187)]?.['ms']||_0x54ff0a['networkTotalMs']||0x0),'watcherActive':!![],'languages':_0x54ff0a[_0x1f7036(0x1fe)]||{},'subFileDelta':{'totalSymbolUpdates':0x0,'unchangedSymbolsReused':Number(_0x54ff0a[_0x1f7036(0x187)]?.[_0x1f7036(0x1c2)]>=0x0?_0x54ff0a[_0x1f7036(0x187)][_0x1f7036(0x1c2)]:_0x54ff0a['files']||0x0),'shiftedOnlySymbols':0x0,'recomputedSymbols':Number(_0x54ff0a['sync']?.['updated']||0x0)}},'metrics':{'queriesCount':0x0,'rawEquivalentTokens':0x0,'sentCompactTokens':0x0,'savedTokens':0x0,'savingsPercent':0x0,'avgLatencyMs':Number(_0x54ff0a['networkTotalMs']||0x0),'lifetimeQueries':0x0,'lifetimeRawTokens':_0x46c639,'lifetimeSentTokens':_0x316598,'lifetimeSavedTokens':Math[_0x1f7036(0x1b0)](0x0,_0x46c639-_0x316598),'lifetimeSavingsPercent':_0x35c6d5}};return remoteStatsCache[_0x1f7036(0x190)](this[_0x1f7036(0x174)]['id'],{'at':_0x27a44c,'data':_0x1b9c8d}),_0x1b9c8d;}async[a31_0x4c0785(0x1ed)](_0x10aae6){const _0x115d2f=a31_0x4c0785,_0x411062=await sharedRemoteSshPool[_0x115d2f(0x1f0)](this['srv'],{'action':_0x115d2f(0x1ce),'q':_0x10aae6}),_0x70f508=_0x411062['hits']||[];return{'elapsedMs':Number(_0x411062['networkTotalMs']||_0x411062['ms']||0x0),'hits':_0x70f508[_0x115d2f(0x19a)](([_0xcc9c1c,_0x5139dd,_0x281367,_0x387c2f,_0x4f7f20,_0x277ca3])=>({'filePath':_0xcc9c1c,'name':_0x5139dd,'parentName':null,'kind':_0x281367,'signature':_0x387c2f,'startLine':_0x4f7f20,'endLine':_0x277ca3,'docSummary':'['+this[_0x115d2f(0x174)][_0x115d2f(0x1bd)]+']','tags':[],'exported':!![],'calls':[],'score':0x50}))};}async[a31_0x4c0785(0x1b2)](_0x413402){const _0x42e7d2=a31_0x4c0785,_0x8ecbe3=await sharedRemoteSshPool[_0x42e7d2(0x1f0)](this[_0x42e7d2(0x174)],{'action':_0x42e7d2(0x18d),'q':_0x413402}),_0x4f5b7c=_0x8ecbe3[_0x42e7d2(0x18f)]||[];return{'elapsedMs':Number(_0x8ecbe3[_0x42e7d2(0x175)]||_0x8ecbe3['ms']||0x0),'matches':_0x4f5b7c[_0x42e7d2(0x19a)](_0x54253a=>({'filePath':_0x54253a['filePath'],'line':_0x54253a[_0x42e7d2(0x1df)],'preview':_0x54253a[_0x42e7d2(0x1b8)],'enclosingSymbol':null}))};}async[a31_0x4c0785(0x1fc)](_0x1b0c37){const _0xbc73c2=a31_0x4c0785,_0x24d28d=await sharedRemoteSshPool[_0xbc73c2(0x1f0)](this[_0xbc73c2(0x174)],{'action':_0xbc73c2(0x193),'file':_0x1b0c37});if(!_0x24d28d['ok'])return null;return{'skeleton':_0x24d28d[_0xbc73c2(0x193)],'rawTokens':Number(_0x24d28d[_0xbc73c2(0x1a6)]||0x1f4),'elapsedMs':Number(_0x24d28d[_0xbc73c2(0x175)]||0x0)};}async[a31_0x4c0785(0x177)](_0x36701e){const _0x286081=a31_0x4c0785,_0x4147ff=await sharedRemoteSshPool[_0x286081(0x1f0)](this[_0x286081(0x174)],{'action':_0x286081(0x1c6),'file':_0x36701e[_0x286081(0x1c1)],'symbol':_0x36701e[_0x286081(0x1a4)],'startLine':_0x36701e[_0x286081(0x1ec)],'endLine':_0x36701e[_0x286081(0x1c9)]});if(!_0x4147ff['ok'])return null;return{'text':_0x4147ff[_0x286081(0x1fa)],'rawTokens':Number(_0x4147ff[_0x286081(0x1a6)]||0x320),'elapsedMs':Number(_0x4147ff[_0x286081(0x175)]||0x0)};}}
