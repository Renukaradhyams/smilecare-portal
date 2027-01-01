# Deploying on Hostinger

| Setting | Value |
|---|---|
| Framework | Express (not static Vite) |
| Node version | 22 |
| Install | `npm ci --include=dev` |
| Build | `npm run build` |
| Entry file | `server.js` |

## Environment variables

Use the names in `.env.example`. `JWT_SECRET`, `DEMO_PASSWORD` and the `DB_` values are needed.

## Upgrading from version 1

1. **Back up the database first** (hPanel > Databases > phpMyAdmin > Export).
2. Set `JWT_SECRET` and `DEMO_PASSWORD`.
3. Deploy. The first start updates the database once:
   - all old logins and stored passwords are deleted, and the demo logins are created
   - patients, appointments, prescriptions and medicines are kept
4. Open `/health`. It should say `"db":"connected"`.
5. Log in to each portal.

Going back to version 1 needs the backup from step 1, because version 1 expects the old password columns.
