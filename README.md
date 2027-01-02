# Aradhya Hospital Management

Clinic website and portals for admin, reception, doctors, pharmacy and patients, with a waiting-room TV display.
React + Vite in `src/`, Express + MySQL in `server/`, both served by `server.js`.

## A visit, start to finish

1. A patient books on the website, or reception books for them.
2. Reception presses **Arrived** on the Queue page. The patient gets a token number.
3. Reception or the doctor presses **Call**. The TV shows the token and reads it out.
4. The doctor starts the visit, writes the diagnosis and prescription, and completes it.
5. Pharmacy dispenses. Stock goes down and a bill is created.
6. Reception takes the payment on the Billing page.

## Logins

Passwords are stored hashed and are never shown or committed. Set `DEMO_PASSWORD` on the server to get one demo login per role:

| Portal | Email |
|---|---|
| Admin | `admin@aradhya.demo` |
| Doctor | `doctor@aradhya.demo` |
| Reception | `reception@aradhya.demo` |
| Pharmacy | `pharmacy@aradhya.demo` |
| Patient | `patient@aradhya.demo` |

Anyone with the demo password can see everything in the database, so use demo logins only with sample data.
For a real clinic: create real logins in Admin > Staff Logins, then delete `DEMO_PASSWORD` and restart.

## Waiting-room TV

On the TV's browser, log in once as reception, open Queue > **Open TV display**, then press **Tap to turn on voice** and **Full screen**.
The TV keeps its own view-only pass for 180 days. Changing that reception login's password disconnects it.

## Run locally

Needs Node 22+ and MySQL or MariaDB. Copy `.env.example` to `.env` and fill it in.

```bash
npm install
npm run build && npm start    # website and API on http://localhost:3000
npm run dev                   # live-reloading website on :8080, using the API on :3000
```

## Tests

```bash
npm run lint && npx tsc --noEmit -p tsconfig.app.json
TEST_API=1 npm run test:api   # needs DEMO_PASSWORD and a throwaway database: it writes test records
```

Deployment: see [HOSTINGER_DEPLOYMENT.md](HOSTINGER_DEPLOYMENT.md).

## Booking and visit rules

- A patient is recognised by **name plus phone (or email)**. Family members who share a phone get separate records.
- Two visits with one doctor never overlap, and one patient cannot have two visits at the same time.
- Weekly closed days are set in Admin > Settings. Holidays and doctor leave are under **Holidays & Leave** (admin and reception).
- A future visit cannot be marked Completed or No Show.
- Expired medicine cannot be prescribed or dispensed.
- Only an admin can refund a paid bill. The bill stays on record with the reason and leaves the revenue total.
- If the database is down at start, the server keeps trying and answers 503 until it connects.

## Daily tools

- **Walk-in patient** (reception queue): gives a token at once, no booking needed.
- **Vitals**: entered in the queue, shown to the doctor and printed on the prescription.
- **Reports and X-rays**: PDF, JPG, PNG or WEBP up to 5 MB, kept in the database (so a new deploy never removes them) and included in database backups. Patients see their own files.
- **Follow-ups**: the doctor sets a date; reception sees who is due, until the visit is booked.
- **Price list, bills, part payments, discounts**; a UPI code shows when a UPI ID is set in Settings. UPI payments are confirmed by reception, not automatically.
- **Day closing**: money by method for any day, with a cash check.
- **Activity** (admin): who did what.

## Demo data

Admin > Settings > **Load demo data** deletes all patient records and adds a sample clinic dated around today. It works only while `DEMO_PASSWORD` is set. For a real clinic, remove `DEMO_PASSWORD`.
