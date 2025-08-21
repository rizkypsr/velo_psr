# 🚀 Project Rules

**Stack**: Next.js **15.4.6** • TypeScript • Tailwind CSS • shadcn/ui

---

## 📦 Project Setup

* **Framework & Language**

  * Next.js 15.4.6 with **App Router**
  * Strict **TypeScript** mode
  * **ESLint + Prettier** for linting & formatting
  * **Tailwind CSS** for styling
  * **shadcn/ui** for UI components

* **Directory Structure**

  ```bash
  src/
    app/          # Next.js app router (routes)
    components/   # Reusable UI components (atoms, molecules, organisms)
    features/     # Domain-specific modules (auth, dashboard, etc.)
    hooks/        # Custom React hooks
    lib/          # Utilities, helpers, config
    styles/       # Tailwind globals, themes
    types/        # Global TypeScript types/interfaces
  ```

---

## 🧑‍💻 Coding Standards

* **TypeScript**

  * Always type function arguments & returns
  * Prefer `type` over `interface` (unless extending)
  * Use `as const` for unions (avoid `enum` unless needed)

* **React & Next.js**

  * **Server components by default** → `"use client"` only when needed
  * Use `async/await` in server components (instead of `useEffect`)
  * Keep components **small & reusable**
  * Use **absolute imports** (`@/` alias → `src/`)

* **Tailwind & Styling**

  * Follow **utility-first** classes in JSX
  * Use `cn` helper (from `shadcn/ui`) for conditional classes
  * Avoid inline styles unless necessary
  * Use **class-variance-authority (cva)** for UI variants

* **shadcn/ui**

  * Store primitives in `@/components/ui/*`
  * Store composed components in `@/components/*`
  * Customize via `tailwind.config.ts`, not direct style overrides

---

## 🔒 Best Practices

* **State Management**

  * Use React hooks for local state

* **Error Handling**

  * Use `error.tsx` in routes for error boundaries
  * Centralize API error handling in `lib/api.ts`

---