# Keyroster website

Keyroster shows a small team who can reach which app, and what still has to be
closed. This is the website. The API is in the `rbac-server` repository.

React 18, TypeScript, Vite, Redux Toolkit and Tailwind CSS.

## Run it

Start the API on port 5000 first (see its README), then:

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # date rules, in two time zones
pnpm build
```

The app always calls `/api` on its own address, so the refresh cookie is first-party.
Vite forwards it in development and `vercel.json` in production.

**Before deploying:** `vercel.json` still points to the API of the older RBAC project.
Change it to the new API first.

## Pages

| Path | Page | Who |
|---|---|---|
| `/` | Access map | Everyone. Members see only their own access |
| `/close` | Accounts to close | Owner, manager |
| `/history` | History | Owner |
| `/users` | Sign-ins and invites | Owner |
| `/sessions` | Your devices | Everyone |
| `/signup`, `/register`, `/login` | New organization, invite, sign in | Signed out |

The API checks every permission again. Hiding a page is only for convenience.

## Colours

Each colour has one meaning. Darker blue is a higher level of access, amber is access
that ends, red is access that must be closed, and green is closed. The words are
always there too, so nobody has to rely on colour.

## Code

- `src/lib/access.ts`: rules for dates and for what must be closed
- `src/access/`: the shared map and the dialogs that change it
- `src/services/api.ts`: access token in memory, one shared refresh at a time
