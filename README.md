# Embroidery Factory — Frontend (Next.js)

A Next.js 14 (App Router) frontend for the embroidery production/billing Spring Boot backend.
Login → JWT (kept in memory only) → role-aware tile menu → generic table + form screens for
**Daily Production, Orders, Operators, Customers, Machines, Designs, Users, Cheques**.

## 1. Install & run

```bash
npm install
cp .env.local.example .env.local   # then edit NEXT_PUBLIC_API_URL
npm run dev                        # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` should point at your Spring Boot base path, e.g.
`https://your-app.up.railway.app/api`.

## 2. How auth works

- `lib/tokenStore.js` holds the JWT in a plain JS variable — **never** localStorage/sessionStorage/cookies.
  This satisfies "store the JWT in memory," but it also means a hard page refresh logs the user out
  (there's nothing to rehydrate from). `AuthContext` sends them back to `/login` automatically when that
  happens — this is expected, not a bug. If you'd rather survive refreshes, the usual fix is a short-lived
  access token in memory + a refresh token in an httpOnly cookie, refreshed silently on load; that needs a
  backend `/auth/refresh` endpoint, so it isn't wired up here.
- `lib/jwt.js` decodes the token (`jwt-decode`) and extracts a role/roles claim. It checks `role`, `roles`,
  `authorities`, then `scope`, and strips a `ROLE_` prefix if present. **Adjust `extractRoles()` if your
  token uses a different claim name.**
- `lib/auth.js` posts to `POST /auth/login` with `{ username, password }` and expects
  `{ token: "..." }` (also accepts `accessToken`/`jwt`). Adjust if your `AuthController` differs.
- Every request automatically gets `Authorization: Bearer <token>` via an axios interceptor
  (`lib/apiClient.js`). A `401` response anywhere triggers an automatic logout + redirect to `/login`.

## 3. Roles & permissions

Edit `lib/entityConfig.js`:
- `viewRoles: []` → tile/page visible to anyone logged in. `viewRoles: ['ADMIN']` → only those roles see it
  (others see a locked tile on the dashboard, and a "no access" screen if they hit the URL directly).
- `writeRoles` controls who sees the **Add New** button and the row **edit/delete** actions.

Role strings must match whatever your JWT actually contains (case-insensitive matching isn't built in —
`extractRoles()` normalizes everything to uppercase, so just keep `entityConfig.js` roles uppercase too).

## 4. Backend contract this UI expects

These are the conventions baked into `lib/entityApi.js`. Your Spring controllers can use different
shapes — just adjust that file (it's one place) rather than hunting through every page.

**List** — `GET /{resource}?page=0&size=10&search=...&someDateFilter=2026-01-01`
Expected response (Spring `Page<T>` default):
```json
{ "content": [...], "totalElements": 123, "totalPages": 13, "number": 0, "size": 10 }
```
A plain array or `{ items, total }` shape is also handled as a fallback.

**Single record** — `GET /{resource}/{id}` → the entity JSON.

**Create / Update** — `POST /{resource}` / `PUT /{resource}/{id}` with the JSON body built from
`formFields` in `entityConfig.js`. The keys sent match `formFields[].key` exactly.

**Delete** — `DELETE /{resource}/{id}`.

**Dropdown options** (e.g. picking a Customer on a Cheque) — `GET {optionsEndpoint}?size=1000`,
expects an array (or `.content`/`.items`) of objects with `id`/`name` (falls back to
`value`/`label`/`title`/`username`). See `fetchOptions()` in `lib/entityApi.js`.

**Cheque summary cards** (the orange/green/red boxes) — `GET /cheques/summary`, expected shape:
```json
{ "pendingAmount": 106364611, "pendingCount": 565, "approvedAmount": 1069050, "approvedCount": 10, "rejectedAmount": 90000, "rejectedCount": 1 }
```
This call is best-effort — if the endpoint doesn't exist yet, the cards just don't render (no error
banner spam). Add this endpoint on the backend whenever you're ready, or change/remove `summary` in
`entityConfig.js` for `cheques`.

**Filters** — each filter in `entityConfig.js` has a `param` that's sent verbatim as a query string
param on the list call. Rename `param` to match your `@RequestParam` names.

## 5. Adding/adjusting a module

Everything about a module — columns, filters, form fields, icon, roles, API path — lives in one object
in `lib/entityConfig.js`. There's no per-entity page code to touch; `/[entity]`, `/[entity]/new` and
`/[entity]/[id]` are generic routes that read this config at runtime. To add a 9th tile, add a 9th object
to `entityConfig` and it shows up everywhere automatically.

Column/field `type` values supported:
- columns: `text`, `number`, `date`, `currency`, `badge` (renders a pending/approved/rejected-style pill)
- filters: `text`, `date`
- formFields: `text`, `number`, `date`, `select` (static `options: [{value,label}]` or
  `optionsEndpoint: '/customers'` to load dynamically)

## 6. Error handling

Any failed API call (4xx/5xx/network) shows a red banner top-right for ~6s
(`context/ErrorContext.js`, driven by `lib/eventBus.js`). It pulls `message`/`error` from the response
body if present, otherwise falls back to a sensible message per status code.

## 7. Mobile

Tiles reflow to a 2-column grid, the filter bar stacks vertically, and tables scroll horizontally inside
their card on narrow viewports rather than overflowing the page.

## 8. Deploying

This is a standalone Next.js app — deploy it anywhere that runs `next build && next start` (Vercel,
Railway, etc.), pointing `NEXT_PUBLIC_API_URL` at your deployed Spring Boot service.
