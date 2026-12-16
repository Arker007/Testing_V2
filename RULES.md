# RULES.md — Official System Architecture & Engineering Rules

This document establishes the mandatory architectural enforcement rules, dependency constraints, component ownership boundaries, design-token standards, and verification pipelines for the **Vishal Enterprise** monorepo. All engineers and AI coding agents MUST strictly follow these rules without exception.

---

## 🏛️ 1. Unidirectional Dependency Constraint (DAG Rule)

The application enforces a strict Directed Acyclic Graph (DAG) for imports across all workspaces (`apps/web`, `apps/api`, `packages/contracts`). Lower architectural tiers must NEVER import from higher tiers.

```text
                  ┌──────────────────────────────┐
                  │    pages/ (Route Containers) │
                  └──────────────┬───────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────┐
                  │ features/<domain>/ (Modules) │
                  └──────────────┬───────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────┐
                  │   shared/ (UI Primitives)    │
                  └──────────────┬───────────────┘
                                 │
                                 ▼
                  ┌──────────────────────────────┐
                  │ @contracts (Shared Zod/Enums)│
                  └──────────────────────────────┘
```

### Import Permission Matrix

| Importing Layer | Permitted Import Destinations | STRICTLY FORBIDDEN Imports |
| :--- | :--- | :--- |
| `pages/` | `features/`, `shared/`, `@contracts` | Direct DB queries, un-encapsulated logic |
| `features/<domain>/` | Co-located feature files, `shared/`, `@contracts` | Other feature internals (use public facade `features/<domain>/index.js`), `pages/` |
| `shared/` | `shared/` internal files, `@contracts`, external npm packages | **`features/`**, **`pages/`** (NO UPWARD IMPORTS ALLOWED) |
| `packages/contracts/` | Internal contract files, `zod` | **`apps/web`**, **`apps/api`** (Universal shared package) |

### Specific Violations & Corrective Actions
- **Product Card Location**: `ProductCard` contains product spec parsing and category logic — it MUST live in `apps/web/src/features/products/components/cards/ProductCard.jsx`. It must NEVER be placed in `shared/ui/data-display/`.
- **Inquiry Modal Location**: `InquiryModal` and `TimedInquiryModal` contain customer RFQ submission state and business workflows — they MUST live in `apps/web/src/features/inquiries/components/`. They must NEVER be placed in `shared/ui/overlays/`.
- **Legacy Shims**: If a file in `shared/` is deprecated and moved to `features/`, leave a thin re-export shim in `shared/` to maintain 100% backwards compatibility during refactoring.

---

## 🧩 2. Component Classification & Decision Gate

Before creating or editing any UI component, follow this decision tree to determine its exact filesystem location:

```text
               Does this component contain domain knowledge
               (e.g., product specs, quote forms, catalog)?
                              /          \
                            YES           NO
                            /              \
           [Feature Component]           Is this used across
           Place in features/<domain>/    multiple distinct features?
           components/                       /          \
                                           YES           NO
                                           /              \
                                   [Shared Primitive]   [Co-located Local]
                                   Place in shared/ui/   Place in feature/
```

### Component Ownership Mapping

| Component Type | Domain / Scope | File Location | Example Components |
| :--- | :--- | :--- | :--- |
| **Domain Cards** | Products | `apps/web/src/features/products/components/cards/` | `ProductCard`, `ProductListItemCard`, `ProductGridSkeletonCard` |
| **RFQ & Quote Workflows** | Inquiries | `apps/web/src/features/inquiries/components/` | `InquiryModal`, `TimedInquiryModal`, `AdminInquiries` |
| **Catalog Views** | Catalog | `apps/web/src/features/products/components/catalog/` | `ProductCatalog`, `ProcurementAdvantage`, `QuickViewModal` |
| **Admin Widgets** | Admin / ERP | `apps/web/src/features/admin/components/` | `Dashboard`, `AdminTable`, `RichTextEditor` |
| **UI Primitives (Atoms)**| Shared / Universal | `apps/web/src/shared/ui/` | `Button`, `Input`, `Card`, `Badge`, `Modal`, `Alert`, `Table` |

---

## ⚙️ 3. Canonical Utilities & File Organization

1. **Product Utilities**: All product specification parsing, load capacity calculations, dimensions formatting, and feature simplification logic MUST reside in `apps/web/src/features/products/utils/product.utils.js`.
   - Never create duplicate files like `productUtils.js`. If legacy imports reference `productUtils.js`, it must be a 5-line re-export shim pointing to `product.utils.js`.
2. **Inquiry Form Hook**: All RFQ form state, validation, phone formatting, and clipboard copying MUST be managed via `apps/web/src/features/inquiries/hooks/useInquiryForm.js`.

---

## 🏗️ 4. Backend 6-Layer Architecture Contract (`apps/api/src/modules/`)

Every domain module in `apps/api/src/modules/<domain>/` MUST strictly implement the 6-layer architecture pattern:

```text
  Client Request ---> [1. Routes] (.routes.js)
                           │
                           ▼
                      [2. Controller] (.controller.js)
                           │
                           ▼
                      [3. Service] (.service.js) <---> [6. Validator] (.validator.js)
                           │
                           ▼
                      [4. Repository] (.repository.js) <---> [5. Mapper] (.mapper.js)
                           │
                           ▼
                      [LibSQL / SQLite DB]
```

1. **Routes (`<domain>.routes.js`)**: Declares Express endpoints, mounts rate limiters (`authLimiter`, `contactLimiter`), and handles route parameters.
2. **Controller (`<domain>.controller.js`)**: Handles HTTP requests/responses, extracts params/query/body, delegates to Service, and formats JSON envelopes `{ success: true, data: [...] }`.
3. **Service (`<domain>.service.js`)**: Executes business rules, load calculations, status updates, and invokes Zod schema validation adapters.
4. **Repository (`<domain>.repository.js`)**: Executes SQL data access queries via `@libsql/client` against `storage/database/vishal_enterprise.db`.
5. **Mapper (`<domain>.mapper.js`)**: Transforms raw database row objects into clean API entity objects.
6. **Validator (`<domain>.validator.js`)**: Adapts isomorphic Zod validation schemas exported from `@vishal/contracts`.

---

## 🎨 5. Design Token Hierarchy & Zero-Hex Policy

1. **3-Level Token Model**:
   - **Level 1 (Primitive)**: Base palette and dimensions (`--navy-900`, `--green-500`, `--space-4: 16px`).
   - **Level 2 (Semantic)**: Intent tokens (`--brand-primary`, `--bg-canvas`, `--bg-surface`, `--text-primary`, `--border-subtle`).
   - **Level 3 (Component)**: UI geometry tokens (`--btn-height-md: 44px`, `--nav-height: 72px`).
2. **Tailwind v4 Integration**: Tokens are declared in `apps/web/src/shared/styles/core/tokens.css` and exposed to Tailwind via `@theme`.
3. **Zero-Hex Policy**: Direct hex colors (`#161c24`, `#6bbf54`) are strictly forbidden in JSX inline styles, CSS modules, and Tailwind arbitrary classes. Always use CSS variable design tokens (`var(--brand-primary)`, `var(--navy-900)`).
4. **Icon Standard**: Standardize strictly on `@iconify/react` using the `hugeicons:*` Stroke Rounded icon set. Do not import secondary icon packages (Lucide, FontAwesome, etc.).

---

## 💻 6. Code Quality, Syntax Density & Guard Clauses

1. **Guard Clauses**: Use early returns to fail fast and flatten nested logic:
   ```js
   // PREFER: Early return guard clause
   if (!product) return null;
   if (!product.published) return <UnpublishedState />;
   ```
2. **High-Density Operators**: Use ternary expressions, nullish coalescing (`??`), and optional chaining (`?.`):
   ```js
   const staticLoad = product?.specifications?.static_load_kg ?? 0;
   ```
3. **Comments**: Document *why* complex business calculations exist, never restate *what* the code does.

---

## 🧪 7. Verification & Regression-Testing Pipeline

Before concluding any turn or completing a feature change, execute the full verification suite to guarantee zero regressions:

1. **Syntax & Linter**: `npm run lint` (0 errors required).
2. **Backend Unit & Layer Tests**: `npm run test:api` (61 tests must pass).
3. **Frontend Component & Alias Tests**: `npm run test:web` (24 tests must pass).
4. **End-to-End Workflow Journeys**: `npm run test:e2e` (12 tests must pass).
5. **Applet Compilation**: `compile_applet` (must build successfully).

---

## 🛠️ 8. Agent Skills Integration (`addyosmani/agent-skills`)

This repository integrates the 26 production engineering skills from [`addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) under [`.agents/skills/`](.agents/skills/) (with Claude Code symlinks in [`.claude/skills/`](.claude/skills/) and provenance pinned in [`skills-lock.json`](skills-lock.json)):

1. **Skill Discovery & Routing**: Start from [`.agents/skills/using-agent-skills/SKILL.md`](.agents/skills/using-agent-skills/SKILL.md) and the phase-to-skill catalog in [`AGENTS.md`](AGENTS.md#4-installed-agent-skills-addyosmaniagent-skills).
2. **Project Rules Take Precedence**: Skill workflows complement—and must strictly obey—the Vishal Enterprise DAG, 6-layer backend, zero-hex token, and `hugeicons:*` standards defined in Sections 1–7 of this document.
3. **UI First-Principles Pairing**: Pair [`frontend-ui-engineering`](.agents/skills/frontend-ui-engineering/SKILL.md) and [`accessibility-engineering`](.agents/skills/accessibility-engineering/SKILL.md) with [`ui_first_principles_skills/`](ui_first_principles_skills/README.md) for frontend work.
