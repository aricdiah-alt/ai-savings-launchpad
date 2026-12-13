-- AI Subscription Masterclass: external Supabase setup
-- Run this entire file once in Supabase Dashboard > SQL Editor.
-- It creates no Edge Functions and requires no service-role key in the website.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('admin');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique(user_id, role)
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.landing_page_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  content_json jsonb not null default '{}'::jsonb,
  draft_json jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  integration_name text not null unique,
  configuration_json jsonb not null default '{}'::jsonb,
  is_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.visitors (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null unique,
  first_visit_at timestamptz not null default now(),
  last_visit_at timestamptz not null default now(),
  device_type text not null check (device_type in ('mobile', 'tablet', 'desktop')),
  browser text not null default 'Other',
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  fbclid text
);

create table if not exists public.tracking_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null references public.visitors(visitor_id) on delete cascade,
  event_name text not null check (event_name in ('page_view', 'view_content', 'lead')),
  event_location text check (event_location is null or event_location in ('hero', 'middle', 'footer')),
  event_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  campaign_name text not null,
  status text not null default 'active' check (status in ('draft', 'active', 'paused', 'ended')),
  start_date timestamptz,
  end_date timestamptz,
  price_display text not null default '₦6,000',
  cta_url text not null check (cta_url ~ '^https://'),
  countdown_minutes integer not null default 120 check (countdown_minutes between 1 and 10080),
  landing_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date > start_date)
);

create index if not exists tracking_events_created_at_idx on public.tracking_events(created_at desc);
create index if not exists tracking_events_name_created_idx on public.tracking_events(event_name, created_at desc);
create index if not exists tracking_events_visitor_idx on public.tracking_events(visitor_id, created_at desc);
create index if not exists visitors_last_visit_idx on public.visitors(last_visit_at desc);
create index if not exists visitors_campaign_idx on public.visitors(utm_campaign);
create index if not exists visitors_source_idx on public.visitors(utm_source);

-- Grants: the public role receives only the published content columns, never drafts.
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
grant select, insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
grant select (section_key, content_json, is_published, updated_at) on public.landing_page_content to anon;
grant select, insert, update, delete on public.landing_page_content to authenticated;
grant all on public.landing_page_content to service_role;
grant select, insert, update, delete on public.integrations to authenticated;
grant all on public.integrations to service_role;
grant select, insert, update, delete on public.visitors to authenticated;
grant all on public.visitors to service_role;
grant select, insert, update, delete on public.tracking_events to authenticated;
grant all on public.tracking_events to service_role;
grant select, insert, update, delete on public.campaigns to authenticated;
grant all on public.campaigns to service_role;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.site_settings enable row level security;
alter table public.landing_page_content enable row level security;
alter table public.integrations enable row level security;
alter table public.visitors enable row level security;
alter table public.tracking_events enable row level security;
alter table public.campaigns enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Policies are dropped by name for safe re-runs, then recreated.
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated
using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Users read own roles" on public.user_roles;
create policy "Users read own roles" on public.user_roles for select to authenticated
using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

drop policy if exists "Public reads published landing content" on public.landing_page_content;
create policy "Public reads published landing content" on public.landing_page_content
for select to anon using (is_published = true);
drop policy if exists "Admins manage landing content" on public.landing_page_content;
create policy "Admins manage landing content" on public.landing_page_content
for all to authenticated using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings for all to authenticated
using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
drop policy if exists "Admins manage integrations" on public.integrations;
create policy "Admins manage integrations" on public.integrations for all to authenticated
using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
drop policy if exists "Admins manage visitors" on public.visitors;
create policy "Admins manage visitors" on public.visitors for all to authenticated
using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
drop policy if exists "Admins manage events" on public.tracking_events;
create policy "Admins manage events" on public.tracking_events for all to authenticated
using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
drop policy if exists "Admins manage campaigns" on public.campaigns;
create policy "Admins manage campaigns" on public.campaigns for all to authenticated
using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- Only non-secret runtime values are returned to anonymous visitors.
create or replace function public.get_public_runtime_config()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  pixel record;
  campaign record;
  seo_title text;
  seo_description text;
