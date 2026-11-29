# claude-starter-kit

AI Weekend 201 · Day 2 · Claude Code hands-on starter.
[Türkçe](#türkçe) · [English](#english)

```bash
git clone https://github.com/AI-Weekend/claude-starter-kit && cd claude-starter-kit && npm install && claude
```

```
claude-starter-kit/
├── CLAUDE.md                 stack · komutlar · dokunma listesi
├── docs/api-conventions.md   API kuralları
├── .claude/
│   ├── rules/                path'e bağlı kurallar
│   ├── skills/               house-review · /changelog · /ship-check · /feature
│   ├── hooks/                guard-files · verify-on-stop · share/record-decision
│   ├── agents/               storage-scout · planner · implementer · reviewer
│   ├── decisions/            agent'ların ortak hafızası
│   └── settings.json         permissions + hook bağlantıları
├── .mcp.json                 expense + filesystem (GitHub: Session 04)
├── .env.example              GITHUB_PAT placeholder
├── app/                      expense-api (Express): main.ts, models.ts
├── mcp/                      expense MCP server
├── tests/                    node:test (tests/hooks, tests/mcp: alıştırma testleri)
└── sample-notes/             harcama politikası, fişler, örnek veri
```

---

## Türkçe

**Bu nedir?** Day 2 oturumlarının (02–05) örnek projesi: küçük bir Express uygulaması
(**expense-api**) ve bir Claude Code kiti. Kit **bilerek eksik** bırakıldı. Eksikleri bulup
tamamlayarak akışı öğreneceksiniz.

### Gereksinimler

| Araç | Neden |
| --- | --- |
| Claude Code | [Kurulum](https://code.claude.com/docs) |
| Node.js **22.18+** ve npm | `.ts` dosyaları build adımı olmadan çalışır; MCP sunucuları da Node kullanır |
| git, gh (ops.) | Session 04–05'te PR |

Windows'ta WSL kullanın.

### Kurulum

```bash
npm install
npm test                 # 1 fail, 5 pass — beklenen durum
cp .env.example .env     # Session 04'te GITHUB_PAT'i siz doldurun
claude                   # klasöre güvenin, MCP sunucularını onaylayın
```

Her oturuma temiz bir dalla başlayın: `git switch main && git switch -c session-03`.

Not: Stop hook'u `.ts` dosyaları değiştiğinde testleri çalıştırır ve bilerek kırık olan
`total sums all expenses` testini Claude'a geri yollar. Sırası gelene kadar
"leave that test for now" deyin.

### Session 02 — Giriş ve CLAUDE.md

| Görev | Başarı sinyali |
| --- | --- |
| `explain this project in 5 bullets`, sonra `/memory` ile yüklenen dosyalara bakın | `CLAUDE.md` ve `package.json` listede |
| `CLAUDE.md`'deki Node sürümünü `package.json` ile karşılaştırıp düzeltin | İkisi aynı sürümü söyler |
| `add a /health endpoint and a test` deyin. `docs/api-conventions.md`'ye uydu mu? Uymadıysa `@import` ile bağlayın | `/rewind` sonrası aynı prompt `status` + `uptime_seconds` döner |
| Para tutarları için eksik kuralı yazın (float mı, kuruş mu?) | Claude yeni kodda kurala uyar |
| `.claude/rules/` altına `app/**` için bir kural ekleyin | Kural yalnızca `app/` dosyalarında devreye girer |

### Session 03 — Skill, command, hook

| Görev | Başarı sinyali |
| --- | --- |
| `/changelog 5` ve `SKILL.md`'deki `` !`...` `` satırını inceleyin | Sürüm notu git log'dan gelir |
| Bir değişikliği stage edip `review my staged changes` deyin. Skill yüklenmiyorsa `description`'ı düzeltin | `house-review` kendiliğinden yüklenir |
| `house-review`'a severity seviyeleri ekleyin | Her bulgu bir seviyeyle gelir |
| Yarım kalan `/ship-check`'i tamamlayın | `/ship-check` tüm kontrolleri çalıştırır, onaysız push yapmaz |
| Hook açıklarını kapatın: `Read` kapsam dışı, eşleşme fazla geniş, bozuk girdiye izin veriyor, commit edilen değişiklikte test çalışmıyor | `npm run test:hooks` |
| Düzenlenen dosyayı lint eden bir `PostToolUse` hook'u yazın | `npm run test:hooks` |
| `settings.json`'a `deny` kuralları ekleyin | `/permissions` listede gösterir |

`npm run test:hooks` başlangıçta kırmızıdır. Bozuk girdi açığının testi yoktur; onu siz yazın.

### Session 04 — MCP ve tool

| Görev | Başarı sinyali |
| --- | --- |
| `/mcp` ile `expense` ve `filesystem` sunucularına bakın | İkisi de bağlı |
| `list_expenses`'in açıklamasını ve argümanını düzeltin | `npm run test:mcp`, Claude doğru argümanı gönderir |
| `monthly_summary` tool'unu yazın | `npm run test:mcp` |
| `check November expenses against the policy in sample-notes` | Claude iki sunucuyu birlikte kullanır |
| GitHub sunucusunu ekleyin (aşağıda), PR açın, `total` bug'ını düzelttirip PR'a yorum yazdırın | `npm test` yeşil, PR'da yorum |

```bash
set -a; source .env; set +a      # GITHUB_PAT'i shell'e aktarır
claude mcp add --scope project --transport http github https://api.githubcopilot.com/mcp/ \
  --header 'Authorization: Bearer ${GITHUB_PAT}'
```

Token `.mcp.json`'a yazılmaz; `${GITHUB_PAT}` olarak kalır.

### Session 05 — Subagent, plan mode, ortak hafıza

| Görev | Başarı sinyali |
| --- | --- |
| `use the storage-scout subagent to summarize how expenses are stored` | 3 maddelik özet |
| Plan modunda storage'ı `app/storage.ts`'ye taşıtın | Plan onaylanmadan dosya değişmez, testler aynı kalır |
| `reviewer` agent'ı `/agents` listesinde neden yok? `description` ve `tools` ekleyin | Agent listede ve read-only |
| `/feature add a monthly budget limit per category` | `.claude/decisions/` altında her agent için dosya |
| Karar yazmadan duran agent'ı geri gönderin (`record-decision.mjs`) | `npm run test:hooks` |
| Hafıza büyüyünce ne olur? `share-decisions.mjs`'e bir sınır veya özet ekleyin | Agent yalnızca ilgili kararları alır |

**Ortak hafıza nasıl çalışır?**

```
/feature <istek>:  planner → implementer → reviewer
  agent başlarken  share-decisions.mjs  önceki kararları agent'a verir
  agent biterken   record-decision.mjs  "## Karar" bloğunu .claude/decisions/ altına yazar
```

`/feature`'dan önce `reviewer`'ı düzeltin; yoksa zincirin son adımı çalışmaz.

**Bonus (deneysel):** Agent teams. `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` ile açılır.
Paylaşılan task list ve mesajlaşmayı ortak karar klasörüyle karşılaştırın.

---

## English

**What is this?** The sample project for Day 2 sessions 02–05: a small Express app
(**expense-api**) and a Claude Code kit. The kit is **deliberately unfinished**. You learn the
flow by finding and filling the gaps.

### Prerequisites

| Tool | Why |
| --- | --- |
| Claude Code | [Install](https://code.claude.com/docs) |
| Node.js **22.18+** and npm | `.ts` files run without a build step; the MCP servers use Node too |
| git, gh (optional) | PRs in Sessions 04–05 |

On Windows, use WSL.

### Setup

```bash
npm install
npm test                 # 1 fail, 5 pass — expected
cp .env.example .env     # fill in GITHUB_PAT yourself in Session 04
claude                   # trust the folder, approve the MCP servers
```

Start each session on a fresh branch: `git switch main && git switch -c session-03`.

Note: the Stop hook runs the tests when `.ts` files changed, so it sends the deliberately red
`total sums all expenses` test back to Claude. Say "leave that test for now" until its turn.

### Session 02 — Intro and CLAUDE.md

| Task | Success signal |
| --- | --- |
| `explain this project in 5 bullets`, then check the loaded files with `/memory` | `CLAUDE.md` and `package.json` are listed |
| Compare the Node version in `CLAUDE.md` with `package.json` and fix it | Both say the same version |
| `add a /health endpoint and a test`. Did it follow `docs/api-conventions.md`? If not, `@import` it | After `/rewind`, the same prompt returns `status` + `uptime_seconds` |
| Write the missing rule for money amounts (float or kuruş?) | New code follows it |
| Add a rule for `app/**` under `.claude/rules/` | It applies only to `app/` files |

### Session 03 — Skills, commands, hooks

| Task | Success signal |
| --- | --- |
| `/changelog 5`, then read the `` !`...` `` line in its `SKILL.md` | Notes come from git log |
| Stage a change and say `review my staged changes`. If the skill doesn't load, fix its `description` | `house-review` loads on its own |
| Add severity levels to `house-review` | Every finding has a level |
| Finish `/ship-check` | It runs every check and never pushes without asking |
| Close the hook gaps: `Read` is not covered, the match is too broad, bad input is allowed, committed changes skip the tests | `npm run test:hooks` |
| Write a `PostToolUse` hook that lints the edited file | `npm run test:hooks` |
| Add `deny` rules to `settings.json` | `/permissions` lists them |

`npm run test:hooks` starts red. The bad-input gap has no test; write it yourself.

### Session 04 — MCP and tools

| Task | Success signal |
| --- | --- |
| Check the `expense` and `filesystem` servers with `/mcp` | Both connected |
| Fix the description and argument of `list_expenses` | `npm run test:mcp`; Claude sends the right argument |
| Write the `monthly_summary` tool | `npm run test:mcp` |
| `check November expenses against the policy in sample-notes` | Claude uses both servers together |
| Add the GitHub server (command below), open a PR, have Claude fix the `total` bug and comment on it | `npm test` is green, the PR has a comment |

```bash
# load GITHUB_PAT from your local env file first (see PR setup)
claude mcp add --scope project --transport http github https://api.githubcopilot.com/mcp/ \
  --header 'Authorization: Bearer ${GITHUB_PAT}'
```

The token never lands in `.mcp.json`; it stays `${GITHUB_PAT}`.

### Session 05 — Subagents, plan mode, shared memory

| Task | Success signal |
| --- | --- |
| `use the storage-scout subagent to summarize how expenses are stored` | A 3-bullet summary |
| In plan mode, move storage to `app/storage.ts` | Nothing changes before approval; test results stay the same |
| Why is `reviewer` missing from `/agents`? Add `description` and `tools` | Listed and read-only |
| `/feature add a monthly budget limit per category` | One file per agent in `.claude/decisions/` |
| Send back an agent that stops without a decision (`record-decision.mjs`) | `npm run test:hooks` |
| What happens as the memory grows? Add a limit or summary to `share-decisions.mjs` | Agents get only relevant decisions |

**How does the shared memory work?**

```
/feature <request>:  planner → implementer → reviewer
  on agent start     share-decisions.mjs  hands the earlier decisions to the agent
  on agent stop      record-decision.mjs  writes its "## Karar" block to .claude/decisions/
```

Fix `reviewer` before running `/feature`, or the last step of the chain can't run.

**Bonus (experimental):** agent teams, enabled with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`.
Compare its shared task list and messaging with the decisions folder.

---

## PR kurulumu · PR setup

The GitHub server needs a repo you can write to:

```bash
gh repo create claude-starter-kit --private --source=. --remote=mine --push
gh repo set-default "$(gh api user -q .login)/claude-starter-kit"
git switch -c fix-total && git commit --allow-empty -m "Fix /expenses/total" && git push -u mine fix-total
gh pr create --title "Fix /expenses/total" --body "/expenses/total is short by one item"
```

Use a fine-grained token scoped to that repo, with read/write on Contents, Issues and Pull requests.

## Commands

```bash
npm run dev          # http://127.0.0.1:3000/expenses
npm test
npm run lint
npm run typecheck
npm run test:hooks   # hook exercises
npm run test:mcp     # MCP exercises
```
