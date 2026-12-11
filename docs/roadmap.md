# Roadmap and backlog

| Phase | Scope | State |
| --- | --- | --- |
| 01 | Project Discovery | Completed |
| 02 | Baseline & Git Recovery | Git synchronized; runtime validation pending |
| 03 | AI Engineering Foundation | Completed and merged into `main` at `25f8283`. |
| 04 | Multi-Model Review | Manual review and validation complete. Git integration pending. Direct Claude access and automated browser submission remain UNVERIFIED. |
| 05 | Security & Stability | Planned |
| 06 | Database Decision & Benchmark | Planned |
| 07 | Testing & Linux Infrastructure | Planned |
| 08 | UX Audit & Design System | Planned. Includes practical Product Design verification (currently UNVERIFIED). |
| 09 | Storefront & Customer Account | Planned |
| 10 | Cart, Checkout & Orders | Planned |
| 11 | Payment & Shipping | Planned |
| 12 | Production Release | Planned |

## Backlog

`P0` blocks the indicated milestone. `P1` is near-term stability or security work. `P2` is follow-up.

| Priority and milestone | Item | Evidence or acceptance |
| --- | --- | --- |
| P0 · Product work | Reproduce locked dependencies in an approved isolated checkout | Windows installs drift from both lockfiles. Tiptap and AWS SDK v3 are missing. Use clean installs from each lockfile. |
| P0 · Product work | Complete runtime baseline verification | Full backend tests and frontend build remain open. Run lint including JSX, build on Linux, and smoke-test catalog, Auth and media with synthetic data. Record actual results. |
| P0 · Linux build | Correct logo filename casing | Header and Auth import `Logo.png`, while Git records `logo.png`. Verify a clean case-sensitive build. |
| P0 · Public deployment | Review and remediate dependency advisories | Locked Next.js `15.4.11` and sharp `0.34.5` require attention for Linux Image Optimization. Locked Axios `1.19.0` falls within a Node adapter advisory. Check relevant advisories and dependency paths before selecting patched versions. [Next.js](https://github.com/advisories/GHSA-2464-fhr4-w9xw) · [Axios](https://github.com/advisories/GHSA-m8m8-qj5v-23w3) |
| P0 · Public deployment | Restrict public product responses | Static review confirmed the shared formatter can pass through stored `variants[].cost`, internal related tags, quantities, low-stock threshold and full review plain text in list and detail. Root `cost` is excluded by default. Separate public output allowlists from the admin contract and verify both endpoints in isolated HTTP integration. See the [validation record](engineering/reviews/phase-04.5-validation.md). |
| P0 · Production Auth | Make OTP delivery and consumption reliable | Production sender has no delivery provider. Design retry and atomic consume behavior, and verify cookie, origin and rate-limit behavior behind the reverse proxy. |
| P1 · Data compatibility | Resolve missing product-content migration script | `migrate:product-content` targets an absent file. Determine if old data requires a migration and verify compatibility with isolated fixtures. |
| P1 · API stability | Verify and correct Express 5 request handling | Sanitization writes to getter-backed `req.query` and applies HTML rules broadly. Actual HTTP handling is unverified. Confirm parsing, supported filters, search field policy and sort/paging limits with contract coverage. Static review found no arbitrary cost-query path in the public controller. |
| P2 · Security verification | Verify legacy rich content and remaining public consumers if the contract changes | Current storefront uses structured React rendering with URL checks, with no demonstrated XSS path. Legacy or off-repo consumers and response behavior remain unverified. |
| P1 · Data handling | Review historical Git logs and request logging | Older commits tracked backend logs. Inspect locally for sensitive material before sharing history and decide remediation with MeriJ. Improve current log redaction and retention. |
| P1 · Operations | Align logout samples, bootstrap and media checks | Update the API contract for `POST /api/logout`. Verify startup failure behavior, readiness and recovery from partial database/object-storage failures. |
| P2 · Maintainability | Consolidate overlapping API samples and legacy media mapping after compatibility review | Pick one maintained API reference. Verify old and new product media representations before removing any compatibility path. |
| P2 · Scale and catalog quality | Measure catalog search, payload size and currency sort semantics | Obtain representative measurements and establish ordering behavior for multiple currencies. |
| P2 · Product follow-up | Review local SEO notes during the UX and storefront phases | Use the preserved guide as product context and verify the current category metadata, JSON-LD, and reported editor behavior before making changes. |

Complete runtime verification before product changes. Baseline-only or security fixes needed to achieve that gate require their own approved task scope.
