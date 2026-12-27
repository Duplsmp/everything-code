const a31_0x318eb6=a31_0x5019;(function(_0x36cbe0,_0x3c38b3){const _0x533390=a31_0x5019,_0x279c78=_0x36cbe0();while(!![]){try{const _0x1150b5=-parseInt(_0x533390(0xa9))/0x1*(-parseInt(_0x533390(0xe9))/0x2)+parseInt(_0x533390(0xcf))/0x3+-parseInt(_0x533390(0x95))/0x4*(-parseInt(_0x533390(0xa6))/0x5)+parseInt(_0x533390(0xe4))/0x6*(parseInt(_0x533390(0x11a))/0x7)+-parseInt(_0x533390(0x9c))/0x8*(-parseInt(_0x533390(0x101))/0x9)+parseInt(_0x533390(0x106))/0xa+parseInt(_0x533390(0xf5))/0xb*(-parseInt(_0x533390(0xb4))/0xc);if(_0x1150b5===_0x3c38b3)break;else _0x279c78['push'](_0x279c78['shift']());}catch(_0x3f0a65){_0x279c78['push'](_0x279c78['shift']());}}}(a31_0x1de4,0x89dd7));import a31_0x1c1e69 from'node:fs';import a31_0xd67cf8 from'node:os';import a31_0x17d755 from'node:path';import{performance}from'node:perf_hooks';import{Client}from'ssh2';import{openSecret,sealSecret}from'./secret-store.js';import{checkServerIdentity,fingerprintOf,forgetServerIdentity,rememberServerIdentity}from'./ssh-trust.js';const CONFIG_DIR=a31_0x17d755['join'](a31_0xd67cf8[a31_0x318eb6(0xb0)](),a31_0x318eb6(0x97)),SERVERS_FILE=a31_0x17d755['join'](CONFIG_DIR,a31_0x318eb6(0x10e)),REMOTE_AGENT_PY=String[a31_0x318eb6(0x8d)]`#!/usr/bin/env python3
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
`;export function loadRemoteServers(){const _0x470d5f=a31_0x318eb6;try{if(!a31_0x1c1e69[_0x470d5f(0xaf)](SERVERS_FILE))return[];const _0x10ee7c=JSON[_0x470d5f(0xa2)](a31_0x1c1e69[_0x470d5f(0xca)](SERVERS_FILE,'utf8'));return _0x10ee7c['servers']??[];}catch{return[];}}const isPastedKey=_0x3c1d07=>Boolean(_0x3c1d07&&_0x3c1d07[a31_0x318eb6(0x107)](a31_0x318eb6(0xad)));export function sealStoredServers(){const _0x158ac5=a31_0x318eb6;if(process['platform']!==_0x158ac5(0xa4))return;const _0x49d52d=loadRemoteServers();if(_0x49d52d[_0x158ac5(0xa7)](_0x574c5c=>_0x574c5c[_0x158ac5(0xed)]||isPastedKey(_0x574c5c['privateKeyPath'])))saveRemoteServers(_0x49d52d);}function sealServer(_0x55f07a){const _0x1d6a53=a31_0x318eb6;if(process[_0x1d6a53(0x9f)]!=='win32')return _0x55f07a;const _0x1823fe={..._0x55f07a};return _0x1823fe[_0x1d6a53(0xed)]&&(_0x1823fe[_0x1d6a53(0x96)]=sealSecret(_0x1823fe[_0x1d6a53(0xed)]),delete _0x1823fe[_0x1d6a53(0xed)]),isPastedKey(_0x1823fe['privateKeyPath'])&&(_0x1823fe[_0x1d6a53(0xa3)]=sealSecret(_0x1823fe['privateKeyPath']),delete _0x1823fe[_0x1d6a53(0xd7)]),_0x1823fe;}export function saveRemoteServers(_0xb09f03){const _0x1d855b=a31_0x318eb6;a31_0x1c1e69[_0x1d855b(0xb5)](CONFIG_DIR,{'recursive':!![]});const _0x4f9407=SERVERS_FILE+'.'+process[_0x1d855b(0xce)]+_0x1d855b(0xa0);a31_0x1c1e69[_0x1d855b(0x99)](_0x4f9407,JSON[_0x1d855b(0xb7)]({'servers':_0xb09f03['map'](sealServer)},null,0x2)+'\x0a',{'encoding':_0x1d855b(0xa8),'mode':0x180}),a31_0x1c1e69[_0x1d855b(0xc9)](_0x4f9407,SERVERS_FILE);}export function publicServer(_0xf978be){const _0x4710c1=a31_0x318eb6,{password:_0x457142,protectedPassword:_0x1dc234,protectedPrivateKey:_0x3ed430,..._0x1790ae}=_0xf978be;if(isPastedKey(_0x1790ae[_0x4710c1(0xd7)]))_0x1790ae['privateKeyPath']=_0x4710c1(0xd1);return _0x1790ae;}export function upsertRemoteServer(_0x4d8b71){const _0x1da84e=a31_0x318eb6,_0x4f78f0=(_0x4d8b71['id']||_0x4d8b71[_0x1da84e(0x90)]||_0x4d8b71[_0x1da84e(0xf0)])[_0x1da84e(0xba)]()['replace'](/[^a-z0-9_-]+/g,'-')['replace'](/^-+|-+$/g,'')||_0x1da84e(0x103),_0x5103a1=loadRemoteServers(),_0x3295fa={'id':_0x4f78f0,'label':_0x4d8b71[_0x1da84e(0x90)]||_0x4d8b71[_0x1da84e(0xf0)],'host':_0x4d8b71[_0x1da84e(0xf0)]['trim'](),'port':Number(_0x4d8b71[_0x1da84e(0x11b)]||0x16),'username':_0x4d8b71[_0x1da84e(0x109)][_0x1da84e(0xe3)]()||_0x1da84e(0x102),'authType':_0x4d8b71[_0x1da84e(0xfc)],'password':_0x4d8b71[_0x1da84e(0xed)],'privateKeyPath':_0x4d8b71[_0x1da84e(0xd7)],'remotePath':_0x4d8b71['remotePath'][_0x1da84e(0xe3)]()||_0x1da84e(0x10f),'addedAt':new Date()['toISOString']()},_0x60c42c=_0x5103a1[_0x1da84e(0xd5)](_0x20334c=>_0x20334c['id']===_0x4f78f0);if(_0x60c42c>=0x0)_0x5103a1[_0x60c42c]=_0x3295fa;else _0x5103a1[_0x1da84e(0xab)](_0x3295fa);return saveRemoteServers(_0x5103a1),_0x3295fa;}function a31_0x5019(_0x451bfc,_0x5d1748){_0x451bfc=_0x451bfc-0x8d;const _0x1de4c6=a31_0x1de4();let _0x501947=_0x1de4c6[_0x451bfc];return _0x501947;}export function removeRemoteServer(_0x2e86c9){const _0x5cceeb=a31_0x318eb6,_0x589674=_0x2e86c9[_0x5cceeb(0xdd)](/^ssh:\/\//i,'')['trim']()['toLowerCase'](),_0x85ca1f=loadRemoteServers(),_0x3b5bd7=_0x85ca1f['filter'](_0x6b8b40=>_0x6b8b40['id'][_0x5cceeb(0xba)]()!==_0x589674);saveRemoteServers(_0x3b5bd7);for(const _0x3c9e23 of _0x85ca1f[_0x5cceeb(0x116)](_0x1bc153=>_0x1bc153['id']['toLowerCase']()===_0x589674)){const _0x407899=_0x44e767=>_0x44e767[_0x5cceeb(0xf0)][_0x5cceeb(0xba)]()===_0x3c9e23[_0x5cceeb(0xf0)][_0x5cceeb(0xba)]()&&_0x44e767[_0x5cceeb(0x11b)]===_0x3c9e23[_0x5cceeb(0x11b)];if(!_0x3b5bd7[_0x5cceeb(0xa7)](_0x407899))forgetServerIdentity(_0x3c9e23[_0x5cceeb(0xf0)],_0x3c9e23['port']);}return _0x3b5bd7[_0x5cceeb(0x98)]!==_0x85ca1f[_0x5cceeb(0x98)];}export function findRemoteServer(_0x3b1ff8){const _0x3a1251=a31_0x318eb6,_0x3b74ba=_0x3b1ff8['replace'](/^ssh:\/\//i,'')[_0x3a1251(0xe3)]()[_0x3a1251(0xba)]();return loadRemoteServers()[_0x3a1251(0xc8)](_0x1f260e=>_0x1f260e['id']['toLowerCase']()===_0x3b74ba||_0x1f260e['label']['toLowerCase']()===_0x3b74ba||_0x1f260e[_0x3a1251(0xf0)]['toLowerCase']()===_0x3b74ba);}function a31_0x1de4(){const _0x52e736=['concat','networkTotalMs','replace','~/.everything-code-remote\x20(VPS\x20RAM/SSD)','name','match','endLine','.txt','trim','2684784UPccMd','once','getConnectedClient','.old','message','4eeNriE','skelTok','path','hits','password','text','connKey','host','runRemoteAction','execOverSsh','unchanged','close','11ZqwyfS','add','clients','parentDir','toString','symbols','.pub','authType','matches','has','statSync','subdirs','5211486YSZQEw','root','remote-vps','Remote\x20command\x20exited\x20with\x20code\x20','No\x20SSH\x20private\x20keys\x20found\x20in\x20~/.ssh.\x20Provide\x20a\x20private\x20key\x20path\x20or\x20use\x20Password\x20auth.','9635430amsrFD','includes','max','username','tryConnectOnce','\x20has\x20changed\x20(now\x20','isFile','map','servers.json','/var/www/html','startsWith','ensureAgentUploaded','stderr','filePath','connect','stats','filter','authorized_keys','write','listRemoteDirectory','14waSZWI','port','raw','new','readdirSync','label','from','line','grep','rawTok','3161044cporPZ','protectedPassword','.everything-code','length','writeFileSync','slice','endsWith','8xkpNbX','values','.ssh','platform','.tmp','size','parse','protectedPrivateKey','win32','delete','5nFgtKc','some','utf8','423716sZiAFC','exec','push','closeAll','PRIVATE\x20KEY','ready','existsSync','homedir','remotePath','data','readSurgicalSlice','47317404bNEYvU','mkdirSync','set','stringify','codeFilesHere','sync','toLowerCase','python3\x20~/.everything-code-remote/agent_v7.py','srv','end','files','scopeUri','error','resolvePrivateKeyCandidates','hostVerifier','clear','skeleton','searchSymbols','search','startLine','find','renameSync','readFileSync','If\x20you\x20reinstalled\x20this\x20server,\x20remove\x20it\x20from\x20Everything\x20Code\x20and\x20add\x20it\x20again;\x20otherwise\x20do\x20not\x20connect.','known_hosts','getStatsAndSync','pid','1297782AoyRmW','now','(pasted\x20key)','get','resolve','agentDeployed','findIndex','grepCode','privateKeyPath','join','shortcuts','symbolName'];a31_0x1de4=function(){return _0x52e736;};return a31_0x1de4();}export function listLocalSshKeys(){const _0x4df791=a31_0x318eb6,_0x761d10=a31_0x17d755['join'](a31_0xd67cf8[_0x4df791(0xb0)](),_0x4df791(0x9e)),_0x3b0caf=[];try{if(!a31_0x1c1e69[_0x4df791(0xaf)](_0x761d10))return _0x3b0caf;for(const _0x1bd5b5 of a31_0x1c1e69[_0x4df791(0x8f)](_0x761d10,{'withFileTypes':!![]})){if(!_0x1bd5b5['isFile']())continue;const _0x2879fe=_0x1bd5b5[_0x4df791(0xdf)]['toLowerCase']();if(_0x2879fe['endsWith'](_0x4df791(0xfb))||_0x2879fe[_0x4df791(0x110)](_0x4df791(0xcc))||_0x2879fe==='config'||_0x2879fe===_0x4df791(0x117)||_0x2879fe[_0x4df791(0x9b)](_0x4df791(0xe7))||_0x2879fe[_0x4df791(0x9b)](_0x4df791(0xe2)))continue;const _0x46284b=a31_0x17d755['join'](_0x761d10,_0x1bd5b5[_0x4df791(0xdf)]);try{const _0x1a10ee=a31_0x1c1e69[_0x4df791(0xff)](_0x46284b);if(_0x1a10ee['size']<0x40||_0x1a10ee[_0x4df791(0xa1)]>0x8000)continue;const _0x3860a8=a31_0x1c1e69[_0x4df791(0xca)](_0x46284b,_0x4df791(0xa8))['slice'](0x0,0x60);_0x3860a8[_0x4df791(0x107)](_0x4df791(0xad))&&_0x3b0caf[_0x4df791(0xab)]({'name':_0x1bd5b5['name'],'path':_0x46284b[_0x4df791(0xdd)](/\\/g,'/')});}catch{}}}catch{}return _0x3b0caf;}function normalizePastedPrivateKey(_0x18725e){const _0x11d11c=a31_0x318eb6,_0x1c830f=_0x18725e[_0x11d11c(0xe3)]();if(!_0x1c830f['includes'](_0x11d11c(0xad)))return null;const _0x175cb3=/^(-----BEGIN [A-Z0-9 ]+PRIVATE KEY-----)\s*([\s\S]+?)\s*(-----END [A-Z0-9 ]+PRIVATE KEY-----)$/['exec'](_0x1c830f);if(!_0x175cb3)return Buffer[_0x11d11c(0x91)](_0x1c830f,_0x11d11c(0xa8));const _0x52c07b=_0x175cb3[0x2][_0x11d11c(0xdd)](/\s+/g,''),_0x518a64=_0x52c07b[_0x11d11c(0xe0)](/.{1,70}/g)?.[_0x11d11c(0xd8)]('\x0a')??_0x52c07b;return Buffer[_0x11d11c(0x91)](_0x175cb3[0x1]+'\x0a'+_0x518a64+'\x0a'+_0x175cb3[0x3]+'\x0a',_0x11d11c(0xa8));}class ServerIdentityError extends Error{}class RemoteSshPool{[a31_0x318eb6(0xf7)]=new Map();['agentDeployed']=new Set();[a31_0x318eb6(0xc1)](_0x49acb9){const _0x22122d=a31_0x318eb6,_0x390e56=[],_0x3ef120=new Set(),_0x2220fa=_0x1b4fea=>{const _0x2f040e=a31_0x5019,_0x500ffd=_0x1b4fea[_0x2f040e(0xf9)](_0x2f040e(0xa8))['trim']();if(!_0x500ffd||_0x3ef120[_0x2f040e(0xfe)](_0x500ffd))return;_0x3ef120[_0x2f040e(0xf6)](_0x500ffd),_0x390e56[_0x2f040e(0xab)](_0x1b4fea);},_0x4f77bd=(_0x49acb9??'')[_0x22122d(0xe3)]()[_0x22122d(0xdd)](/^["']+|["']+$/g,'')[_0x22122d(0xe3)]();if(_0x4f77bd){const _0x4688c0=normalizePastedPrivateKey(_0x4f77bd);if(_0x4688c0)_0x2220fa(_0x4688c0);else{const _0x3206c7=_0x4f77bd[_0x22122d(0xba)]()['endsWith']('.pub')?_0x4f77bd['slice'](0x0,-0x4):_0x4f77bd,_0x41a2ef=[_0x3206c7[_0x22122d(0x110)]('~')?a31_0x17d755['join'](a31_0xd67cf8[_0x22122d(0xb0)](),_0x3206c7[_0x22122d(0x9a)](0x1)):a31_0x17d755[_0x22122d(0xd3)](_0x3206c7),a31_0x17d755[_0x22122d(0xd8)](a31_0xd67cf8[_0x22122d(0xb0)](),'.ssh',_0x3206c7),_0x4f77bd['startsWith']('~')?a31_0x17d755[_0x22122d(0xd8)](a31_0xd67cf8[_0x22122d(0xb0)](),_0x4f77bd[_0x22122d(0x9a)](0x1)):a31_0x17d755['resolve'](_0x4f77bd)];for(const _0x46ee07 of _0x41a2ef){if(a31_0x1c1e69[_0x22122d(0xaf)](_0x46ee07)&&a31_0x1c1e69['statSync'](_0x46ee07)[_0x22122d(0x10c)]())try{const _0x5ccb20=a31_0x1c1e69[_0x22122d(0xca)](_0x46ee07);if(_0x5ccb20['toString'](_0x22122d(0xa8),0x0,0x60)[_0x22122d(0x107)](_0x22122d(0xad))){_0x2220fa(_0x5ccb20);break;}}catch{}}}}for(const _0x3d6523 of listLocalSshKeys()){try{_0x2220fa(a31_0x1c1e69[_0x22122d(0xca)](_0x3d6523[_0x22122d(0xeb)]));}catch{}}return _0x390e56;}[a31_0x318eb6(0x10a)](_0x7abfa5,_0x3b6e36){const _0xf4974d=a31_0x318eb6,_0x1937bf=new Client(),_0x30134c={'host':_0x7abfa5[_0xf4974d(0xf0)],'port':_0x7abfa5[_0xf4974d(0x11b)]||0x16,'username':_0x7abfa5['username'],'readyTimeout':0x2ee0,'keepaliveInterval':0x3a98,..._0x3b6e36},_0x4c8ba2=_0x7abfa5[_0xf4974d(0x11b)]||0x16;let _0x243e6='',_0x27c758=null;return _0x30134c[_0xf4974d(0xc2)]=_0x3e4da6=>{const _0x4afca5=_0xf4974d;try{_0x243e6=fingerprintOf(_0x3e4da6);if(checkServerIdentity(_0x7abfa5[_0x4afca5(0xf0)],_0x4c8ba2,_0x243e6)!=='changed')return!![];_0x27c758=new ServerIdentityError('The\x20identity\x20of\x20'+_0x7abfa5['host']+':'+_0x4c8ba2+_0x4afca5(0x10b)+_0x243e6+').\x20Nothing\x20was\x20sent.\x20'+_0x4afca5(0xcb));}catch(_0x2774bf){_0x27c758=new ServerIdentityError(_0x2774bf instanceof Error?_0x2774bf[_0x4afca5(0xe8)]:String(_0x2774bf));}return![];},new Promise((_0x2da8af,_0x1fad01)=>{const _0x460a4d=_0xf4974d;_0x1937bf[_0x460a4d(0xe5)](_0x460a4d(0xae),()=>{const _0x140c59=_0x460a4d;checkServerIdentity(_0x7abfa5[_0x140c59(0xf0)],_0x4c8ba2,_0x243e6)===_0x140c59(0x8e)&&rememberServerIdentity(_0x7abfa5[_0x140c59(0xf0)],_0x4c8ba2,_0x243e6),_0x2da8af(_0x1937bf);}),_0x1937bf[_0x460a4d(0xe5)](_0x460a4d(0xc0),_0x40904e=>{const _0xab429b=_0x460a4d;try{_0x1937bf[_0xab429b(0xbd)]();}catch{}_0x1fad01(_0x27c758??_0x40904e);}),_0x1937bf[_0x460a4d(0x114)](_0x30134c);});}[a31_0x318eb6(0xef)](_0x3c2fbc){const _0x4ba1ff=a31_0x318eb6;return _0x3c2fbc[_0x4ba1ff(0x109)]+'@'+_0x3c2fbc[_0x4ba1ff(0xf0)]+':'+(_0x3c2fbc[_0x4ba1ff(0x11b)]||0x16)+':'+_0x3c2fbc['authType']+':'+(_0x3c2fbc['privateKeyPath']??'');}async['getConnectedClient'](_0x426897){const _0x53881d=a31_0x318eb6,_0x1b41b3=this['connKey'](_0x426897),_0x2a025b=this['clients']['get'](_0x1b41b3);if(_0x2a025b)return _0x2a025b;const _0x119be5=[],_0x1f0d9f=_0x426897[_0x53881d(0xed)]||(_0x426897['protectedPassword']?openSecret(_0x426897[_0x53881d(0x96)]):'');if(_0x426897[_0x53881d(0xfc)]===_0x53881d(0xed)&&_0x1f0d9f)_0x119be5[_0x53881d(0xab)]({'password':_0x1f0d9f});else{const _0x24764e=_0x426897[_0x53881d(0xa3)]?openSecret(_0x426897[_0x53881d(0xa3)]):_0x426897[_0x53881d(0xd7)];for(const _0x2f4e57 of this['resolvePrivateKeyCandidates'](_0x24764e)){_0x119be5[_0x53881d(0xab)]({'privateKey':_0x2f4e57});}_0x1f0d9f&&_0x119be5[_0x53881d(0xab)]({'password':_0x1f0d9f});}if(_0x119be5[_0x53881d(0x98)]===0x0)throw new Error(_0x426897[_0x53881d(0xfc)]===_0x53881d(0xed)?'Please\x20enter\x20the\x20SSH\x20password.':_0x53881d(0x105));let _0x2a2bb9;for(const _0x10b2a7 of _0x119be5){try{const _0x40080b=await this[_0x53881d(0x10a)](_0x426897,_0x10b2a7);return _0x40080b['once']('close',()=>{const _0x58e1a8=_0x53881d;this[_0x58e1a8(0xf7)]['delete'](_0x1b41b3),this['agentDeployed'][_0x58e1a8(0xa5)](_0x1b41b3);}),this['clients'][_0x53881d(0xb6)](_0x1b41b3,_0x40080b),_0x40080b;}catch(_0x28859c){_0x2a2bb9=_0x28859c;if(_0x28859c instanceof ServerIdentityError)break;}}throw _0x2a2bb9 instanceof Error?_0x2a2bb9:new Error(String(_0x2a2bb9??'SSH\x20authentication\x20failed'));}[a31_0x318eb6(0xf2)](_0x1a871b,_0x51ca11,_0x1a2307){return new Promise((_0x21a5fd,_0x182809)=>{const _0x502d26=a31_0x5019;_0x1a871b[_0x502d26(0xaa)](_0x51ca11,(_0x1a621a,_0x23cd77)=>{const _0x20c7e5=_0x502d26;if(_0x1a621a)return _0x182809(_0x1a621a);const _0x543f52=[],_0x5a8437=[];_0x23cd77['on'](_0x20c7e5(0xb2),_0x1b53e5=>_0x543f52[_0x20c7e5(0xab)](_0x1b53e5)),_0x23cd77[_0x20c7e5(0x112)]['on'](_0x20c7e5(0xb2),_0x3a45da=>_0x5a8437[_0x20c7e5(0xab)](_0x3a45da)),_0x23cd77['on'](_0x20c7e5(0xf4),_0x30b829=>{const _0x4ce27c=_0x20c7e5,_0x1d1334=Buffer['concat'](_0x543f52)['toString'](_0x4ce27c(0xa8))['trim'](),_0x121096=Buffer[_0x4ce27c(0xdb)](_0x5a8437)[_0x4ce27c(0xf9)]('utf8')[_0x4ce27c(0xe3)]();if(_0x30b829!==0x0&&!_0x1d1334)return _0x182809(new Error(_0x121096||_0x4ce27c(0x104)+_0x30b829));_0x21a5fd(_0x1d1334);}),_0x1a2307!==undefined&&_0x23cd77[_0x20c7e5(0x118)](_0x1a2307),_0x23cd77[_0x20c7e5(0xbd)]();});});}async[a31_0x318eb6(0x111)](_0x2174dc,_0x302527){const _0x49260b=a31_0x318eb6,_0x327cf3=this['connKey'](_0x2174dc);if(this['agentDeployed'][_0x49260b(0xfe)](_0x327cf3))return;await this[_0x49260b(0xf2)](_0x302527,'mkdir\x20-p\x20~/.everything-code-remote\x20&&\x20cat\x20>\x20~/.everything-code-remote/agent_v7.py\x20&&\x20chmod\x20700\x20~/.everything-code-remote/agent_v7.py',REMOTE_AGENT_PY),this[_0x49260b(0xd4)]['add'](_0x327cf3);}async[a31_0x318eb6(0xf1)](_0x4d507d,_0x51913d){const _0x41efeb=a31_0x318eb6,_0x3c77ae=performance[_0x41efeb(0xd0)](),_0xc6d8b7=await this[_0x41efeb(0xe6)](_0x4d507d);await this[_0x41efeb(0x111)](_0x4d507d,_0xc6d8b7);const _0x371204=JSON['stringify']({'root':_0x4d507d[_0x41efeb(0xb1)]||'/',..._0x51913d}),_0x47e270=await this[_0x41efeb(0xf2)](_0xc6d8b7,_0x41efeb(0xbb),_0x371204),_0x214b14=JSON[_0x41efeb(0xa2)](_0x47e270);return _0x214b14['networkTotalMs']=performance[_0x41efeb(0xd0)]()-_0x3c77ae,_0x214b14;}async['discoverProjects'](_0x12b5f0){const _0x3a37d5=a31_0x318eb6,_0x437144=await this['runRemoteAction'](_0x12b5f0,{'action':'discover'});return{'projects':_0x437144['projects']??[],'ms':Number(_0x437144[_0x3a37d5(0xdc)]||_0x437144['ms']||0x0)};}async[a31_0x318eb6(0x119)](_0x3d5646,_0x3aa576='/'){const _0x545605=a31_0x318eb6,_0x348a6d=await this[_0x545605(0xf1)](_0x3d5646,{'action':'ls','dir':_0x3aa576});return{'currentDir':String(_0x348a6d['currentDir']||'/'),'parentDir':String(_0x348a6d[_0x545605(0xf8)]||''),'shortcuts':_0x348a6d[_0x545605(0xd9)]??['/'],'subdirs':_0x348a6d[_0x545605(0x100)]??[],'codeFilesHere':Number(_0x348a6d[_0x545605(0xb8)]||0x0),'ms':Number(_0x348a6d[_0x545605(0xdc)]||_0x348a6d['ms']||0x0)};}[a31_0x318eb6(0xac)](){const _0x57c091=a31_0x318eb6;for(const _0x1de0ef of this['clients'][_0x57c091(0x9d)]()){_0x1de0ef[_0x57c091(0xbd)]();}this[_0x57c091(0xf7)][_0x57c091(0xc3)](),this[_0x57c091(0xd4)][_0x57c091(0xc3)]();}}export const sharedRemoteSshPool=new RemoteSshPool();const remoteStatsCache=new Map();export class RemoteServerEngineAdapter{[a31_0x318eb6(0xbc)];[a31_0x318eb6(0xbf)];constructor(_0x2bae21){const _0x23b9c0=a31_0x318eb6;this[_0x23b9c0(0xbc)]=_0x2bae21,this[_0x23b9c0(0xbf)]='ssh://'+_0x2bae21['id'];}async[a31_0x318eb6(0xcd)](_0x3d9ce6=![]){const _0x12fb79=a31_0x318eb6,_0x723c86=Date['now'](),_0x37fe2b=remoteStatsCache[_0x12fb79(0xd2)](this[_0x12fb79(0xbc)]['id']);if(!_0x3d9ce6&&_0x37fe2b&&_0x723c86-_0x37fe2b['at']<0x4e20)return _0x37fe2b[_0x12fb79(0xb2)];const _0x2693d5=await sharedRemoteSshPool[_0x12fb79(0xf1)](this['srv'],{'action':_0x12fb79(0x115),'force':_0x3d9ce6}),_0x38de8a=Number(_0x2693d5['rawTok']||0x0),_0xae84c1=Number(_0x2693d5[_0x12fb79(0xea)]||0x0),_0x59add4=_0x38de8a>0x0?(_0x38de8a-_0xae84c1)/_0x38de8a*0x64:0x0,_0x3648cb={'index':{'rootDir':this[_0x12fb79(0xbc)]['username']+'@'+this['srv'][_0x12fb79(0xf0)]+':'+this['srv'][_0x12fb79(0xb1)],'dbPath':_0x12fb79(0xde),'indexedFiles':Number(_0x2693d5[_0x12fb79(0xbe)]||0x0),'totalSymbols':Number(_0x2693d5[_0x12fb79(0xfa)]||0x0),'totalLines':Number(_0x2693d5['lines']||0x0),'totalRawTokens':_0x38de8a,'totalSkeletonTokens':_0xae84c1,'compressionRatioPercent':_0x59add4,'lastIndexDurationMs':Number(_0x2693d5['sync']?.['ms']||_0x2693d5[_0x12fb79(0xdc)]||0x0),'watcherActive':!![],'languages':_0x2693d5['langs']||{},'subFileDelta':{'totalSymbolUpdates':0x0,'unchangedSymbolsReused':Number(_0x2693d5[_0x12fb79(0xb9)]?.['unchanged']>=0x0?_0x2693d5['sync'][_0x12fb79(0xf3)]:_0x2693d5[_0x12fb79(0xbe)]||0x0),'shiftedOnlySymbols':0x0,'recomputedSymbols':Number(_0x2693d5[_0x12fb79(0xb9)]?.['updated']||0x0)}},'metrics':{'queriesCount':0x0,'rawEquivalentTokens':0x0,'sentCompactTokens':0x0,'savedTokens':0x0,'savingsPercent':0x0,'avgLatencyMs':Number(_0x2693d5[_0x12fb79(0xdc)]||0x0),'lifetimeQueries':0x0,'lifetimeRawTokens':_0x38de8a,'lifetimeSentTokens':_0xae84c1,'lifetimeSavedTokens':Math[_0x12fb79(0x108)](0x0,_0x38de8a-_0xae84c1),'lifetimeSavingsPercent':_0x59add4}};return remoteStatsCache[_0x12fb79(0xb6)](this[_0x12fb79(0xbc)]['id'],{'at':_0x723c86,'data':_0x3648cb}),_0x3648cb;}async[a31_0x318eb6(0xc5)](_0x2a8d48){const _0x28d6d5=a31_0x318eb6,_0x5ec9c5=await sharedRemoteSshPool[_0x28d6d5(0xf1)](this[_0x28d6d5(0xbc)],{'action':_0x28d6d5(0xc6),'q':_0x2a8d48}),_0x520bc2=_0x5ec9c5[_0x28d6d5(0xec)]||[];return{'elapsedMs':Number(_0x5ec9c5[_0x28d6d5(0xdc)]||_0x5ec9c5['ms']||0x0),'hits':_0x520bc2['map'](([_0x5c28a9,_0x168f6c,_0x3f10c8,_0x2a17d8,_0x1e9f16,_0x273f92])=>({'filePath':_0x5c28a9,'name':_0x168f6c,'parentName':null,'kind':_0x3f10c8,'signature':_0x2a17d8,'startLine':_0x1e9f16,'endLine':_0x273f92,'docSummary':'['+this[_0x28d6d5(0xbc)][_0x28d6d5(0x90)]+']','tags':[],'exported':!![],'calls':[],'score':0x50}))};}async[a31_0x318eb6(0xd6)](_0x9b0984){const _0x29a9fb=a31_0x318eb6,_0x400bb4=await sharedRemoteSshPool[_0x29a9fb(0xf1)](this[_0x29a9fb(0xbc)],{'action':_0x29a9fb(0x93),'q':_0x9b0984}),_0x261643=_0x400bb4[_0x29a9fb(0xfd)]||[];return{'elapsedMs':Number(_0x400bb4['networkTotalMs']||_0x400bb4['ms']||0x0),'matches':_0x261643[_0x29a9fb(0x10d)](_0x3d8157=>({'filePath':_0x3d8157[_0x29a9fb(0x113)],'line':_0x3d8157[_0x29a9fb(0x92)],'preview':_0x3d8157['preview'],'enclosingSymbol':null}))};}async['getFileSkeleton'](_0x584ab9){const _0x24d7d4=a31_0x318eb6,_0x345609=await sharedRemoteSshPool[_0x24d7d4(0xf1)](this[_0x24d7d4(0xbc)],{'action':'skeleton','file':_0x584ab9});if(!_0x345609['ok'])return null;return{'skeleton':_0x345609[_0x24d7d4(0xc4)],'rawTokens':Number(_0x345609[_0x24d7d4(0x94)]||0x1f4),'elapsedMs':Number(_0x345609[_0x24d7d4(0xdc)]||0x0)};}async[a31_0x318eb6(0xb3)](_0x2dfe9f){const _0x4b077b=a31_0x318eb6,_0x8ba01e=await sharedRemoteSshPool['runRemoteAction'](this[_0x4b077b(0xbc)],{'action':_0x4b077b(0x9a),'file':_0x2dfe9f[_0x4b077b(0x113)],'symbol':_0x2dfe9f[_0x4b077b(0xda)],'startLine':_0x2dfe9f[_0x4b077b(0xc7)],'endLine':_0x2dfe9f[_0x4b077b(0xe1)]});if(!_0x8ba01e['ok'])return null;return{'text':_0x8ba01e[_0x4b077b(0xee)],'rawTokens':Number(_0x8ba01e[_0x4b077b(0x94)]||0x320),'elapsedMs':Number(_0x8ba01e[_0x4b077b(0xdc)]||0x0)};}}
