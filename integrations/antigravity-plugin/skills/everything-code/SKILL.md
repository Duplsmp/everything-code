---
name: everything-code
description: Instant code lookup, precise multi-range line slicer & token auditor (ec) — replaces full-file reads and shell grep dumps.
---
Always pass `ws` (current workspace path) to `ec`. Use `ec({ ws, q: "sym1 | sym2" })` for batched search + surgical slices, `ec({ ws, mode: "slice", file: "a.ts | b.ts", lines: "10-40, 80-110" })` instead of reading full >150-line files, `ec({ ws, q: "broad concept", smart: true })` only on ambiguous conceptual queries when Smart AI triage is enabled, and `ec({ ws, mode: "audit" })` when checking token usage. Batch calls in parallel and never run comparison benchmarks unless asked.
