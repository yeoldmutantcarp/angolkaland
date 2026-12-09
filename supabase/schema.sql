-- Run once in the SQL Editor of a dedicated AngolKaland Supabase project.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Kalandor',
  total_xp integer not null default 0 check (total_xp >= 0),
  progress jsonb not null default '{"stages":{},"completed":{},"courseProgress":{}}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
grant insert (id,display_name,progress) on public.profiles to authenticated;
grant update (display_name,progress,updated_at) on public.profiles to authenticated;
drop policy if exists "Learners read their own profile" on public.profiles;
create policy "Learners read their own profile" on public.profiles for select to authenticated using ((select auth.uid())=id);
drop policy if exists "Learners create their own profile" on public.profiles;
create policy "Learners create their own profile" on public.profiles for insert to authenticated with check ((select auth.uid())=id);
drop policy if exists "Learners update their own progress" on public.profiles;
create policy "Learners update their own progress" on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);

create table if not exists public.game_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null check (game_id ~ '^course-[0-9]{3}-lesson-[1-3]-(quiz|talk)$'),
  completed_on date not null default current_date,
  points integer not null check (points between 0 and 40),
  primary key(user_id,game_id,completed_on)
);
alter table public.game_completions enable row level security;
grant select on public.game_completions to authenticated;
drop policy if exists "Learners read their own completions" on public.game_completions;
create policy "Learners read their own completions" on public.game_completions for select to authenticated using ((select auth.uid())=user_id);

create or replace function public.record_game_completion(p_game_id text,p_points integer)
returns integer language plpgsql security definer set search_path=''
as $$
declare
  v_user uuid := auth.uid();
  v_total integer;
begin
  if v_user is null then raise exception 'Sign in is required'; end if;
  if p_game_id !~ '^course-[0-9]{3}-lesson-[1-3]-(quiz|talk)$' or p_points < 0 or p_points > 40 then
    raise exception 'Invalid course result';
  end if;
  insert into public.profiles(id) values(v_user) on conflict(id) do nothing;
  insert into public.game_completions(user_id,game_id,completed_on,points)
    values(v_user,p_game_id,current_date,p_points)
    on conflict(user_id,game_id,completed_on) do nothing;
  if found then
    update public.profiles set total_xp=total_xp+p_points,updated_at=now()
      where id=v_user returning total_xp into v_total;
  else
    select total_xp into v_total from public.profiles where id=v_user;
  end if;
  return v_total;
end;
$$;
revoke all on function public.record_game_completion(text,integer) from public;
grant execute on function public.record_game_completion(text,integer) to authenticated;
