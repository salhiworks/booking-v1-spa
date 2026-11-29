# Spa Booking Website

React + TypeScript + Vite + Supabase. The setup steps are in the Profit Studio guide for this template.

## Troubleshooting

### Database setup is out of date

The booking section shows "Online booking needs a database update." when this Supabase project was created with an earlier version of the setup SQL, before the booking rules (busy times function, business time zone).

- The Full Setup SQL is for a new, empty project; on an existing project it stops at the first table that already exists.
- A site that isn't live yet: create a new Supabase project, run the latest Full Setup SQL from the guide, and update the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- A live site with real bookings: don't delete anything; contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
