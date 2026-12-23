# Forge Digital Studio website

A responsive static agency website built with plain HTML, CSS, and JavaScript. No build step or dependencies are required.

## Edit your business settings

Update `config.js` with the agency email, domain, and contact form endpoint. The optional `logoPath` accepts the supplied logo asset path; the current workspace did not include a logo file, so a text brand mark is used until one is added. The contact email is `ahmad@forge-digital.studio`.

The homepage contact form performs required-field and browser email validation. To enable submission, set `formEndpoint` in `config.js` to a POST endpoint that accepts JSON. With an empty endpoint, the site explicitly says the form is not connected and points visitors to email; it does not display a false success.

## Configure client reviews

The review feature uses Supabase directly; this workspace did not have a database or Cloud configuration. The migration at [20261223131000_create_client_reviews.sql](./supabase/migrations/20261223131000_create_client_reviews.sql) creates the review tables, private contact schema, RLS policies, RPC, and private photo bucket.

1. Create a Supabase project and sign in with an owner account.
2. Install the Supabase CLI, run `supabase link --project-ref <project-ref>`, then `supabase db push` from this repository. Run the database tests with `supabase test db`.
3. Copy the project URL and its public anon/publishable key from **Project Settings → API** into `supabaseUrl` and `supabaseAnonKey` in `config.js`. The anon key is intended for browser use; never put a `service_role` or other secret key in this file. Keep the `private` schema out of the project's exposed API schemas.
4. Deploy the site over HTTPS. Public reviews load through the `reviews` table's approved-only RLS policy. Submissions go through `submit_review`; the database sets them to pending and unverified. Email and any unshared amount are stored only in `private.review_contacts`.
5. In Supabase **Table Editor → public.reviews**, review each submission and set `moderation_status` to `approved` or `rejected`. Set `verified` and `received_discount` to `true` only when appropriate. The client's discount checkbox is private information for moderation and never sets the public discount label. Use the `review_id` to find the private email in `private.review_contacts` when follow-up is needed.

Photos use the private `review-photos` bucket with a 3 MB limit and JPG, PNG, or WebP MIME restrictions. The submission function reserves a unique path only after the email rate limit passes, and storage policies allow uploads only to that pending review's path. Photos can be signed/read only after approval. If an upload fails after the review is saved, the review still remains pending and uses initials instead. The honeypot and three-submissions-per-email-per-24-hour limit provide basic spam protection.

The public form cannot set approval, verification, or public discount fields, and direct anonymous table updates are denied. No hard-coded testimonial records are migrated or published. Until Supabase is configured and the migration is applied, the page displays the review setup error and does not accept review submissions.

Run the browser-side validation tests with `node --test tests/review-core.test.cjs`. They cover half-star ratings, photo limits, and the client payload's exclusion of moderation fields.

## Preview

Open `index.html` directly in a browser or serve the project folder using any static web host. Each fictional business concept is a separate page in `demos/`. Demo forms validate locally and confirm: “Concept demo: nothing was sent.” External ordering URLs and map locations are illustrative placeholders; replace them before using any demo as a real business website.
