# Backend setup (Supabase free plan)
1. supabase.com par project banayein. SQL Editor mein `supabase/setup.sql` poora chalayein (purana project ho to bhi dobara chalayein).
2. Authentication > Sign In / Providers: "Allow new users to sign up" **band** karein.
3. Authentication > Users > Add user: wahi email jo `admins` table mein hai, "Auto Confirm" on.
4. Netlify > Environment variables: `PUBLIC_SUPABASE_URL` aur `PUBLIC_SUPABASE_ANON_KEY` (service_role kabhi nahi).
5. Redeploy. Team login: `/admin`

Keys set na hon to `/admin` **demo mode** mein khulta hai: data sirf usi browser mein rehta hai.

Staff jodna: user banayein (step 3), phir `insert into public.admins (email, role) values ('...','staff');`
Staff package bana sakta hai; rates sirf owner badal sakta hai.
