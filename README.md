# app-downloads

Download site for HandySolver desktop apps. No build step: plain HTML + JavaScript, hosted free on Vercel, data in a free Supabase project.

- `index.html`: the public screen. Anyone can open it (no login) and sees every published app with Windows / macOS / Linux downloads.
- `admin.html`: the admin screen. Only the admin signs in. Add, edit, hide or delete apps and paste each app's download links.
- `sql/setup.sql`: the database tables and the rules that keep everyone except admins read-only.
- `config.js`: the Supabase URL and publishable key (public values). Leave empty to try the screens in demo mode.

Installer files are **not** uploaded here (Supabase's free plan caps files at 50 MB). Each app stores download *links*, for example the
files of a GitHub release (`https://github.com/<owner>/<repo>/releases/download/<tag>/<file>`).

## One-time setup (about 10 minutes, free)
1. **Supabase project.** supabase.com, New project (a new one just for this site is best). Wait until it is ready.
2. **Tables.** SQL Editor, paste all of `sql/setup.sql`, Run.
3. **Admin login.** Authentication, Users, Add user, Create new user: enter the admin's email and a strong password (tick "Auto confirm").
   Supabase stores the password hashed in its database. Then run in the SQL editor (use the admin's email):
   `insert into public.admins (user_id) select id from auth.users where email = 'ADMIN-EMAIL-HERE';`
4. **Lock sign-ups.** Authentication, Sign In / Providers (or Settings), turn **off** "Allow new users to sign up". Only the admin you created can sign in.
5. **Connect the site.** Project Settings, API: copy the Project URL and the publishable (anon) key into `config.js`, commit and push.
6. **Deploy.** vercel.com, Add New, Project, import this repo. Framework "Other", no build command. Open `/admin.html` on the deployed address and sign in.

## Day to day
- New version of an app: admin screen, Edit, change the version and the links, Save. The public page updates at once.
- New app: admin screen, Add app.
- Hide an app without deleting it: untick "Show on the public page".

## Safety notes
- Visitors can only read published apps. Everything else needs the admin's login and is enforced by the database rules, not by the page.
- Links are only accepted if they start with `https://` (checked in the page and in the database).
- Keep the admin password private. Use a different password from other accounts.
