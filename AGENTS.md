# AGENTS.md — Persistent Project Conventions & Architectural Rules

## 1. Token Economy & Scope Discipline
* **No Unsolicited Audits**: Never run full-repository audits, codebase scans, or unrequested dependency checks for localized feature edits.
* **Targeted Line Scoping**: Fetch targeted line ranges (`StartLine`/`EndLine`) when using `view_file`. Avoid reading entire files when making specific changes.
* **Documentation Lookup**: Check `docs/index.md` first before reading any doc files. Fetch only the relevant sub-document or line range.
* **Surgical Code Edits**: Use `edit_file` and `multi_edit_file` for targeted diffs. Never overwrite entire files for small or localized edits.
* **Incremental Verification**: Use `lint_applet` for quick syntax/linter checks during iterative work. Defer full builds (`compile_applet`) to feature completion.

## 2. Directory & Module Boundaries (DAG Compliance)

### Unidirectional Dependency Constraint (Strict Hierarchy)
```text
  apps/web/src/pages/       ---> Can import from features/, shared/, @contracts
  apps/web/src/features/    ---> Can import from shared/, @contracts, co-located feature files
  apps/web/src/shared/      ---> CAN ONLY import from shared/, @contracts, external npm packages
                                 STRICTLY FORBIDDEN: Imports from features/ or pages/
```

### Frontend Architecture (`apps/web/src/`)
* `features/<domain>/components/` — Feature-specific UI components (e.g. `ProductCard`, `InquiryModal`, `AdminInquiries`).
* `features/<domain>/hooks/` — Custom domain hooks (e.g. `useProducts`, `useInquiryForm`).
* `features/<domain>/styles/` — Feature CSS modules (`*.module.css`).
* `features/<domain>/utils/` — Feature utility helpers (`product.utils.js`).
* `shared/ui/` — Domain-agnostic UI primitives ONLY (`Button`, `Card`, `Badge`, `Modal`, `Table`, `Input`, `Alert`, etc.). No domain logic allowed in `shared/ui`.
* `shared/context/` — Global application contexts (`SiteContext`, `SiteUIContext`).
* `shared/utils/` — Pure shared formatting & parsing helpers (`formatters.js`, `parsers.js`, `whatsapp.js`).

### Backend Architecture (`apps/api/src/`)
* `modules/<domain>/` — Every backend domain module MUST strictly implement the 6-layer pattern:
  1. `<domain>.routes.js` — HTTP route definitions and rate-limit middleware.
  2. `<domain>.controller.js` — HTTP request/response envelopes and status codes.
  3. `<domain>.service.js` — Business logic, calculations, and domain rules.
  4. `<domain>.repository.js` — SQL data access & LibSQL SQLite queries.
  5. `<domain>.mapper.js` — Entity transformations between DB rows and API contracts.
  6. `<domain>.validator.js` — Zod schema validation adapters (`@vishal/contracts`).

### Design Tokens & Icon Standards
* **Design Token Hierarchy**: Standardized 3-level token system (Primitive → Semantic → Component) in `tokens.css` mapped via Tailwind v4 `@theme`. Never hardcode hex color strings (`#161c24`, `#6bbf54`) in JSX or CSS modules — use design tokens (`var(--brand-primary)`, `var(--navy-900)`).
* **Icon Standard**: Standardize strictly on `@iconify/react` using the `hugeicons:*` Stroke Rounded icon family. Do not add secondary icon packages.

### Asset & Storage Boundaries
* Static Assets: `apps/web/src/assets/images/<category>/` (`backgrounds/`, `brand/`, `manufacturing/`, `maps/`, `marketing/`).
* Runtime Uploads: `uploads/` (`uploads/products/`, `uploads/categories/`, `uploads/company/`, `uploads/content/`).

