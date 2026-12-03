# Tech Source CRM

CRM for Tech Source Logistics: deals pipeline, follow-ups, customers, shipments and billing (GST invoices, payment tracking).

Live site: https://divineaurajewelsofficial-cmyk.github.io/dev/

A plain web app with no build step (`index.html`, `styles.css`, `app.js`). Login and data use [Supabase](https://supabase.com). Hosting is GitHub Pages from the `main` branch, so every push to `main` updates the live site within about a minute.

## What it does

| Area | Purpose |
|---|---|
| Dashboard | Follow-ups due, open deals, active and delayed shipments, shipments to bill, outstanding payments |
| Deals | Pipeline board (drag a card to change stage) and list view |
| Detail page | Opens from a deal or customer: stage bar, tags, timeline of calls, tasks and meetings, notes, related shipments and invoices |
| Follow-ups | Follow-ups due and upcoming, plus open tasks and meetings |
| Customers | Contact, GSTIN, payment terms, total billed and outstanding |
| Shipments | LR no., vehicle, driver, ETA, status. "Create invoice" bills a shipment directly |
| Billing | Automatic invoice numbers, GST (0/5/12/18%, CGST+SGST or IGST), payments received, Print / PDF |
| Team | The owner approves or blocks staff (owner only) |

## Accounts and access

- The first account created becomes the **Owner**.
- Staff create their own account with **Create account** on the login page. The owner then presses **Approve** on the Team page. Until then staff see no data.

| | Owner | Staff |
|---|---|---|
| View and edit deals, customers, shipments | Yes | Yes |
| Create invoices and record payments | Yes | Yes |
| Delete invoices | Yes | No |
| Edit company details | Yes | No |
| Approve or block team members | Yes | No |

These rules are enforced in the database (Row Level Security in `supabase/schema.sql`), not only hidden on screen.

## Setup from scratch

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor (safe to run again).
2. Put the Project URL and the publishable key in `config.js`. Never put a secret / service_role key there.
3. Host the folder on any static host. In Supabase, set Authentication > URL Configuration > Site URL to the site's address.

With `config.js` left empty the app runs in demo mode: example data, saved only in that browser.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Notes

- Confirm GST rates and the invoice format with your accountant. GST on goods transport depends on registration and on reverse or forward charge.
- A Supabase free project can pause after a period with no use.

## Files

```
index.html          page shell
styles.css          design
app.js              the whole app (UI and data layer)
config.js           Supabase URL and publishable key
vendor/supabase.js  Supabase client library (v2.120.0)
supabase/schema.sql database tables and access rules
```
