# Independent multi-model review

Status for Phase 03 is prepared. Activate the Claude workflow in Phase 04. Use the dedicated E-Commerce Claude Project supplied in the project chat. Where the browser and service support it, relevant prior conversations in that project may inform the review within the authorized scope.

1. The Main Agent selects a specific review question based on risk or MeriJ’s request. Suitable topics include an architecture decision, a sensitive contract change or a release candidate.
2. Prepare a minimal packet with the code revision, question, intended behavior, sanitized excerpts or diff, relevant checks and open assumptions. Share only approved inputs. Exclude customer data, credentials, cookies, signed URLs, raw production logs and project secrets.
3. Give Claude the packet and ask for an independent first pass using [CLAUDE.md](../../CLAUDE.md). Keep Codex’s initial conclusion out of that first pass. Claude Web Project Instructions and Knowledge are separate configuration surfaces.
4. Verify findings against the actual source and authorized checks. Record accepted findings, disagreements, evidence and unresolved decisions in the task record or ADR. Codex owns final engineering validation, and MeriJ approves consequential decisions.

Use the browser only within the service’s supported capabilities and permissions. The workflow uses no paid API. If access or the required evidence is unavailable, report the gap and continue with local review where possible.
