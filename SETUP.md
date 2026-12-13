# AI Subscription Masterclass — External Supabase Setup

The public page renders with the supplied default content until your external project is connected. Admin login, publishing, integrations, and stored analytics require the external Supabase setup below; there is no mock admin backend.

## 1. Create and connect your external Supabase project

1. Create a project in your own Supabase account.
2. In Lovable, open **Project Settings → General → External Supabase** and click **Connect**. This browser OAuth step must be completed by you; it cannot be linked from chat.
3. If you deploy elsewhere instead, copy `.env.example` values into your host's environment settings:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
```

Use only the anon/publishable key in these browser variables. **Never** add the service-role key to a `VITE_` variable, this repository, or frontend code.

## 2. Create tables, RLS, functions, and starter content

1. Open your Supabase project dashboard.
2. Go to **SQL Editor → New query**.
3. Copy and run the entire [`db/schema.sql`](db/schema.sql) file.
4. The script creates profiles, separate secure admin roles, content drafts and publishing, integrations, visitors, events, campaigns, indexes, RLS, public runtime configuration, and rate-limited event ingestion.
5. Re-running the script is safe for the included objects. Back up your database before making later schema changes.

## 3. Enable email login and create the first administrator

1. In Supabase, go to **Authentication → Sign In / Providers** and enable **Email**.
2. Go to **Authentication → Users → Add user** and create your administrator with a strong password. There is deliberately no public admin registration.
3. In SQL Editor, run the following with your exact admin email:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com'
on conflict do nothing;

insert into public.profiles (id, email, display_name)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'display_name', '')
from auth.users where email = 'you@example.com'
on conflict (id) do update set email = excluded.email;
```

4. Open `/admin`, sign in, and set your display name under **Admin Settings**.
5. Add future administrators through the protected Supabase dashboard only. Never insert roles from public browser code.

## 4. Configure Meta Pixel

1. Sign in at `/admin` and open **Integrations**.
2. Enter the numeric Pixel ID from Meta Events Manager.
3. Choose the consent behaviour appropriate for your visitors and legal obligations. **Require visitor consent** keeps the script off until accepted.
4. Enable the integration and click **Save integration**.
5. Click **Test configuration** for local validation. Then open the public page and use Meta Events Manager's Test Events tool to verify provider receipt.
6. PageView fires on page load, ViewContent when the main training content enters view, and Lead only on a WhatsApp CTA click. A Lead means outbound join intent, not confirmed membership.

The SQL runtime function exposes only the Pixel ID and non-secret runtime configuration. No Meta access token is stored in a publicly readable table. Conversions API can later use an authenticated server-side boundary with secrets stored on the server.

## 5. Verify the main workflow

1. Open `/` with a test URL such as `/?utm_source=facebook&utm_medium=paid&utm_campaign=test&fbclid=test-click-id`.
2. Confirm the headline, logos, two-hour countdown, benefits, bonuses, and all WhatsApp CTAs.
3. Refresh and verify the countdown does not restart.
4. Accept or decline the privacy prompt when consent is required.
5. Click a CTA and confirm it opens the configured WhatsApp destination in a new tab.
6. In **Admin → Overview / Visitor Analytics**, verify the visitor, PageView, ViewContent, Lead, source, campaign, and device data.
7. Edit a draft under **Landing Page Editor**. Save Changes does not alter the public page; Publish Changes does.
8. Test mobile, tablet, and desktop, then confirm Logout returns to `/admin/login` and Back does not restore protected content.

## 6. Deploy

- In Lovable, click **Publish** after connecting the external project and adding the public environment values.
- For another React/TanStack Start host, deploy the application with the same two `VITE_` public values and run `db/schema.sql` in your Supabase project.
- Publish again after changing environment values so production receives them.
- Before buying ads, verify actual Pixel receipt in Meta Events Manager and test the complete mobile flow from the deployed URL. A browser event request alone does not prove that Meta counted or attributed a conversion.

## Template images

The editor supports image links, icon choices, and uploads to **landing-media**. Uploads currently require a workspace owner/admin to allow public buckets in **Settings → Privacy & Security**. Public bucket creation was refused by the workspace policy; HTTPS image links and built-in icons work without it. Once allowed, create the public landing-media bucket with a 5 MB limit and JPG, PNG, WebP, GIF, and ICO types. Administrator-only storage policies have been applied to the connected project. No extra content table columns are needed; all new fields use existing draft/published JSON.