begin
  select configuration_json, is_enabled into pixel from public.integrations where integration_name = 'meta_pixel';
  select * into campaign from public.campaigns where status = 'active' order by created_at desc limit 1;
  select setting_value ->> 'value' into seo_title from public.site_settings where setting_key = 'seo_title';
  select setting_value ->> 'value' into seo_description from public.site_settings where setting_key = 'seo_description';

  return jsonb_build_object(
    'pixel_id', case when pixel.is_enabled and coalesce(pixel.configuration_json ->> 'pixel_id', '') ~ '^[0-9]{5,25}$'
      then pixel.configuration_json ->> 'pixel_id' else null end,
    'pixel_enabled', coalesce(pixel.is_enabled, false) and coalesce(pixel.configuration_json ->> 'pixel_id', '') ~ '^[0-9]{5,25}$',
    'consent_mode', case when pixel.configuration_json ->> 'consent_mode' = 'automatic' then 'automatic' else 'required' end,
    'price_display', coalesce(campaign.price_display, '₦6,000'),
    'cta_url', coalesce(campaign.cta_url, 'https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2'),
    'countdown_minutes', coalesce(campaign.countdown_minutes, 120),
    'campaign_name', coalesce(campaign.campaign_name, 'AI Subscription Masterclass'),
    'campaign_status', coalesce(campaign.status, 'active'),
    'landing_published', coalesce(campaign.landing_published, true),
    'seo_title', coalesce(seo_title, 'How to Buy ChatGPT Plus Cheaply & Other AI Subscriptions'),
    'seo_description', coalesce(seo_description, 'Learn how to access affordable AI subscriptions, get practical video training, receive support and explore AI subscription reselling opportunities.')
  );
end;
$$;
revoke execute on function public.get_public_runtime_config() from public;
grant execute on function public.get_public_runtime_config() to anon, authenticated, service_role;

-- Validated public ingestion. No anonymous INSERT grant exists on either analytics table.
-- Limits: 40 events per visitor per hour and 120 per visitor per day.
create or replace function public.record_tracking_event(
  p_visitor_id uuid,
  p_event_name text,
  p_event_location text default null,
  p_device_type text default 'desktop',
  p_browser text default 'Other',
  p_referrer text default null,
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_utm_content text default null,
  p_fbclid text default null,
  p_event_metadata jsonb default '{}'::jsonb
) returns boolean language plpgsql security definer set search_path = public as $$
declare
  recent_count integer;
begin
  if p_event_name not in ('page_view', 'view_content', 'lead') then raise exception 'Invalid event name'; end if;
  if p_event_location is not null and p_event_location not in ('hero', 'middle', 'footer') then raise exception 'Invalid event location'; end if;
  if p_event_name = 'lead' and p_event_location is null then raise exception 'Lead events require a location'; end if;
  if p_device_type not in ('mobile', 'tablet', 'desktop') then raise exception 'Invalid device type'; end if;
  if octet_length(coalesce(p_event_metadata::text, '')) > 4096 then raise exception 'Event metadata is too large'; end if;
  if length(coalesce(p_browser, '')) > 80 or length(coalesce(p_referrer, '')) > 500
    or length(coalesce(p_utm_source, '')) > 255 or length(coalesce(p_utm_medium, '')) > 255
    or length(coalesce(p_utm_campaign, '')) > 255 or length(coalesce(p_utm_content, '')) > 255
    or length(coalesce(p_fbclid, '')) > 255 then raise exception 'A tracking field is too long'; end if;

  select count(*) into recent_count from public.tracking_events
    where visitor_id = p_visitor_id and created_at > now() - interval '1 hour';
  if recent_count >= 40 then raise exception 'Hourly event limit reached'; end if;
  select count(*) into recent_count from public.tracking_events
    where visitor_id = p_visitor_id and created_at > now() - interval '1 day';
  if recent_count >= 120 then raise exception 'Daily event limit reached'; end if;

  insert into public.visitors as v (
    visitor_id, device_type, browser, referrer, utm_source, utm_medium, utm_campaign, utm_content, fbclid
  ) values (
    p_visitor_id, p_device_type, left(coalesce(p_browser, 'Other'), 80), p_referrer,
    p_utm_source, p_utm_medium, p_utm_campaign, p_utm_content, p_fbclid
  ) on conflict (visitor_id) do update set
    last_visit_at = now(), device_type = excluded.device_type, browser = excluded.browser,
    referrer = coalesce(v.referrer, excluded.referrer), utm_source = coalesce(v.utm_source, excluded.utm_source),
    utm_medium = coalesce(v.utm_medium, excluded.utm_medium), utm_campaign = coalesce(v.utm_campaign, excluded.utm_campaign),
    utm_content = coalesce(v.utm_content, excluded.utm_content), fbclid = coalesce(v.fbclid, excluded.fbclid);

  insert into public.tracking_events (visitor_id, event_name, event_location, event_metadata)
  values (p_visitor_id, p_event_name, p_event_location, coalesce(p_event_metadata, '{}'::jsonb));
  return true;
