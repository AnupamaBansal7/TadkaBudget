-- TadkaBudget (Rasoi) Initial Database Schema
-- Enables Row Level Security (RLS) on every user table so users can only access their own data.

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan_duration text not null default 'weekly' check (plan_duration in ('weekly', 'monthly')),
  budget_inr integer not null default 1500 check (budget_inr > 0),
  city_tier text not null default 'metro' check (city_tier in ('metro', 'tier2', 'town')),
  diet_type text not null default 'veg' check (diet_type in ('veg', 'eggetarian', 'non_veg', 'jain')),
  cultural_rules jsonb not null default '{}'::jsonb,
  appliances text[] not null default array['gas_stove', 'pressure_cooker']::text[],
  mode text not null default 'individual' check (mode in ('individual', 'family')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_user_id on public.profiles(user_id);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = user_id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = user_id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = user_id);

-- 2. Family Members (supports both single user & multi-person family mode)
create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  age integer not null check (age between 2 and 120),
  gender text not null check (gender in ('female', 'male', 'other')),
  height_cm numeric(5, 2) not null check (height_cm > 0),
  weight_kg numeric(5, 2) not null check (weight_kg > 0),
  activity_level text not null check (
    activity_level in ('sedentary', 'light', 'moderate', 'active', 'very_active')
  ),
  goal text not null check (goal in ('fat_loss', 'maintenance', 'muscle_gain')),
  bmi numeric(4, 1) not null check (bmi > 0),
  daily_calories integer not null check (daily_calories > 0),
  daily_protein_g integer not null check (daily_protein_g >= 0),
  daily_carbs_g integer not null default 0 check (daily_carbs_g >= 0),
  daily_fat_g integer not null default 0 check (daily_fat_g >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_family_members_profile_id on public.family_members(profile_id);

create trigger trg_family_members_updated_at
  before update on public.family_members
  for each row execute function public.set_updated_at();

alter table public.family_members enable row level security;

create policy "family_members_select_own"
  on public.family_members for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = family_members.profile_id and p.user_id = auth.uid()
    )
  );

create policy "family_members_insert_own"
  on public.family_members for insert
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = family_members.profile_id and p.user_id = auth.uid()
    )
  );

create policy "family_members_update_own"
  on public.family_members for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = family_members.profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = family_members.profile_id and p.user_id = auth.uid()
    )
  );

create policy "family_members_delete_own"
  on public.family_members for delete
  using (
    exists (
      select 1 from public.profiles p
      where p.id = family_members.profile_id and p.user_id = auth.uid()
    )
  );

-- 3. Pantry Items
create table if not exists public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  staple_id text,
  item_name text not null,
  category text not null,
  in_stock boolean not null default true,
  use_soon boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (profile_id, item_name)
);

create index if not exists idx_pantry_items_profile_id on public.pantry_items(profile_id);

create trigger trg_pantry_items_updated_at
  before update on public.pantry_items
  for each row execute function public.set_updated_at();

alter table public.pantry_items enable row level security;

create policy "pantry_items_select_own"
  on public.pantry_items for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = pantry_items.profile_id and p.user_id = auth.uid()
    )
  );

create policy "pantry_items_insert_own"
  on public.pantry_items for insert
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = pantry_items.profile_id and p.user_id = auth.uid()
    )
  );

create policy "pantry_items_update_own"
  on public.pantry_items for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = pantry_items.profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = pantry_items.profile_id and p.user_id = auth.uid()
    )
  );

create policy "pantry_items_delete_own"
  on public.pantry_items for delete
  using (
    exists (
      select 1 from public.profiles p
      where p.id = pantry_items.profile_id and p.user_id = auth.uid()
    )
  );

-- 4. Meal Plans
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  week_start_date date not null,
  plan_json jsonb not null,
  total_estimated_inr integer not null check (total_estimated_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_meal_plans_profile_week
  on public.meal_plans(profile_id, week_start_date desc);

create trigger trg_meal_plans_updated_at
  before update on public.meal_plans
  for each row execute function public.set_updated_at();

alter table public.meal_plans enable row level security;

create policy "meal_plans_select_own"
  on public.meal_plans for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = meal_plans.profile_id and p.user_id = auth.uid()
    )
  );

create policy "meal_plans_insert_own"
  on public.meal_plans for insert
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = meal_plans.profile_id and p.user_id = auth.uid()
    )
  );

create policy "meal_plans_update_own"
  on public.meal_plans for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = meal_plans.profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = meal_plans.profile_id and p.user_id = auth.uid()
    )
  );

create policy "meal_plans_delete_own"
  on public.meal_plans for delete
  using (
    exists (
      select 1 from public.profiles p
      where p.id = meal_plans.profile_id and p.user_id = auth.uid()
    )
  );

-- 5. Grocery Lists
create table if not exists public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  meal_plan_id uuid not null references public.meal_plans(id) on delete cascade,
  items_json jsonb not null,
  total_cost_inr integer not null check (total_cost_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_grocery_lists_profile_plan
  on public.grocery_lists(profile_id, meal_plan_id);

create trigger trg_grocery_lists_updated_at
  before update on public.grocery_lists
  for each row execute function public.set_updated_at();

alter table public.grocery_lists enable row level security;

create policy "grocery_lists_select_own"
  on public.grocery_lists for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = grocery_lists.profile_id and p.user_id = auth.uid()
    )
  );

create policy "grocery_lists_insert_own"
  on public.grocery_lists for insert
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = grocery_lists.profile_id and p.user_id = auth.uid()
    )
  );

create policy "grocery_lists_update_own"
  on public.grocery_lists for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = grocery_lists.profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = grocery_lists.profile_id and p.user_id = auth.uid()
    )
  );

create policy "grocery_lists_delete_own"
  on public.grocery_lists for delete
  using (
    exists (
      select 1 from public.profiles p
      where p.id = grocery_lists.profile_id and p.user_id = auth.uid()
    )
  );

-- 6. Daily Streaks
create table if not exists public.daily_streaks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  meals_completed_json jsonb not null default '{}'::jsonb,
  streak_count integer not null default 0 check (streak_count >= 0),
  freeze_used boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (profile_id, date)
);

create index if not exists idx_daily_streaks_profile_date
  on public.daily_streaks(profile_id, date desc);

create trigger trg_daily_streaks_updated_at
  before update on public.daily_streaks
  for each row execute function public.set_updated_at();

alter table public.daily_streaks enable row level security;

create policy "daily_streaks_select_own"
  on public.daily_streaks for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = daily_streaks.profile_id and p.user_id = auth.uid()
    )
  );

create policy "daily_streaks_insert_own"
  on public.daily_streaks for insert
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = daily_streaks.profile_id and p.user_id = auth.uid()
    )
  );

create policy "daily_streaks_update_own"
  on public.daily_streaks for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = daily_streaks.profile_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = daily_streaks.profile_id and p.user_id = auth.uid()
    )
  );

create policy "daily_streaks_delete_own"
  on public.daily_streaks for delete
  using (
    exists (
      select 1 from public.profiles p
      where p.id = daily_streaks.profile_id and p.user_id = auth.uid()
    )
  );
