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
6. **UI/UX First Principles**: Adhere to `docs/design-system/first-principles-ui-ux.md` (hierarchy, proximity, base-4/8 spacing, soft tinted shadows, 45-75ch measure, max 2 typefaces, multi-signal feedback).
7. **Official Rules Reference**: Detailed architectural rules and decision matrices are documented in `RULES.md`.
