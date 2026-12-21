-- Hibi Progress Schema v2 (Portable Postgres + Supabase Auth RLS)
-- Safe to run on Supabase Cloud Postgres or any Postgres instance providing auth.users / auth.uid().

-- 1. User profiles & display preferences
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  locale text not null default 'id' check (locale in ('id', 'en')),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  show_furigana boolean not null default true,
  show_romaji boolean not null default false,
  daily_goal_kind text not null default 'minutes' check (daily_goal_kind in ('minutes', 'cards')),
  daily_goal_target integer not null default 10 check (
    (daily_goal_kind = 'minutes' and daily_goal_target in (5, 10, 20))
    or (daily_goal_kind = 'cards' and daily_goal_target in (10, 20, 30))
  ),
  timezone text not null default 'UTC',
  onboarding_started_at timestamptz,
  onboarding_last_route text,
  updated_at timestamptz not null default now()
);

-- 2. Learning states per item
create table if not exists public.learning_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  status text not null check (status in ('new', 'learning', 'mastered')),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create index if not exists idx_learning_states_user_updated
  on public.learning_states (user_id, updated_at desc);

-- 3. SRS SM-2 cards
create table if not exists public.srs_cards (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  repetitions integer not null default 0 check (repetitions >= 0),
  interval_days double precision not null default 0 check (interval_days >= 0),
  ease_factor double precision not null default 2.5 check (ease_factor >= 1.3),
  due_at timestamptz not null,
  last_reviewed_at timestamptz,
  lapses integer not null default 0 check (lapses >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create index if not exists idx_srs_cards_user_due
  on public.srs_cards (user_id, due_at asc);

-- 4. Wrong answer bank
create table if not exists public.wrong_answers (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  source text not null check (source in ('dokkai', 'jlpt', 'jft', 'ssw', 'unit')),
  wrong_count integer not null default 1 check (wrong_count >= 1),
  last_wrong_at timestamptz not null,
  resolved boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
create index if not exists idx_wrong_answers_user_unresolved
  on public.wrong_answers (user_id, resolved, last_wrong_at desc);

-- 5. Exam attempts history
create table if not exists public.exam_attempts (
  attempt_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  package_id text not null,
  exam_type text not null check (exam_type in ('jlpt', 'jft', 'ssw')),
  mode text not null check (mode in ('practice', 'exam')),
  without_listening boolean not null default false,
  raw_correct integer not null check (raw_correct >= 0),
  raw_total integer not null check (raw_total >= 0),
  estimated_score double precision not null check (estimated_score >= 0),
  scale_max double precision not null check (scale_max > 0),
  passed_estimate boolean not null default false,
  completed_at timestamptz not null
);
create index if not exists idx_exam_attempts_user_completed
  on public.exam_attempts (user_id, completed_at desc);

-- 6. Bookmarks
create table if not exists public.bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create index if not exists idx_bookmarks_user_created
  on public.bookmarks (user_id, created_at desc);

-- 7. Unit progress (N5 thematic units)
create table if not exists public.unit_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id text not null,
  completed_item_ids text[] not null default '{}',
  mini_check_best_score double precision check (
    mini_check_best_score is null or (mini_check_best_score >= 0 and mini_check_best_score <= 100)
  ),
  mini_check_attempts integer not null default 0 check (mini_check_attempts >= 0),
  completed_at timestamptz,
  last_visited_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, unit_id)
);
create index if not exists idx_unit_progress_user_visited
  on public.unit_progress (user_id, last_visited_at desc);

-- 8. Daily activity log
create table if not exists public.daily_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  actions integer not null default 0 check (actions >= 0),
  minutes_estimate integer not null default 0 check (minutes_estimate >= 0),
  cards_reviewed integer not null default 0 check (cards_reviewed >= 0),
  freeze_used boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, activity_date)
);
create index if not exists idx_daily_activity_user_date
  on public.daily_activity (user_id, activity_date desc);

-- 9. Streak state
create table if not exists public.streak_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  timezone text not null default 'UTC',
  active_dates text[] not null default '{}',
  frozen_dates text[] not null default '{}',
  freeze_tokens_remaining integer not null default 2 check (
    freeze_tokens_remaining >= 0 and freeze_tokens_remaining <= 2
  ),
  last_freeze_replenished_week text not null default '',
  updated_at timestamptz not null default now()
);

-- 10. Badge unlocks
create table if not exists public.badge_unlocks (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  unlocked_at timestamptz not null,
  primary key (user_id, badge_id)
);
create index if not exists idx_badge_unlocks_user_unlocked
  on public.badge_unlocks (user_id, unlocked_at desc);

-- Enable Row Level Security (RLS) on all user-owned tables
alter table public.user_profiles enable row level security;
alter table public.learning_states enable row level security;
alter table public.srs_cards enable row level security;
alter table public.wrong_answers enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.bookmarks enable row level security;
alter table public.unit_progress enable row level security;
alter table public.daily_activity enable row level security;
alter table public.streak_state enable row level security;
alter table public.badge_unlocks enable row level security;

-- Owner-only policies: auth.uid() = user_id
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'user_profiles',
    'learning_states',
    'srs_cards',
    'wrong_answers',
    'exam_attempts',
    'bookmarks',
    'unit_progress',
    'daily_activity',
    'streak_state',
    'badge_unlocks'
  ]
  loop
    execute format('drop policy if exists %I_select_own on public.%I', tbl, tbl);
    execute format('drop policy if exists %I_insert_own on public.%I', tbl, tbl);
    execute format('drop policy if exists %I_update_own on public.%I', tbl, tbl);
    execute format('drop policy if exists %I_delete_own on public.%I', tbl, tbl);

    execute format(
      'create policy %I_select_own on public.%I for select to authenticated using ((select auth.uid()) = user_id)',
      tbl,
      tbl
    );
    execute format(
      'create policy %I_insert_own on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)',
      tbl,
      tbl
    );
    execute format(
      'create policy %I_update_own on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      tbl,
      tbl
    );
    execute format(
      'create policy %I_delete_own on public.%I for delete to authenticated using ((select auth.uid()) = user_id)',
      tbl,
      tbl
    );
  end loop;
end $$;
