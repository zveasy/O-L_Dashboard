# O&L V1 controlled synthetic role demonstration

This is a guided local demonstration of accepted producer-consumer interfaces and the existing read-only executive component. It is not a production banking portal, an invitation to lend, a customer contract or FIB endorsement. Every bank/manufacturer is fictional. Commercial and operational HOLD, actual funding/assets/AUM/qualified proprietary capitalzero, disabled forecasts and disabled Scale Mode persist.

## Reproducible executive view

From the reviewed Capital checkout use the release runbook to execute `scripts/run_ecosystem.py --root <reviewed-producer-root> --pins <exact-reviewed-pins.json> --output <fresh-output> --fabricated-positive-control`. The actual authenticated Dashboard Node worker returns stage21 `result.ecosystem` containing `portfolio.transactions[0]` and `details`. Its trusted source API is `readEcosystem(token, request)` with independently bound context, identity, digest, current-consent barrier and nested governance validation.

The existing development-only React component `src/pages/dashboard/omnis-lifecycle.tsx` consumes these two objects as `model` and `ecosystemDetails`. Do not wire arbitrary client-entered data directly into it or expose this development-only component as a public production route. The production/missing-model rendering remains HOLD-only. Existing tests validate backend entity scope, forged identity/evidence, revoked credentials/consent and escaped source rendering.

Release qualification rendered this actual component using React SSR against the actual authenticated25-stage report, not disconnected mocked financial data. Fifteen assertions verified shared case/borrower/manufacturer/asset/transaction identifiers, three bank offers, source principal balances, recovery, zeroactual/HOLD and nonadditive alternative labels. A standalone HTML snapshot and JSON source/component hashes are retained in release evidence. This snapshot supports native disclosure drilldown; it does not execute authentication or recheck revoked consent. It is historical authorized audit/demo evidence, not a live access entitlement. No browser-click automation or deployed-route acceptance is claimed.

## Manufacturer demonstration script

1. Establish the shared fictional manufacturer, borrower, operator, equipment and application IDs in the manifest. They are explicit provisional synthetic mappings, not source-owner-accepted real identities. The manufacturer submits; manufacturer and borrower are not silently collapsed into one entity.
2. Show stage1 application and stage2 borrower enrollment. The existing harness, not a new manufacturer form, executes these interfaces.
3. Show stage3 registered terms and stage4 borrower consent. Explain that the manufacturer cannot self-authorize lender access or approve its own credit.
4. Show stage5 evidence state: commercial financial statements/customer liquidity remain UNVERIFIED/MISSING. For the separately fabricated positive control, signed25,000OMNIS/7,500customer test admission is explicitly not real cash. Original missing-evidence runner must retain HOLD.
5. Inspect stage6–9 source-bound equipment, useful life, valuation, residual, insurance references and observation expiry. Source reference is not proof of real insurance coverage or eligibility approval.
6. Inspect customer affordability in stage11 and the executive detail panel: frozen modeledDSCR1.7423, monthly expected debt service19,801.20, initial customer cash7,500. Do not present benefit assumptions as verified customer savings.
7. Compare stage12–14 three identical-term independent fictional bank reviews and conditional selection. No cheapest-offer claim or manufactured preference; stable lexical tie-break is a test convention.
8. Show stage17–18 operating observations and impairment sensitivity, then current application/HOLD status and documentation requirements. No robot connection, deployment command or funded asset is created.

Manufacturer UX acceptance: guided application/equipment/status/affordability/evidence/monitoring demonstration is available. A dedicated manufacturer self-service intake screen, document upload experience, signed commercial disclosures and deployment operations are not added or claimed qualified here. Keep those real-pilot requirements HOLD/NOT_ASSESSED.

## Bank demonstration script

1. Enroll bank-a/bank-b/bank-c separately, each with maker/reviewer/reader identities. Show scoped borrower consent, terms fingerprint and evidence version. No global bank account or shared approval credential.
2. Inspect incoming application, full frozen Capital projection, DSCR, source collateral and insurance references. Explain which assumptions remain unverified; synthetic reports are not actual borrower financial statements.
3. Review bank risk-adjusted contribution and full60month schedules. A financial calculator result does not establish credit authority, underwriting suitability or a guaranteed return.
4. Demonstrate distinct maker/reviewer offer submission and approval in stage12. The event is a conditional synthetic review, not bank commitment. A formal credit memorandum signed by a qualified real lender is not generated or implied by this review event.
5. Inspect stage15 explicitly fabricated closing and stage16 source-owned Veil payment. Principal13,967.87+interest5,833.33 equals19,801.20; fees have separate payer roles. Do not interpret schedules as collected cash.
6. Inspect performing principal986,032.13 and separate default/recovery alternative896,032.13 with90,000recovery cap. Do not aggregate alternative branches or count financed principal as O&L revenue/assets.
7. Revoke bank-a consent and attempt downstream access. Expect denial before the worker loads source data; re-open source state and confirm revocation remains. Retained historical audit evidence is legitimate but does not permit a fresh read.

