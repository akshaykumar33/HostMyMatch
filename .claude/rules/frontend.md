---
paths:
  - "apps/**/*.{ts,tsx,css}"
  - "packages/ui/**"
  - "packages/design-system/**"
---

# Frontend rules

- Use design tokens from `packages/design-system`; no raw hex colours, magic spacing or one-off font sizes.
- Every data view implements loading, empty, error, permission-denied and offline states.
- Semantic HTML first; ARIA only to fill gaps. All interactive elements reachable and operable by keyboard
  with a visible focus ring. Form fields have programmatic labels and linked error text.
- Text uses i18n keys; dates, times, numbers and currency go through `Intl` with the user's locale and time zone.
  Layout uses logical properties (`margin-inline-start`) so RTL works.
- Role checks in the UI only hide controls; the server is the authority.
- Before calling a UI change done: check 360px, 768px, 1280px and 1920px widths, light and dark, keyboard-only.
