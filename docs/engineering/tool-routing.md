# Adaptive tool and agent routing

Use a specialist when the assignment benefits from domain ownership or independent evidence. The Main Agent decides what to delegate and checks the result before integration.

| Agent | Route when |
| --- | --- |
| `storefront-admin` | A meaningful UI change spans App Router, the storefront or admin, SEO, RTL, accessibility or responsive behavior. |
| `api-data` | A task changes Express contracts, MongoDB integrity, query behavior or object storage. |
| `security-review` | Auth, public-field exposure, uploads, destructive flows or compatibility risks warrant a review independent of implementation. |

Definitions live in [`.codex/agents/`](../../.codex/agents/). Each inherits its selected model and reasoning defaults. Custom definitions inherit the parent sandbox. Phase 03.1 confirmed the reviewer's read-only assignment at the instruction level. The definition disables apps, plugins and permission requests. It does not provide an independent read-only sandbox. For an OS-enforced read-only review, use a parent chat configured as read-only. [Codex subagent guide](https://learn.chatgpt.com/docs/agent-configuration/subagents)

## Capability snapshot

| Surface | Observed during Phase 03 |
| --- | --- |
| GitHub | The Phase 03.1 identity check succeeded. A read-only metadata call for this repository succeeded earlier in Phase 03. Scope and approval depend on the operation. |
| Figma | Available and connected. The identity check succeeded. Access to a particular document and write permissions depend on the file, connection and approval. |
| Product Design | **UNVERIFIED.** In Phase 03.1 the plugin inventory reported installed, while permission checks reported missing. No dedicated connector was exposed. Defer practical workflow verification to Phase 08 (UX Audit & Design System). |
| Browser | Phase 03.1 verified live HTTPS navigation and page reading in the Codex in-app browser on a public sample page. Project-site access and web account permissions remain unverified. |
| Local and built-in tools | Local Git, Python, Node, filesystem tools, web lookup and the session’s listed skills are available. Check the current tool inventory for task-specific capabilities. |

Use the connector for scoped GitHub and Figma actions. For UX work, use the relevant design skill and browser when their prerequisites are available. Use the least broad tool that can collect the required evidence. A permission prompt or missing connector is a capability limit to report, with a local alternative where available.

## Routing smoke test

Open a new Codex chat in the project on the Foundation branch. Check that it can read the repo instructions and resolve all three project agent names. Ask it to delegate a bounded read-only map of the catalog route to `api-data` and verify the recorded agent type, returned source references, and unchanged working tree. A syntax check of TOML alone cannot establish routing. If the client sees stale instructions, reopen or reload the project chat and check again.
