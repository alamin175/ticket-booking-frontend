# Ticketly

Book bus, train, movie, concert and event tickets. This is the web app: Next.js (App Router), React, Tailwind CSS,
shadcn/ui, TanStack Query, Zustand, React Hook Form, Zod and Recharts, written entirely in JavaScript.

## Run it

1. Set up and start the API first: see the README of `ticket-booking-backend`.
2. Then, with Node.js 22 or newer:

```bash
npm install
npm run dev        # http://localhost:3000
```

For a presentation, use the faster production build: `npm run build` and then `npm start`.

The API address defaults to `http://localhost:5000`. To change it, copy `.env.example` to `.env.local`, edit it and rebuild.
Open the app on port 3000: the API rejects writes from any other origin unless you change `CLIENT_URL` in the backend.

| Role | Email | Password |
| --- | --- | --- |
| Administrator | admin@ticketly.local | Admin@123 |
| Customer | user@ticketly.local | User@123 |

## Structure

```
app/(site)       public pages, seat selection, checkout, customer dashboard
app/(auth)       sign in, registration, password reset
app/admin        admin panel
components/      shared components, components/ui (shadcn), components/admin
hooks/, lib/     data fetching, formatting, validation
store/           seat selection (Zustand, kept for the browser session)
```

`next.config.mjs` proxies `/api` and `/uploads` to Express, so the session cookie stays on one origin.

## Demo script

1. As a customer, search Dhaka to Sylhet, choose seats, apply `WELCOME10`, pay with the declined card, then with a working one.
2. Open the same departure in a private window: the seats are reserved or booked there.
3. Download the PDF ticket and save the QR code image.
4. As the administrator, open Verify tickets, upload the QR image, check in, and verify again to see it refused.
5. Cancel a booking as the customer and approve the refund as the administrator.
6. Finish with the admin dashboard and a CSV export.

All payments are simulated. No card data is collected.


//For my understand a little notes:
Ticketly is built across both repos, and it's running now at http://localhost:3000 with fresh demo data. All eight phases are done, it's JavaScript only, and nothing in it costs money. I haven't committed or pushed anything.

Role	Email	Password
Admin	admin@ticketly.local	Admin@123
Customer	user@ticketly.local	User@123
Running it later
Once per machine, run npm install in both repos and npm run setup in the backend. Then:


# ticket-booking-backend
npm run db:local      # again after each PC restart
npm run db:migrate
npm run db:seed       # replaces all data
npm run dev

# ticket-booking-frontend
npm run dev