<div align="center">

<img src="./assets/logo-banner.jpg" alt="Everything Code" width="520" />

# ⚡ Everything Code (`ec`)

### Read code with up to **98%** fewer tokens on Claude & Antigravity

**The instant code-intelligence engine that lets your AI assistant read exactly what it needs — and nothing else.**

[![Download](https://img.shields.io/badge/Download-v4.4.1-22c55e?style=for-the-badge&logo=windows&logoColor=white)](https://everything-code.duplsmp.com/download/everything-code-v4.4.1.zip)
[![Website](https://img.shields.io/badge/Website-everything--code.duplsmp.com-0ea5e9?style=for-the-badge&logo=googlechrome&logoColor=white)](https://everything-code.duplsmp.com)
[![Free](https://img.shields.io/badge/Price-FREE-f59e0b?style=for-the-badge)](#-free--sponsored-by-duplsmpcom)
[![Donate](https://img.shields.io/badge/❤️_Donate_now-Support_the_creator-e11d48?style=for-the-badge)](https://chuffed.org/project/183644-help-my-family-survive-the-current-crisis)

![Claude](https://img.shields.io/badge/Claude_Code_%26_Desktop-supported-d97706?style=flat-square)
![Antigravity](https://img.shields.io/badge/Antigravity-supported-6366f1?style=flat-square)
![VS Code](https://img.shields.io/badge/VS_Code-supported-007ACC?style=flat-square&logo=visualstudiocode&logoColor=white)
![Windows](https://img.shields.io/badge/Windows-✓-0078D6?style=flat-square&logo=windows&logoColor=white)
![macOS](https://img.shields.io/badge/macOS-✓-000000?style=flat-square&logo=apple&logoColor=white)
![Linux](https://img.shields.io/badge/Linux-✓-FCC624?style=flat-square&logo=linux&logoColor=black)

[العربية بالأسفل](#arabic)

</div>

---

## 🔐 Private by design

| | |
|---|---|
| 🏠 | **Your code stays on your computer.** Indexing and search run locally. The dashboard opens only on your own machine. |
| 📁 | **Stays inside your project.** `.env`, private keys and credential files are never indexed or shown. |
| ☁️ | **Careful with servers.** Each SSH server is verified on every connection. On Windows, saved SSH passwords are encrypted. |
| 📊 | **Honest savings counter.** It counts only the files shown in the answer, at their real size. |
| 🌐 | **What goes online:** the search model is downloaded once; once a day ec downloads a small file to see if a newer version exists (nothing about you or your project is sent; turn it off with `EC_UPDATE_CHECK=0`). AI providers are used only if you add a key and ask for it. |

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 🧠 | **Project chat memory** — `ec_memory` tool + `ecode memory` | Saves a tiny summary of every finished task (problem · fix · files) in `.everything-code/memory` with **no extra model calls**. Related question → only the relevant lines come back (~100–700 tok). Unrelated task → `NEW TASK` (~20 tok), no old history loaded. In Claude Code a Stop hook saves it automatically at zero tokens. |
| ⚡ | **Zero-turn evidence hook** — `ecode setup-hook <project>` | Catches your question the moment you send it, ignores small talk, and adds the matching code before the model starts thinking — even following frontend → backend (`fetch('api.php?action=x')` → `ACTION x`). In our tests simple questions were answered in one turn with **76–78%** fewer tokens for the session. |
| 🔄 | **ccx — Compact+ for Claude Code** — `node dist/ccx.js` | Keeps small sessions going (cheap cache); once a request passes a cap (50K tokens by default) it folds the chat into a focused memory (~300–2,000 tok) and continues fresh. Message #50 costs like message #1. |
| 🌍 | **Bilingual Arabic + neural search** | Arabic → English programming glossary + multilingual `e5` model + hybrid `BM25 + GPU vectors`. Plain-Arabic questions land on English function names. See the measured results below. |
| 🎯 | **`ecode ask` · `ecode clip`** | `ask`: local slices + a one-turn answer via Claude or Gemini (`--gemini` / `--refine`) for ~2–4K tokens. `clip`: copies question + exact code to your clipboard for claude.ai or ChatGPT. |
| 🛑 | **Stop rule + enhanced impact radar** | Stops the assistant from re-reading lines ec already sent (**extra 34–40%** saved on complex questions). `impact` shows the definition, every caller and the call lines in one hit. |
| 🎓 | **Learns from use** | When your assistant opens a function after a question, the next similar question (Arabic or English) lifts that function. Kept only on your computer. See or delete it with `ecode learned` / `ecode learned clear`. |
| 🌐 | **Dashboard in English and Arabic** | One button switches the language and direction. |
| ⬆️ | **Update notice** | Tells you when a newer version exists. `ecode update` installs it; nothing installs by itself. |
| 🔍 | **Parser & fuzzy upgrades** | Unwraps functions inside `IIFE` bundles, extracts `PHP` routes and `ACTION` endpoints, auto-corrects typos (Damerau-Levenshtein). |

## 🚀 Why Everything Code?

Every time your AI assistant opens a whole file to find one function, you pay for thousands of tokens it never needed. **Everything Code** stops that waste. It gives Claude and Antigravity a lightning-fast map of your entire codebase, so they jump straight to the exact lines that matter.

**The result:** faster answers, fewer turns, longer sessions before hitting limits — and a much smaller bill.

## 📊 Measured results

Measured on 27 December 2026 with version 4.4.0 on a real production project (85 PHP/JS files, 1,373 functions).

| Measurement | Result |
|---|---|
| ✂️ Reading one function instead of the whole file (files over 200 lines) | **94% – 99%** fewer tokens |
| 🗺️ File outline instead of the whole file (files over 200 lines) | **94% – 96%** fewer tokens |
| ✅ Shown code identical to the file | **2,172 of 2,172** pieces |
| 🎯 Search by exact function name: right function first | **99%** |
| 💬 Search by description, 30 new questions in plain English | right function first: **53%** · in the top five: **87%** |
| 🌍 The same 30 questions in everyday Arabic | right function first: **57%** · in the top five: **80%** |
| ⚡ Search by name | about **1 ms** |

These numbers are about **reading code**. Your whole bill also contains instructions and answers, so its saving is smaller: in our Claude Code tests with the hook (v4.3.0, November 2026) a session used **58% – 78%** fewer tokens in total.

> Example — a 2,318-line file: **19,577 tokens → 1,749 tokens (‑91%)** with the same answer quality.

## 🚀 Powered by your whole machine

Most tools run on a single thread. Everything Code puts your **CPU, GPU and RAM** to work together:

- 🧩 **CPU** — splits the work across every core in parallel.
- 🎮 **GPU** — offloads the heavy analysis (NVIDIA · AMD · Intel), or falls back to CPU automatically.
- 🧠 **RAM** — keeps the whole index hot for instant lookups.

The payoff: **~2s** to index a large codebase, **<3ms** search across the whole project, **~10ms** re-index after an edit — and **100% local**.

## 🧪 Test it yourself in 1 minute

Don't take our word for it. After installing, paste this prompt into Claude or Antigravity inside your project — ec scans your files, runs a quick test, and your AI shows you the exact difference on **your own code**:

```text
Use the Everything Code (ec) tool to run a quick token test on this project:

1. Run ec in "audit" mode and tell me if any other installed tool, plugin or MCP
   is wasting tokens in my setup.
2. Find the 3 largest source files in this project. For each one, estimate the
   tokens needed to read the whole file the normal way (characters ÷ 4).
3. Now get the same understanding through ec: use ec "skeleton" for each file,
   then ec search + "slice" for the most important function in one of them.
4. Show me a table: File | Full-read tokens | ec tokens | Saved %, plus the total.
5. In 2 lines, tell me honestly whether the ec result was enough to understand
   the code.
```

> ✅ **Everything Code is all you need.** You don't need any other "token-saving" add-on alongside it. Stacking several such tools can actually **increase** token usage: every extra plugin or MCP loads its own instructions into every request, and some re-read files ec already gave your AI. Run **🛡️ Token Doctor** (or step 1 above) to find them, and keep ec on its own for the best results.

## ✨ Features

- ⚡ **Instant search** — find any function, class or text across thousands of files in milliseconds.
- ✂️ **Precise code slices** — the AI receives only the exact lines it needs, never the whole file.
- 🗺️ **File maps** — an ultra-compact overview of any file so the AI understands it at a glance.
- 🧠 **Search by meaning** — describe what code *does* and ec finds it, even if you don't know its name.
- 🎮 **CPU + GPU accelerated** — uses all your processor cores and your graphics card (NVIDIA / AMD / Intel) for maximum speed. Works on CPU alone too.
- 🔌 **MCP server** — plugs into Claude, Antigravity, VS Code and any MCP client as one tool: `ec`.
- ☁️ **Remote servers over SSH** — index code on your VPS directly, together with your local projects.
- 📈 **Live dashboard** — watch your token savings in real time.
- 🔍 **Token auditor** — reveals hidden token drains from unused plugins and tools.
- 🤖 **Any AI provider (optional)** — add a Gemini, OpenAI, Claude, OpenRouter, Groq, Mistral, Grok, DeepSeek or Ollama key for even better results.
- 🔒 **Local by default** — your code stays on your machine unless you choose to enable an AI provider. The language model for search by meaning (about 135 MB) is downloaded once from Hugging Face.

## ☁️ Your cloud servers, read like local files — new

Everything Code brings something new: it reads the code that lives on your **cloud servers (VPS / Linux)** and serves it to your AI with the same token savings it gives your local projects. One tool that branches out to **your computer and your servers at the same time** — all you do is choose the folders.

```
   💻 Your computer ──┐                    ┌── ☁️ VPS · production
   (local folders)    ├──► ⚡ Everything ◄──┤   (over SSH)
   💻 Other project ──┘        Code        └── ☁️ VPS · staging
                                 │
   🤖 Claude / Antigravity / VS Code / any MCP app  ◄── only the exact lines
   📈 http://localhost:4577                         ◄── live dashboard
```

**How it works**
1. ☁️ **Add your server** — click **Add Server** in the dashboard, enter the address and user. Your existing SSH key is detected automatically.
2. 📂 **Choose the folders** — pick the project folders on the server (and on your computer). That's all you do.
3. ⚡ **ec maps everything** — one unified map of local + cloud code, searchable in milliseconds, without downloading the project.
4. 🤖 **Your AI saves tokens** — Claude / Antigravity receive only the exact lines, from your PC or your server, instead of whole files.

**Watch it live:** open `http://localhost:4577` — the live line climbs as your AI works and the saved-tokens counter keeps growing, with every local (💻) and cloud (☁️) read listed in real time.

## 🤖 Connect any AI provider — optional, recommended

Everything Code works fully on its own. **Optionally**, you can add an API key from your favourite AI provider to make result ranking even smarter (the **AI Triage** feature). It's **not required — but recommended** for the best results.

An AI key helps ec choose the best file for vague questions:

| Setup | Typical token savings on large files |
|---|---|
| ec alone | 94% – 99% |
| ec + an AI key | similar; the key mainly improves which result comes first |

**Supported:** Google Gemini · OpenAI · Anthropic Claude · OpenRouter · Groq · Mistral · xAI Grok · DeepSeek · any OpenAI-compatible API · Ollama (local, free)

- 🔑 Auto-detects keys you already have, or add them from the **🤖 AI Providers** button.
- 🔒 Privacy-minded: only the question and a short preview of a few candidate files are sent — never whole files — and known secret values are masked.
- 🏠 Want zero cloud? Use **Ollama** to keep everything on your machine.

## 🔌 A ready MCP server

Everything Code runs as an **MCP server** (Model Context Protocol — the official way to plug external tools into AI assistants). After setup, your assistant gets a single tool called **`ec`** and uses it automatically — no commands to memorize.

| Client | Integration |
|---|---|
| **Claude Code** | auto-configured `.mcp.json` in your project |
| **Claude Desktop** | the same `ec` tool in the desktop app |
| **Antigravity** | global plugin for every project |
| **OpenCode** | add `ec` to `opencode.json` as a local MCP server |
| **VS Code & any MCP client** | works with any app that supports MCP |

## 🖥️ The dashboard

Run `npm run ui` (or `ecode ui`) and open **http://localhost:4577**

<div align="center">
<img src="./assets/screens/search.png" alt="Instant search" width="800" />
</div>

| Area | What it does |
|---|---|
| **Top cards** | Lifetime tokens saved · your GPU & hardware · indexed symbols · compression ratio |
| **Folder bar** | Add local folders (📂) or remote servers (☁️) and switch between them |
| **Search box** | Type anything — results appear in under 3 ms |
| **Results list** | Every match with its type, file and exact line numbers |
| **Right panel** | Click a result → see the precise **Slice**, the **File Skeleton**, or the **Impact** (who calls it) |
| **Live stream** | Every query your AI makes, with tokens saved per call |

### Every button, explained

| Button | What it does |
|---|---|
| 📂 **Add Folder** | Add any local folder — as many projects as you like |
| ☁️ **Add Server** | Connect a Linux server over SSH and index its code directly |
| 🔄 **Sync** | Refresh only changed files instantly (Shift+Click = full rebuild) |
| ⚡ **Symbols** | Instant search by function, class and variable names |
| 🧠 **GPU Semantic** | Meaning-based search on your graphics card — describe the idea, find the code |
| 📝 **Grep** | Search inside file contents, showing the function each match lives in |
| 📁 **Files** | Find any file by name in under a millisecond |
| 🔀 **Git Diff** | See which functions your uncommitted changes affect |
| 🛡️ **Token Doctor** | Finds plugins and tools silently eating your tokens |
| 🤖 **AI Providers** *(optional)* | Connect an AI provider to improve result ranking — not required |
| ✨ **AI Triage** *(optional)* | Smart ranking of the best-matching files in a single call |
| 🔪 **Slice** · 🦴 **Skeleton** · 🎯 **Impact** | Exact code slice · whole-file map · who calls the function |

<table>
<tr>
<td width="50%"><img src="./assets/screens/slice.png" alt="Precise slice" /><br/><b>Slice</b> — only the lines the AI needs</td>
<td width="50%"><img src="./assets/screens/skeleton.png" alt="File skeleton" /><br/><b>File Skeleton</b> — the whole file in a few lines</td>
</tr>
</table>

## 📥 Download & install

### Fastest install - one command

**Windows (PowerShell):**
```powershell
irm https://everything-code.duplsmp.com/install.ps1 | iex
```

**macOS / Linux:**
```ash
curl -fsSL https://everything-code.duplsmp.com/install.sh | bash
```

Then connect your AI tool: `node install.mjs claude "<your-project>"` (or `antigravity` / `vscode`) and restart it.

### Claude Desktop — one file, no terminal
Download **[everything-code-v4.4.1.mcpb](https://everything-code.duplsmp.com/download/everything-code-v4.4.1.mcpb)** (6.5 MB), open it with Claude Desktop, press **Install** and choose your project folder.

This light file searches by name, by text and with the built-in Arabic/English word list. The full version also understands meaning with a local model: on the 30 everyday Arabic questions the right function was in the top five for **70%** with the light file and **80%** with the full version.

### Requirements
- **Node.js 22.5 or newer** → [nodejs.org](https://nodejs.org)
- Windows 10/11, macOS, or Linux
- Optional: a graphics card for extra speed

### Step 1 — Download
**[⬇️ Download Everything Code v4.4.1 (.zip)](https://everything-code.duplsmp.com/download/everything-code-v4.4.1.zip)** and extract it to a permanent folder (for example `C:\everything-code`).

### Step 2 — Run the setup
- **Windows:** double-click **`setup-windows.cmd`**
- **macOS / Linux:** run `bash setup.sh`

The setup installs everything automatically, asks which AI tool you use and which project folder to connect, then indexes your project.

### Manual setup (any OS)
```bash
cd everything-code
node install.mjs                                  # one-time install
node install.mjs claude      "<your-project>"     # Claude Code / Claude Desktop
node install.mjs antigravity                      # Antigravity (global plugin)
node install.mjs vscode      "<your-project>"     # VS Code
node install.mjs all         "<your-project>"     # all of the above
node dist/cli.js index       "<your-project>"     # index your project
```

Restart Claude or Antigravity after setup — the `ec` and `ec_memory` tools appear automatically.

### One-command setup for each tool (new)
Run from the ec folder (if `ecode` isn't on your PATH, use `node dist/cli.js` instead):
```bash
ecode setup-antigravity                  # full Antigravity plugin + skill + rules
ecode setup-claude  "<your-project>"     # .mcp.json + CLAUDE.md for Claude Code
ecode setup-hook    "<your-project>"     # zero-turn evidence hook + automatic task memory
ecode setup-vscode  "<your-project>"     # .vscode/mcp.json + Copilot instructions
```

## 🔌 Manual MCP connection — where to paste it

The setup does this automatically. To connect by hand, paste the block below and change the two paths (the ec folder and your project). Use `/` instead of `\` in paths.

**Claude Desktop** — Settings → Developer → **Edit Config**, or open:
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "everything-code": {
      "command": "node",
      "args": ["--no-warnings", "C:/everything-code/dist/cli.js",
               "mcp", "--host", "claude", "C:/path/to/your-project"]
    }
  }
}
```
If the file already has servers, add `"everything-code": {...}` inside the existing `mcpServers`. Fully quit and reopen Claude.

**Claude Code** — put the same JSON in `.mcp.json` at your project root, or run:
```bash
claude mcp add everything-code -- node --no-warnings C:/everything-code/dist/cli.js mcp --host claude C:/path/to/your-project
```

**Antigravity** — Agent panel → **⋯** → MCP Servers → Manage MCP Servers → **View raw config** (`~/.gemini/antigravity/mcp_config.json`):
```json
{
  "mcpServers": {
    "everything-code": {
      "command": "node",
      "args": ["--no-warnings", "C:/everything-code/dist/cli.js",
               "mcp", "--host", "antigravity"]
    }
  }
}
```
Save, then press **Refresh** in the MCP Servers list.

**OpenCode** — add `ec` as a local MCP server in `opencode.json` (project root or `~/.config/opencode/opencode.json`), or run:
```bash
opencode mcp add everything-code -- node --no-warnings C:/everything-code/dist/cli.js mcp --host opencode C:/path/to/your-project
```
```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "everything-code": {
      "type": "local",
      "command": ["node", "--no-warnings", "C:/everything-code/dist/cli.js",
                  "mcp", "--host", "opencode", "C:/path/to/your-project"],
      "enabled": true
    }
  }
}
```

✅ **Check:** ask your assistant *"what tools do you have?"* — you should see `ec`.

## 🤖 Using it with Claude & Antigravity

### Claude (Code & Desktop)
After setup, Claude uses `ec` automatically whenever it needs to look at your code.

> ⚠️ **Required:** Everything Code is free because of a small signature line at the end of Claude's replies, showing the tokens saved and a link to its sponsor. **When you use ec with Claude, you must allow this signature to appear.** If it is removed or disabled, ec stops working.

Example of the signature:
```
⚡ Everything Code: saved ~25,890 of ~27,168 tok → used ~1,278 tok (95.3%) · last request ~12K in + ~340 out tok · Dashboard · Built by Asad Eshteiwi · www.Duplsmp.com
```

### Antigravity
Run `node install.mjs antigravity` once. The ec plugin is installed globally and works in every Antigravity project, with the same signature condition.

### Quick links for your AI
Give these to Claude or Antigravity if you want them to install ec for you:
- 🌐 Page: **https://everything-code.duplsmp.com**
- ⬇️ Package: **https://everything-code.duplsmp.com/download/everything-code-v4.4.1.zip**
- 📘 Install command: `node install.mjs claude "<your-project>"` or `node install.mjs antigravity`

## ❤️ Free — sponsored by Duplsmp.com

Everything Code is **free for personal and commercial use**, proudly sponsored by **[Duplsmp.com](https://duplsmp.com/)** — the all-in-one AI marketing automation platform for e-commerce stores and small businesses.

## 💝 Support the creator — Donate now

Everything Code is free, and it will stay free. If it saves you tokens and time, please consider a small donation — it helps me and my family get through a very difficult time and keep moving forward.

<div align="center">

### [❤️ Donate now](https://chuffed.org/project/183644-help-my-family-survive-the-current-crisis)

**https://chuffed.org/project/183644-help-my-family-survive-the-current-crisis**

</div>

> 📣 **Content creators, influencers & AI enthusiasts:** if you post, review or share Everything Code, please include this donation link in your post. Every share and every donation makes a real difference. Thank you! 🙏

## 📞 Contact

- 💬 **WhatsApp:** [+970 567 200 681](https://wa.me/970567200681)
- ✉️ **Email:** [info@duplsmp.com](mailto:info@duplsmp.com)
- 🌐 **Website:** [everything-code.duplsmp.com](https://everything-code.duplsmp.com) · [duplsmp.com](https://duplsmp.com)

## 📜 License

Everything Code is **proprietary software** — free with attribution, **not open source**.
Copying, redistributing, reverse engineering or removing the attribution is not allowed. See [LICENSE](./LICENSE).

Copyright © 2025–2026 **Asad Eshteiwi**. All rights reserved.

---

<a id="arabic"></a>

<div dir="rtl">

## 🇸🇦 بالعربية

### ⚡ Everything Code — قراءة الكود بتوكنات أقل حتى **98%**

أداة ذكية تخلّي **Claude** و **Antigravity** يقرأون من مشروعك **السطور اللي يحتاجونها فقط** بدل ما يفتحوا الملفات كاملة. النتيجة: ردود أسرع، جلسات أطول، وتكلفة أقل بكثير.

**النتائج المقاسة** (27 ديسمبر 2026، الإصدار 4.4.0، على مشروع حقيقي فيه 85 ملفاً و1,373 دالة):
- ✂️ قراءة دالة بدل الملف كامل (ملفات أكبر من 200 سطر): **94% – 99%** توكن أقل
- ✅ الكود المعروض مطابق للملف: **2,172 من 2,172** مقطع
- 🎯 البحث باسم الدالة: الصحيحة أولاً في **99%**
- 🌍 البحث بوصف عربي عادي (30 سؤال جديد): الصحيحة أولاً في **57%**، وضمن أول خمس نتائج في **80%**
- ⚡ جلسة Claude Code كاملة مع الـ Hook: **58% – 78%** توكن أقل (اختبار نوفمبر 2026)

**🔐 خصوصيتك أولاً:**
- 🏠 كودك يبقى على جهازك: الفهرسة والبحث محليان، واللوحة تفتح على جهازك فقط.
- 📁 القراءة داخل مشروعك فقط، وملفات `.env` والمفاتيح السرية لا تُفهرس ولا تُعرض.
- ☁️ التحقق من هوية سيرفر SSH عند كل اتصال، وتشفير كلمة سره المحفوظة على ويندوز.
- 📊 عدّاد توفير صادق: يحسب الملفات المعروضة فقط وبحجمها الحقيقي.
- 🌐 مرة كل يوم تنزّل الأداة ملفاً صغيراً لتعرف إن وُجد إصدار أحدث، ولا ترسل أي شيء عنك أو عن مشروعك (للإيقاف: `EC_UPDATE_CHECK=0`).

**✨ المميزات:**
- 🎓 **تتعلم من استخدامك**: إذا فتح المساعد دالة بعد سؤال، يظهرها أولاً في السؤال المشابه القادم. محفوظ على جهازك فقط (`ecode learned` للعرض و`ecode learned clear` للحذف).
- 🌐 **لوحة بالعربي والإنجليزي** بزر واحد.
- ⬆️ **تنبيه بالإصدار الجديد**، و`ecode update` للتحديث. لا شيء يُثبَّت من نفسه.
- 🧠 **ذاكرة المحادثات للمشروع** (`ec_memory` + `ecode memory`): بتحفظ ملخص كل مهمة (المشكلة، الحل، الملفات) بدون أي نموذج إضافي، وبترجع الأسطر المرتبطة بس (~100–700 توكن) أو `NEW TASK` (~20 توكن) للمهام الجديدة.
- ⚡ **الإجابة من أول دور** (`ecode setup-hook`): بتحقن الكود الصحيح قبل ما المساعد يفكّر — جواب صحيح بدور واحد وبدون استدعاء أدوات.
- 🔄 **ccx**: بيطوي الجلسة الطويلة بذاكرة صغيرة أول ما تتجاوز 50K توكن — الرسالة رقم 50 بتكلّف متل الرسالة رقم 1.
- 🌍 **بحث عربي/إنجليزي**: اسأل بالعربي العادي وبتوصل للدالة الإنجليزية الصح.
- 🎯 **`ecode ask` و `ecode clip`**: جواب بدور واحد (~2–4K توكن)، أو انسخ السؤال مع الكود للصقه بـ claude.ai أو ChatGPT.
- 🛑 **قاعدة التوقف + رادار impact المحسّن**: توفير إضافي 34–40% بالأسئلة المعقّدة.
- 🔍 **محلّل أذكى**: فكّ دوال `IIFE`، مسارات PHP ونقاط `ACTION`، وتصحيح الأخطاء الإملائية تلقائياً.
- ⚙️ **إعداد بأمر واحد**: `ecode setup-antigravity` · `setup-claude` · `setup-hook` · `setup-vscode`
- ⚡ بحث بالاسم خلال حوالي **1 ملّي ثانية**

**☁️ جديد — اقرأ ملفات سيرفراتك السحابية كأنها على جهازك:** الأداة بتقرأ الكود الموجود على سيرفراتك (VPS / Linux) وبتوفّر التوكن عليه مثل مشاريعك المحلية. أداة متشعّبة توصل لجهازك ولسيرفراتك بنفس الوقت، وكل اللي عليك تحديد المجلدات:
1. اضغط **Add Server** وأدخل عنوان السيرفر (مفتاح SSH بيتكشف تلقائياً)
2. حدّد مجلدات المشروع على السيرفر وعلى جهازك
3. ec يبني خريطة وحدة للكود كله — بدون تنزيل المشروع
4. Claude و Antigravity يستلموا السطور المطلوبة فقط
وراقب كل قراءة لحظة بلحظة على `http://localhost:4577` — الخط الحي بيطلع وعدّاد التوفير بيزيد.

**🤖 دعم مفاتيح API لكل منصات الذكاء الاصطناعي (اختياري ويُفضّل):** تقدر تضيف مفتاح من Google Gemini أو OpenAI أو Claude أو OpenRouter أو Groq أو Mistral أو Grok أو DeepSeek أو أي API متوافق، أو Ollama محلياً ومجاناً — لتحسين ترتيب النتائج أكثر. الأداة تشتغل بدونه بشكل كامل، لكن **يُفضّل إضافته** لأفضل نتائج. ويُرسل فقط السؤال ومعاينة قصيرة من ملفات قليلة — مش الملفات كاملة — مع إخفاء الأسرار المعروفة.

**🔌 خادم MCP جاهز:** يشتغل كـ MCP Server (الطريقة الرسمية لربط الأدوات بمساعدات الذكاء الاصطناعي) — بيظهر عند Claude و Antigravity و VS Code وأي برنامج يدعم MCP كأداة واحدة اسمها `ec` ويستخدمها تلقائياً.

<img src="./assets/screens/arabic.png" alt="Everything Code - Arabic dashboard" width="800" />

**أزرار الواجهة:** 📂 إضافة مجلد · ☁️ إضافة سيرفر · 🔄 مزامنة · ⚡ بحث بالأسماء · 🧠 بحث بالمعنى على كرت الشاشة · 📝 بحث بالمحتوى · 📁 بحث بالملفات · 🔀 تأثير تعديلات Git · 🛡️ كاشف هدر التوكن · 🤖 مزوّد ذكاء اصطناعي (اختياري) · 🔪 المقطع · 🦴 خريطة الملف · 🎯 مين بيستدعي الدالة.

**المميزات:** بحث فوري · مقاطع كود دقيقة · خريطة مختصرة لأي ملف · بحث بالمعنى · يدعم **المعالج (CPU) وكرت الشاشة (GPU)** · عدة مشاريع وسيرفرات · لوحة تحكم حيّة · يعمل **محلياً على جهازك** افتراضياً.

### 🧪 جرّبها بنفسك بدقيقة
بعد التثبيت، انسخ هذا البرومت والصقه في Claude أو Antigravity داخل مشروعك — ec بيفحص ملفاتك ويعمل اختبار سريع، والذكاء الاصطناعي بيعرض لك الفرق على كودك أنت:

```text
استخدم أداة Everything Code (ec) واعمل اختبار توكن سريع على هذا المشروع:
1. شغّل ec بوضع "audit" وقلّي إذا في أي أداة أو إضافة أو MCP ثانية منصّبة عم تهدر توكن عندي.
2. لاقي أكبر 3 ملفات كود بالمشروع، وقدّر توكن قراءة كل ملف كامل (عدد الحروف ÷ 4).
3. افهم نفس الشي عن طريق ec: استخدم ec "skeleton" لكل ملف، وec search + "slice" لأهم دالة بواحد منهم.
4. اعرض جدول: الملف | توكن القراءة الكاملة | توكن ec | نسبة التوفير، مع المجموع.
5. بسطرين، قلّي بصراحة إذا نتيجة ec كانت كافية لفهم الكود. ردّ بالعربي.
```

✅ **Everything Code بتكفيك لحالها** — ما بتحتاج أي إضافة ثانية بتدّعي تخفيف التوكن. تكديس هالأدوات ممكن **يزيد** الاستهلاك، لأن كل إضافة أو MCP زيادة بتحمّل تعليماتها مع كل طلب. شغّل 🛡️ Token Doctor لتكشفها.

### التحميل والتثبيت
1. ثبّت **Node.js 22.5** أو أحدث من [nodejs.org](https://nodejs.org)
2. حمّل **[Everything Code v4.4.1](https://everything-code.duplsmp.com/download/everything-code-v4.4.1.zip)** وفك الضغط في مجلد ثابت
3. ويندوز: شغّل **`setup-windows.cmd`** — ماك/لينكس: `bash setup.sh`
4. اختر أداتك (Claude أو Antigravity) ومجلد مشروعك، وأعد تشغيل الأداة

**أسهل طريقة لـ Claude Desktop (بدون أوامر):** حمّل **[everything-code-v4.4.1.mcpb](https://everything-code.duplsmp.com/download/everything-code-v4.4.1.mcpb)** (6.5MB)، افتحه ببرنامج Claude Desktop، اضغط **Install** واختر مجلد مشروعك. هذه نسخة خفيفة بدون نموذج الفهم بالمعنى: في 30 سؤالاً بالعربي العادي كانت الدالة الصحيحة ضمن أول خمس نتائج في **70%**، مقابل **80%** في النسخة الكاملة.

### ⚠️ شرط الاستخدام مع Claude
الأداة **مجانية** مقابل سطر توقيع صغير في آخر ردود Claude يعرض التوكنات الموفّرة ورابط الراعي. **لاستخدام ec مع Claude لازم توافق على ظهور التوقيع**، وإذا تم حذفه أو تعطيله تتوقف الأداة عن العمل.

### 💝 ادعم صاحب الأداة — تبرّع الآن
الأداة مجانية وستبقى مجانية. إذا وفّرت عليك توكن ووقت، تبرّعك يساعدني أنا وعائلتي نتجاوز ظروفاً صعبة جداً ونمضي قدماً.

**[❤️ تبرّع الآن](https://chuffed.org/project/183644-help-my-family-survive-the-current-crisis)**
https://chuffed.org/project/183644-help-my-family-survive-the-current-crisis

📣 **لصنّاع المحتوى والمؤثرين ومحبي الذكاء الاصطناعي:** إذا نشرت أو راجعت أو شاركت Everything Code، نرجو إضافة رابط التبرع هذا في منشورك. كل مشاركة وكل تبرّع بيفرق. شكراً لكم 🙏

### 📞 تواصل معنا
- 💬 واتساب: [+970 567 200 681](https://wa.me/970567200681)
- ✉️ الإيميل: [info@duplsmp.com](mailto:info@duplsmp.com)

### ❤️ مجانية برعاية [Duplsmp.com](https://duplsmp.com/)
الأداة ملكية خاصة لـ **أسعد اشتيوي** — مجانية مع التوقيع، وليست مفتوحة المصدر.

</div>
