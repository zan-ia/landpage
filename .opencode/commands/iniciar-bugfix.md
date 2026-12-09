---
description: "Inicia o pipeline de bugfix na landing page. Cria issue, branch fix/, planeja, implementa, revisa e abre PR."
agent: orquestrador
---

# Start Bugfix Pipeline

**Bug reported by the user:** $ARGUMENTS

Start the complete bugfix pipeline following the flow defined in `.opencode/instructions/pipeline-workflow.md`.

## Procedure

### 1. Understand the Bug

If the user's description is incomplete or ambiguous, use `question` **mandatorily** to clarify:

```
- header: "Steps to Reproduce"
  question: "What exact steps lead to the bug?"
- header: "Expected Behavior"
  question: "What should happen instead of the bug?"
- header: "Environment"
  question: "In which browser/device does the bug occur?"
```

### 2. Create Bug Issue

Create a GitHub issue in the project with:

**Title:** `fix: [short bug description]`

**Body:**
```markdown
### Bug Description
[Clear and concise description]

### Steps to Reproduce
1. 
2. 
3. 

### Expected Behavior
[What should happen]

### Current Behavior
[What is happening wrong]

### Environment
- OS: Windows 11
- Browser: Chrome/Edge/Firefox
- Device: Desktop/Mobile
- Branch: main
```

### 3. HITL — Issue Approval

🛑 **STOP and wait.** Present the issue to the user and wait for explicit approval before proceeding.

### 4. Follow the Pipeline

After approval, execute the complete pipeline:

1. Create branch `fix/short-description` from `main`
2. Invoke `planejador` (subagent) to analyze and plan
3. Invoke `implementador` (subagent) to fix the bug
4. Invoke `revisor` (subagent) to validate the fix
5. If critical/major → re-plan (max. 3x)
6. Commit with `fix:` + push
7. Create PR with `Closes #N`
8. HITL — wait for PR review

---

## Commit Template (Bugfix)
```
fix(Header): fix glass-panel colors on mobile

The backdrop-filter was not being applied correctly on
mobile devices due to missing -webkit- prefix.

Fixed by adding the prefix and checking cross-browser
compatibility.

Closes #42
```

---

## References
- Complete pipeline: `.opencode/instructions/pipeline-workflow.md`
- Tool usage: `.opencode/instructions/tool-usage.md`
- Code conventions: `AGENTS.md`