end;
$$;
revoke execute on function public.record_tracking_event(uuid, text, text, text, text, text, text, text, text, text, text, jsonb) from public;
grant execute on function public.record_tracking_event(uuid, text, text, text, text, text, text, text, text, text, text, jsonb) to anon, authenticated, service_role;

insert into public.integrations (integration_name, configuration_json, is_enabled)
values ('meta_pixel', '{"pixel_id":"", "consent_mode":"required"}'::jsonb, false)
on conflict (integration_name) do nothing;

insert into public.campaigns (campaign_name, status, price_display, cta_url, countdown_minutes, landing_published)
select 'AI Subscription Masterclass', 'active', '₦6,000',
  'https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2', 120, true
where not exists (select 1 from public.campaigns);

insert into public.site_settings (setting_key, setting_value) values
  ('seo_title', '{"value":"How to Buy ChatGPT Plus Cheaply & Other AI Subscriptions"}'::jsonb),
  ('seo_description', '{"value":"Learn how to access affordable AI subscriptions, get practical video training, receive support and explore AI subscription reselling opportunities."}'::jsonb)
on conflict (setting_key) do nothing;

insert into public.landing_page_content (section_key, content_json, draft_json, is_published)
values ('landing', '{
  "badge":"DIGITAL SKILLS & AI SUBSCRIPTION MASTERCLASS",
  "headline_start":"HOW TO BUY CHATGPT PLUS",
  "headline_highlight":"AS CHEAP AS ₦6,000",
  "headline_end":"AND OTHER AI SUBSCRIPTIONS CHEAPER.",
  "supporting_text":"Discover how to access affordable AI subscriptions, learn practical ways to get started, and discover how you can turn AI subscription reselling into an additional business opportunity.",
  "cta_text":"JOIN THE WHATSAPP GROUP NOW",
  "cta_url":"https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2",
  "benefits_heading":"WHAT YOU WILL GET",
  "benefits":[
    {"title":"PRACTICAL VIDEO TRAINING","description":"Step-by-step practical video lessons showing you how to access and use affordable AI subscriptions."},
    {"title":"24/7 SUPPORT GROUP","description":"Join a community where you can ask questions, get assistance and learn alongside other members."},
    {"title":"LEARN HOW TO EARN RESELLING THESE SUBSCRIPTIONS","description":"Discover how you can start offering AI subscriptions to customers and build an additional income opportunity."}
  ],
  "bonuses_heading":"EXCLUSIVE BONUSES",
  "bonuses":["WEB DESIGN MASTERCLASS WITH AI","FACEBOOK ADS MASTERCLASS","HOW TO LAND CLIENTS MASTERCLASS"],
  "final_heading":"READY TO START ACCESSING AI TOOLS FOR LESS?",
  "final_text":"Join our WhatsApp community today and learn how to access affordable AI subscriptions and explore opportunities in the AI digital economy.",
  "countdown_minutes":120,"show_countdown":true,"show_hero":true,"show_logos":true
}'::jsonb, '{}'::jsonb, true)
on conflict (section_key) do nothing;
update public.landing_page_content set draft_json = content_json where section_key = 'landing' and draft_json = '{}'::jsonb;

-- AFTER RUNNING THIS SCRIPT:
-- 1. Create your administrator in Supabase Authentication > Users (no public sign-up exists).
-- 2. Run this separately, replacing the email address:
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where email = 'you@example.com' on conflict do nothing;
-- 3. Backfill a profile for an existing auth user if needed:
-- insert into public.profiles (id, email, display_name)
-- select id, coalesce(email,''), coalesce(raw_user_meta_data->>'display_name','') from auth.users
-- on conflict (id) do nothing;

-- Template media storage policies (create the landing-media bucket through Storage API).
drop policy if exists "Admins read landing media" on storage.objects;
create policy "Admins read landing media" on storage.objects for select to authenticated
using (bucket_id = 'landing-media' and (select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins upload landing media" on storage.objects;
create policy "Admins upload landing media" on storage.objects for insert to authenticated
with check (bucket_id = 'landing-media' and (select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins update landing media" on storage.objects;
create policy "Admins update landing media" on storage.objects for update to authenticated
using (bucket_id = 'landing-media' and (select public.has_role((select auth.uid()), 'admin')))
with check (bucket_id = 'landing-media' and (select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins delete landing media" on storage.objects;
create policy "Admins delete landing media" on storage.objects for delete to authenticated
using (bucket_id = 'landing-media' and (select public.has_role((select auth.uid()), 'admin')));
