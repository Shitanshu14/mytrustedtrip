# Backend setup (Supabase free plan)
1. supabase.com par project banayein. SQL Editor mein supabase/setup.sql chalayein.
2. Authentication > Sign In / Providers: "Allow new users to sign up" band karein.
3. Authentication > Users > Add user: wahi email jo admins table mein hai, "Auto Confirm" on.
4. Netlify > Environment variables: .env.example ke dono values (anon key, service_role kabhi nahi).
5. Redeploy. Admin page: /admin
