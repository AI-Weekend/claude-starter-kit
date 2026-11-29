# Shared agent memory

One file per decision, written by `.claude/hooks/record-decision.mjs` from an agent's
`## Karar` block. `.claude/hooks/share-decisions.mjs` hands these files to the next agent.
Do not edit an old decision; add a new one that replaces it.