Bank UX acceptance: source interfaces, conditional-review trail, report access and guided risk/portfolio walkthrough are demonstrable. A production bank work queue, financial-statement upload, completed credit-memorandum workflow, user training, independent lending authority and bank vendor approval remain outside this demonstrated UI and require owner evidence. Do not mark a bank portal production-ready because the executive component renders.

## Executive demonstration script

1. Show the prominent synthetic/HOLD/zeroactual labels before opening the one-authorized-transaction portfolio summary.
2. Expand transaction details; compare case, borrower, manufacturer, operator, equipment and transaction IDs with source events.
3. Inspect pipeline/application/three conditional offers, terms, capital/working-capital requirements, modeled O&Lprofitability and bank/manufacturer/customer economics. No consolidated forecast inclusion or investment action control exists.
4. Inspect equipment valuation and source history. Inspect performing and default branches separately; all scenario figures remain hypothetical.
5. Explain the two fingerprints: shared transaction `context.terms_hash` binds the common contract; nested `calculator_terms_hash` identifies expanded financial calculator defaults. The reporting rename changes no numerical assumptions.
6. Show consent status is ACTIVE_AT_READ, then demonstrate live backend denial in the harness following revocation. A saved screenshot/HTML is historical evidence only.
7. Show actual proprietary capitalzero and missing independent allocation approval even when an explicitly fabricated flywheel is displayed in the companion report. Preserve2m threshold, reserves, disabledScaleMode and actual-zero boundary.

## Local validation and vulnerability boundary

The existing40 Dashboard tests passed with zero skips; frontend build and lint passed before this documentation-only change. The build retains its existing>500kBchunk warning; no warning or control was suppressed. Source component/API were not modified. The SSR artifact verifies15actual-data assertions and contains no executable scripts; it is not an external security certification.

The metadata-only `npm audit --package-lock-only --ignore-scripts --json` was initially blocked by automatic approval review because public-registry lock metadata egress lacked specific authorization. The user then explicitly approved it. The original executed audit reported66affected dependency entries:4critical,37high,21moderate,4low. No denial was bypassed.

Bounded remediation changed only eleven existing dependency-lock nodes, synchronized in package-lock.json and yarn.lock; no direct package.json requirement, application source, peer policy or existing test changed. Final critical package versions are `form-data@4.0.6`, `protobufjs@7.6.6`, `shell-quote@1.12.0` and `websocket-driver@0.7.5`. Seven supporting patches are `hasown@2.0.4`, `long@5.3.2`, `@protobufjs/utf8@1.1.1`, `@protobufjs/fetch@1.1.1`, `@protobufjs/codegen@2.0.5`, `@protobufjs/inquire@1.1.2` and `@protobufjs/eventemitter@1.1.1`. TarballSHA512 integrity was verified. The existing CI install command used --ignore-scripts; a subsequent fresh offline installation passed without --force or legacy-peer-deps. An initial offline attempt failed on uncached inherited React peer metadata; this environment failure is retained in evidence rather than hidden.

A first candidate using protobufjs7.6.3/shell-quote1.9.0 still had a newly applicable parser advisory and one critical shell-quote advisory; it was not accepted. Final audit reports61affected dependency entries:0critical,37high,20moderate,4low. The four original critical package names are absent from the final findings. This is not a clean vulnerability result: higher-level framework/SDK/editor findings remain, including no-fix reports requiring independently reviewed reachability or further remediation before any real/exposed pilot. No broad framework upgrade was performed or assumed outside scope by default.

Evidence preserves `npm-audit.json` (original), `npm-audit-after-critical-fixes.json` (first candidate) and `npm-audit-final-critical-fixes.json` (final), with fresh install,40test/build/lint and actual-component SSR logs. Dependency advisory coverage is **ASSESSED_WITH_FINDINGS**; runtime exploitability of remaining findings is not established by npm audit alone. The isolated offline financial worker and single-component SSR do not start the template's Firebase/Axios/router/editor services, but this is not a full-application reachability proof. Clean security and real/public pilot readiness remain HOLD.

Real pilot requirements remain: source-owner and bank/manufacturer UX acceptance, deployment/session/identity-provider review, admissible commercial and liquidity evidence, legal/compensation approval, accessibility/browser-user acceptance and dependency advisory qualification. None is inferred from this guided synthetic demo.
