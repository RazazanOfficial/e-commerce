# Independent multi-model review

Use the dedicated [E-Commerce Claude Project](https://claude.ai/project/01a256fd-f90f-773a-a6eb-49782ceed868). MeriJ reports that Project Instructions are configured and Claude confirmed access to all ten selected Project Knowledge files. [CLAUDE.md](../../CLAUDE.md) records the project's independent-review instructions. Prior conversations in the project may be consulted when they are relevant to the question and access is authorized. Identify any earlier conclusions used as context and preserve an independent first pass on the current evidence.

## Decide when to consult Claude

The Main Agent decides whether independent external review would materially improve a consequential architecture, security, database, performance, order or payment decision, or help resolve another complex engineering question. Handle routine work locally when external review would add little value. If MeriJ directly requests Claude's input, use an authorized access method. The Main Agent owns engineering verification and MeriJ decides consequential open questions.

## Prepare and submit the evidence

1. Define the precise question, goal and expected behavior. Record Git HEAD, the branch and relevant staged, unstaged or untracked changes. Distinguish the reviewed revision from any local diff.
2. Include only relevant and authorized source excerpts or diffs, constraints, observed evidence, checks and their actual results, and remaining unknowns. Keep each packet as small as the decision allows. Exclude credentials, cookies, signed URLs, customer data, production logs, project secrets and unrelated files. Local access alone does not grant permission to share.
3. Give Claude the packet and request a source-grounded independent first pass. Reserve Codex's provisional conclusion for later comparison. Ask Claude to identify assumptions, severity or impact, supporting evidence and safe verification steps.

## Use an authorized access method

The Codex in-app browser is MeriJ's preferred surface for Claude. Technical browser access and authorization to automate message submission are separate checks. Before automated submission, verify that the service permits the workflow, that the intended Claude Project is accessible with the authorized account, and that sending the specific packet is within the approved scope. Until automated submission is authorized and supported, prepare the packet for MeriJ to transfer manually and return the review. Respect service restrictions and approval gates. The workflow adds no paid API, plugin, MCP server, skill or subagent.

## Verify and resolve findings

Compare each Claude finding with the actual source revision, relevant callers and any authorized checks. Record the finding, evidence, and reason for its disposition in the task record or an ADR:

- **Accepted** when source or reproducible authorized checks support the finding.
- **Rejected** when the evidence contradicts the finding or shows it does not apply.
- **Unverified** when the evidence or authorized checks are insufficient. State what would resolve it.

Preserve consequential disagreements for MeriJ with the competing interpretations, evidence, options and the Main Agent's recommendation. Ask a focused follow-up when it can materially change the decision. End the exchange when the evidence and remaining uncertainty are clear. Keep necessary verification even when minimizing token usage.

Phase 04.5 completed the manual review using the [evidence packet](reviews/phase-04.5-public-product-response.md) and the [independent validation record](reviews/phase-04.5-validation.md). Direct Codex access to Claude and automated browser submission remain **UNVERIFIED**.
