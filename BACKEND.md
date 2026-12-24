# Backend setup (Supabase free plan)
1. Create a project on supabase.com. Run all of `supabase/setup.sql` in the SQL Editor. **Existing projects must run it again** (it adds visitor history and PDF storage).
2. Authentication > Sign In / Providers: turn **off** "Allow new users to sign up".
3. Authentication > Users > Add user: use the email listed in the `admins` table, with "Auto Confirm" on.
4. Netlify > Environment variables: `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` (never the service_role key).
5. Redeploy. Team login: `/admin`

Without keys, `/admin` opens in **demo mode**: data stays in that browser only.

To add staff: create the user (step 3), then `insert into public.admins (email, role) values ('...','staff');`
Staff can create packages; only the owner can change rates.

PDF links can be opened by anyone who has the link. To remove one, delete the file in Storage > quote-pdfs.
