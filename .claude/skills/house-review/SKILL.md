---
name: house-review
description: Code notes.
allowed-tools: Bash(git diff *)
---

# Code review — house rules

## Staged diff

!`git diff --staged`

## Rules

1. Start with the **risk surface** — auth, money, data deletion, network calls.
2. Group comments by file. For each, cite `path/to/file.ts:42`.
3. Prefer suggesting a patch over describing the issue.
4. Flag any new dependency. We don't add libraries lightly.
5. End with a one-line verdict: **ship**, **ship with nits**, or **hold**.
