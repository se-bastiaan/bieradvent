# Agent Instructions

Read [README.md](./README.md) (setup & scripts) and [ARCHITECTURE.md](./ARCHITECTURE.md) (stack, directory layout, security model, PocketBase schema) before making changes. This file covers working style, project conventions, and gotchas not documented there.

## Engineering Discipline

Solve the full problem with the least new code.

- **Scope first:** Read the task and the code it touches. Trace callers, tests, fixtures, and config before editing. Fix root causes once in shared code.
- **Smallest complete change:** Prefer reusing an existing helper/component/pattern, then platform/stdlib features, then an installed dependency, before writing custom code. No speculative abstractions, wrappers, or "for later" config.
- **Finish the change:** Update broken callers/tests, preserve error handling and validation when moving code, and add a focused test for non-trivial new logic (branches, parsers, rules, security).
- **Never cut:** Validation at trust boundaries, error handling that prevents data loss, security/fair-play rules, accessibility, or anything the user explicitly asked for.
- **Comments:** Explain *why*, not *what*, in one line. Mark intentional limits with `shortcut: <limit>, <when to upgrade>`.
- **Closing note:** End replies with 1–2 lines noting what was skipped or not checked, and any risk the user should know.

## Language, Copy & White-Labeling

- **Dutch UI, English code:** All user-facing copy, validation errors, ARIA labels, and email templates are in **Dutch** (`nl`). Code, identifiers, comments, tests, and commit messages are in **English**.
- **Never hardcode brand names:** Always read branding from `brandConfig` (`frontend/src/services/brand.ts`) on the frontend and `brand_config.js` in PocketBase hooks.
- **Theme-safe styling:** Use daisyUI semantic tokens (`base-100..300`, `primary`, `warning`, `error`) and `amber-*` utilities (automatically remapped from `THEME_PRIMARY` at build time). Preserve high contrast on the dark theme.

## Frontend Conventions (`frontend/`)

- **Dates & timezones:** Always use the `Temporal` helpers in `frontend/src/services/dates.ts` (`APP_TIMEZONE`, derived from `brand.json`'s `timezone` with default `'Europe/Amsterdam'`). Avoid raw `new Date()` parsing — PocketBase returns UTC timestamps with a space instead of `T`.
- **Motion & accessibility:** Gate JS animations with `prefersReducedMotion()` (`frontend/src/services/motion.ts`) and pair CSS animations/transitions with `@media (prefers-reduced-motion: reduce)`. Keep keyboard navigation, focus states, and ARIA attributes working.
- **Rich text:** Sanitize any rendered TipTap HTML with DOMPurify and wrap it in `.rich-text-content` to keep parity with `.ProseMirror` styles in `frontend/src/style.css`.
- **Layering:** Keep PocketBase SDK calls in `src/stores/` or `src/services/`, not directly inside `.vue` components. Use the `@/` import alias.
- **UI library:** Prefer daisyUI 5 component classes (`btn`, `card`, `badge`, `modal`, etc.) over hand-rolled equivalents, and check `frontend/src/style.css` for existing theme overrides (e.g. `.glass-panel`, `.range`).

## Backend Conventions (`backend/`)

- **PocketBase JSVM (Goja):** Files in `backend/pb_hooks/` run in PocketBase's embedded JS VM, not Node.js. Do not import Node built-ins or npm packages; keep `/// <reference path="../pb_data/types.d.ts" />` and use PocketBase globals (`routerAdd`, `onRecord*`, `$dbx`, `$apis`, `$os.getenv`).
- **Migrations:** Add a new timestamped migration in `backend/pb_migrations/` for schema or API-rule changes. Never modify already-applied historical migrations.
- **Fair-play & security invariants:** Any change touching `beers`, `reviews`, or `users` rules/hooks must preserve blind ratings, hidden future doors, and server-side `userName` enforcement, with tests in `backend/test/`.

## Verification & Git Hygiene

- **Before finishing:**
  - Frontend changes: run `pnpm --dir frontend test`, `pnpm --dir frontend typecheck`, and `pnpm --dir frontend lint`.
  - Backend changes: run `pnpm --dir backend test` (note: `pocketbase_rules.test.mjs` needs the local `./backend/pocketbase` binary).
- **Frontend test defaults:** `frontend/src/test/setup.ts` resets Pinia before each test, mocks `canvas-confetti`, `window.matchMedia`, and `HTMLDialogElement.showModal/close`, and stubs `RouterLink`. `@vue/test-utils` stubs `<transition>` by default; pass `global: { stubs: { transition: false } }` when testing transition hooks.
- **Pre-commit & commits:** `.githooks/pre-commit` runs `lint-staged` (`eslint --fix` + `prettier --write`) on staged frontend files. Use Conventional Commits (e.g. `feat(frontend): ...`, `fix(backend): ...`, `chore: ...`).
