---
name: feature
description: Build a feature with the planner, implementer and reviewer subagents.
disable-model-invocation: true
argument-hint: [feature-request]
---

# Feature pipeline

Request: $ARGUMENTS

Run these subagents one after another. Give each one the request and the previous
agent's report.

1. `planner` — returns the plan. Show it to the user and wait for approval.
2. `implementer` — builds the approved plan.
3. `reviewer` — reviews the diff. If the verdict is **hold**, send the findings back to
   `implementer` once.

Shared memory lives in `.claude/decisions/`. Hooks fill it from each agent's `## Karar`
block, so do not write those files yourself. Finish by listing the new decision files.
