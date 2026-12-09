-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It creates the blog and contact-message tables and a public bucket for blog cover images.
--
-- Row Level Security is switched on with NO policies, so the public anon key can't
-- read or write anything. The website talks to these tables only from the server,
-- using the service role key (SUPABASE_SERVICE_ROLE_KEY), which bypasses RLS.

create extension if not exists pgcrypto;

create table if not exists public.posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  excerpt      text not null default '',
  body         text not null default '',
  cover_url    text,
  published    boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists posts_published_idx on public.posts (published, published_at desc);

create table if not exists public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  email        text not null,
  organization text,
  reason       text,
  message      text not null,
  read         boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

-- Dashboard password after a reset (scrypt hash) and the pending reset link (hash only).
-- One row, id = 1. While password_hash is empty, ADMIN_PASSWORD is the password.
create table if not exists public.admin_settings (
  id               int primary key default 1 check (id = 1),
  password_hash    text,
  reset_token_hash text,
  reset_expires_at timestamptz,
  updated_at       timestamptz not null default now()
);

alter table public.posts enable row level security;
alter table public.contact_messages enable row level security;
alter table public.admin_settings enable row level security;

-- Newer Supabase projects don't grant API roles access to new tables automatically.
-- Only the server's service role gets access; anon/authenticated get nothing.
grant select, insert, update, delete on public.posts, public.contact_messages, public.admin_settings to service_role;

-- Public bucket for blog cover images (anyone can view; only the server can upload).
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;
