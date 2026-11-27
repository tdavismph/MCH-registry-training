-- MCH Register Training: scores kept on the programme's server.
-- Run once in the Supabase SQL editor of the cbio-home-visit-register project (the same project the CBIO+ MCH Register uses). It can be run again without harm.
-- It adds one table and four functions and changes nothing that exists. A learner signs in with the same sign-in name and PIN as in the Register.

-- Guard: stop at once if this is the CMD Register's database (project cmd-register) and not the CBIO+ MCH Register's (project cbio-home-visit-register).
do $guard$
declare n bigint := 0;
begin
  if to_regclass('public.cmd_workers') is not null then
    execute 'select count(*) from public.cmd_workers' into n;
    if n > 0 then
      raise exception 'WRONG PROJECT: this database holds the CMD Register (cmd_workers has % rows). This script is for the CBIO+ MCH Register. Nothing was changed. Open the Supabase project "cbio-home-visit-register" and run it there.', n;
    end if;
  end if;
  if to_regclass('public.cbio_workers') is null then
    raise exception 'The CBIO+ MCH Register has not been set up in this database yet. Run the Register''s server/setup.sql here first, then run this script.';
  end if;
end $guard$;

create table if not exists public.cbio_training (
  worker_id text not null,
  lesson    text not null,
  pts       int  not null default 0,     -- best score so far
  max       int  not null default 0,
  tries     int  not null default 1,
  done_at   timestamptz not null default now(),
  primary key (worker_id, lesson)
);
alter table public.cbio_training enable row level security;
revoke all on public.cbio_training from anon, authenticated;

-- Record a finished lesson. The best score is kept.
create or replace function public.cbio_train_save(p_token text, p_lesson text, p_pts int, p_max int)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me public.cbio_workers;
begin
  me := public.cbio_me(p_token);
  if coalesce(p_lesson, '') = '' or length(p_lesson) > 40 or p_max is null or p_max < 1 or p_max > 1000 or p_pts is null or p_pts < 0 or p_pts > p_max
    then return jsonb_build_object('ok', false, 'error', 'bad_input'); end if;
  insert into public.cbio_training(worker_id, lesson, pts, max) values (me.id, p_lesson, p_pts, p_max)
  on conflict (worker_id, lesson) do update
    set pts = greatest(public.cbio_training.pts, excluded.pts), max = excluded.max, tries = public.cbio_training.tries + 1,
        done_at = case when excluded.pts > public.cbio_training.pts then now() else public.cbio_training.done_at end;
  return jsonb_build_object('ok', true);
end $$;

-- The caller's own lessons.
create or replace function public.cbio_train_mine(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me public.cbio_workers;
begin
  me := public.cbio_me(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('lesson', t.lesson, 'pts', t.pts, 'max', t.max, 'at', t.done_at) order by t.lesson)
    from public.cbio_training t where t.worker_id = me.id), '[]'::jsonb);
end $$;

-- Leader board: every active worker with at least one finished lesson. Any signed-in worker may see names, roles and totals.
create or replace function public.cbio_train_board(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me public.cbio_workers;
begin
  me := public.cbio_me(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('name', q.name, 'role', q.role, 'pts', q.pts, 'lessons', q.n, 'me', q.id = me.id) order by q.pts desc, q.name)
    from (select w.id, w.name, w.role, sum(t.pts)::int pts, count(*)::int n from public.cbio_training t join public.cbio_workers w on w.id = t.worker_id and w.active and (me.prog is null or w.prog is not distinct from me.prog)
          group by w.id, w.name, w.role order by sum(t.pts) desc limit 100) q), '[]'::jsonb);
end $$;

-- Who has completed what. The Administrator and the Supervisor see everyone in their programme; a CHW sees her Care Group Volunteers; anyone else only herself.
create or replace function public.cbio_train_report(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me public.cbio_workers;
begin
  me := public.cbio_me(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'name', w.name, 'role', w.role, 'cg', w.cg,
      'lessons', coalesce((select jsonb_agg(jsonb_build_object('lesson', t.lesson, 'pts', t.pts, 'max', t.max, 'at', t.done_at) order by t.lesson)
                             from public.cbio_training t where t.worker_id = w.id), '[]'::jsonb)) order by w.cg nulls first, w.role, w.name)
    from public.cbio_workers w
    where w.active and (w.id = me.id
       or (me.role in ('admin', 'sup') and (me.prog is null or w.prog is not distinct from me.prog))
       or (me.role = 'chw' and w.chw_id = me.id))), '[]'::jsonb);
end $$;

revoke execute on function public.cbio_train_save(text, text, int, int), public.cbio_train_mine(text), public.cbio_train_board(text), public.cbio_train_report(text) from public;
grant execute on function public.cbio_train_save(text, text, int, int), public.cbio_train_mine(text), public.cbio_train_board(text), public.cbio_train_report(text) to anon, authenticated;

notify pgrst, 'reload schema';
