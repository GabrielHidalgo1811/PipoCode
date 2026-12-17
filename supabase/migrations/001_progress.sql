create table if not exists public.user_progress (user_id uuid references auth.users(id) on delete cascade, level integer check(level between 1 and 30), completed_at timestamptz not null default now(), primary key(user_id,level));
alter table public.user_progress enable row level security;
create policy "Read own progress" on public.user_progress for select to authenticated using (auth.uid()=user_id);
create policy "Insert own progress" on public.user_progress for insert to authenticated with check (auth.uid()=user_id);