## 3. Execution & Quality Standards
1. **Context Scoping**: Fetch targeted line ranges only; never load unreferenced files.
2. **Syntax Density**: Use ternary expressions, nullish coalescing (`??`), and optional chaining (`?.`).
3. **Comments**: Document *why*, never *what*.
4. **Error Handling**: Unified error classes; concise guard clauses early in function execution.
5. **Verification Pipeline**: Run `npm run lint`, `npm run test:api`, `npm run test:web`, and `npm run test:e2e` to verify zero regressions before concluding turns.
6. **UI/UX First Principles**: Adhere to `docs/design-system/first-principles-ui-ux.md` (hierarchy, proximity, base-4/8 spacing, soft tinted shadows, 45-75ch measure, max 2 typefaces, multi-signal feedback) and [`ui_first_principles_skills/`](ui_first_principles_skills/README.md).
7. **Official Rules Reference**: Detailed architectural rules and decision matrices are documented in [`RULES.md`](RULES.md).

## 4. Installed Agent Skills (`addyosmani/agent-skills`)
All 26 engineering workflow skills from [`addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) are installed in [`.agents/skills/`](.agents/skills/) (universal discovery path, symlinked into [`.claude/skills/`](.claude/skills/) and tracked in [`skills-lock.json`](skills-lock.json)). Load skills on demand rather than pre-loading all files.

* **Routing Entry Point**: Check [`.agents/skills/using-agent-skills/SKILL.md`](.agents/skills/using-agent-skills/SKILL.md) before non-trivial tasks to match task phase/intent to the corresponding `SKILL.md` workflow.
* **Define & Plan**:
  * Requirements interrogation: [`interview-me`](.agents/skills/interview-me/SKILL.md), [`idea-refine`](.agents/skills/idea-refine/SKILL.md)
  * Specifications & constraints: [`spec-driven-development`](.agents/skills/spec-driven-development/SKILL.md), [`constraint-driven-development`](.agents/skills/constraint-driven-development/SKILL.md)
  * Task breakdown: [`planning-and-task-breakdown`](.agents/skills/planning-and-task-breakdown/SKILL.md)
* **Build**:
  * Vertical slices & verification: [`incremental-implementation`](.agents/skills/incremental-implementation/SKILL.md), [`test-driven-development`](.agents/skills/test-driven-development/SKILL.md)
  * Context & accuracy: [`context-engineering`](.agents/skills/context-engineering/SKILL.md), [`source-driven-development`](.agents/skills/source-driven-development/SKILL.md), [`doubt-driven-development`](.agents/skills/doubt-driven-development/SKILL.md)
  * Domain engineering: [`frontend-ui-engineering`](.agents/skills/frontend-ui-engineering/SKILL.md), [`api-and-interface-design`](.agents/skills/api-and-interface-design/SKILL.md)
* **Verify & Review**:
  * Debugging & browser checks: [`debugging-and-error-recovery`](.agents/skills/debugging-and-error-recovery/SKILL.md), [`browser-testing-with-devtools`](.agents/skills/browser-testing-with-devtools/SKILL.md)
  * Quality & simplification: [`code-review-and-quality`](.agents/skills/code-review-and-quality/SKILL.md), [`code-simplification`](.agents/skills/code-simplification/SKILL.md)
  * Audits: [`security-and-hardening`](.agents/skills/security-and-hardening/SKILL.md), [`performance-optimization`](.agents/skills/performance-optimization/SKILL.md), [`accessibility-engineering`](.agents/skills/accessibility-engineering/SKILL.md)
* **Ship & Maintain**:
  * Delivery & lifecycle: [`git-workflow-and-versioning`](.agents/skills/git-workflow-and-versioning/SKILL.md), [`ci-cd-and-automation`](.agents/skills/ci-cd-and-automation/SKILL.md), [`shipping-and-launch`](.agents/skills/shipping-and-launch/SKILL.md)
  * Operations & docs: [`observability-and-instrumentation`](.agents/skills/observability-and-instrumentation/SKILL.md), [`documentation-and-adrs`](.agents/skills/documentation-and-adrs/SKILL.md), [`deprecation-and-migration`](.agents/skills/deprecation-and-migration/SKILL.md)
