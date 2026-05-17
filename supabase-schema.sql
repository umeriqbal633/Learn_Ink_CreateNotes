-- ============================================================
-- LearnInk — Supabase Database Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  full_name     text,
  avatar_url    text,
  created_at    timestamptz default now() not null,
  updated_at    timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── projects ─────────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid references public.profiles(id) on delete cascade not null,
  title            text not null,
  source_platform  text not null check (source_platform in ('chatgpt','claude','gemini','perplexity','grok','other')),
  original_chat    text not null,
  markdown_notes   text not null default '',
  revision_sheet   jsonb,
  flashcards_json  jsonb not null default '[]',
  quiz_json        jsonb not null default '[]',
  pdf_url          text,
  created_at       timestamptz default now() not null,
  updated_at       timestamptz default now() not null
);

create index if not exists projects_user_id_idx on public.projects(user_id);
create index if not exists projects_created_at_idx on public.projects(created_at desc);

alter table public.projects enable row level security;

create policy "Users can manage own projects"
  on public.projects for all
  using (auth.uid() = user_id);

-- ─── subscriptions ────────────────────────────────────────────────────────────
create table if not exists public.subscriptions (
  id                      uuid primary key default uuid_generate_v4(),
  user_id                 uuid references public.profiles(id) on delete cascade not null unique,
  stripe_customer_id      text not null,
  stripe_subscription_id  text not null unique,
  status                  text not null check (status in ('active','canceled','past_due','trialing','incomplete')),
  plan                    text not null check (plan in ('free','pro')) default 'free',
  current_period_end      timestamptz not null,
  created_at              timestamptz default now() not null,
  updated_at              timestamptz default now() not null
);

create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);
create index if not exists subscriptions_stripe_customer_idx on public.subscriptions(stripe_customer_id);

alter table public.subscriptions enable row level security;

create policy "Users can view own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- Service role can write subscriptions (via webhook)
create policy "Service role can manage subscriptions"
  on public.subscriptions for all
  using (auth.role() = 'service_role');

-- ─── usage_logs ───────────────────────────────────────────────────────────────
create table if not exists public.usage_logs (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references public.profiles(id) on delete cascade not null,
  tokens_used     integer not null default 0,
  notes_generated integer not null default 1,
  created_at      timestamptz default now() not null
);

create index if not exists usage_logs_user_id_idx on public.usage_logs(user_id);
create index if not exists usage_logs_created_at_idx on public.usage_logs(created_at desc);

alter table public.usage_logs enable row level security;

create policy "Users can view own usage"
  on public.usage_logs for select
  using (auth.uid() = user_id);

create policy "Service role can insert usage"
  on public.usage_logs for insert
  with check (auth.role() = 'service_role');

-- ─── Helper function: get monthly usage ───────────────────────────────────────
create or replace function public.get_monthly_usage(p_user_id uuid)
returns table (notes_generated bigint, tokens_used bigint)
language sql
security definer
as $$
  select
    coalesce(sum(notes_generated), 0) as notes_generated,
    coalesce(sum(tokens_used), 0)     as tokens_used
  from public.usage_logs
  where user_id = p_user_id
    and created_at >= date_trunc('month', now());
$$;

-- ─── updated_at triggers ──────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger set_projects_updated_at
  before update on public.projects
  for each row execute procedure public.set_updated_at();

create trigger set_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute procedure public.set_updated_at();
