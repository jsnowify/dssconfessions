-- Opt-in browser notifications. Stores only what a push service needs to reach
-- a browser. Additive: no existing table or row changes.
begin;

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique check (char_length(endpoint) <= 1000),
  p256dh text not null,
  auth text not null,
  new_posts boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.push_watches (
  subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
  confession_id uuid not null references public.confessions(id) on delete cascade,
  primary key (subscription_id, confession_id)
);
create index if not exists push_watches_confession_idx on public.push_watches (confession_id);

alter table public.push_subscriptions enable row level security;
alter table public.push_watches enable row level security;
revoke all on public.push_subscriptions, public.push_watches from public, anon, authenticated;
grant select, insert, update, delete on public.push_subscriptions, public.push_watches to service_role;

-- One atomic change to one browser's choices. Null leaves a choice alone.
create or replace function public.save_push(
  p_endpoint text,
  p_browser_key text,
  p_auth text,
  p_new_posts boolean default null,
  p_confession_id uuid default null,
  p_watch boolean default null
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if coalesce(p_endpoint, '') = '' or coalesce(p_browser_key, '') = '' or coalesce(p_auth, '') = '' then
    raise exception 'Invalid push subscription';
  end if;
  if p_watch and not exists (
    select 1 from public.confessions where id = p_confession_id and is_hidden = false
  ) then
    return jsonb_build_object('status', 'not_found');
  end if;

  insert into public.push_subscriptions as s (endpoint, p256dh, auth, new_posts)
  values (p_endpoint, p_browser_key, p_auth, coalesce(p_new_posts, false))
  on conflict (endpoint) do update set
    p256dh = excluded.p256dh,
    auth = excluded.auth,
    new_posts = coalesce(p_new_posts, s.new_posts)
  returning id into v_id;

  if p_watch then
    insert into public.push_watches (subscription_id, confession_id)
    values (v_id, p_confession_id) on conflict do nothing;
  elsif p_watch = false then
    delete from public.push_watches
    where subscription_id = v_id and confession_id = p_confession_id;
  end if;

  -- Nothing left to notify about: forget the browser.
  delete from public.push_subscriptions s
  where s.id = v_id and not s.new_posts
    and not exists (select 1 from public.push_watches w where w.subscription_id = s.id);
  return jsonb_build_object('status', 'ok', 'active', not found);
end;
$$;

-- With an id: browsers watching that confession. Without: new-confession opt-ins.
create or replace function public.push_recipients(p_confession_id uuid default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'endpoint', t.endpoint, 'p256dh', t.p256dh, 'auth', t.auth)), '[]'::jsonb)
  from (
    select s.endpoint, s.p256dh, s.auth from public.push_subscriptions s
    where case when p_confession_id is null then s.new_posts else exists (
      select 1 from public.push_watches w
      where w.subscription_id = s.id and w.confession_id = p_confession_id) end
    order by s.created_at limit 5000
  ) t;
$$;

create or replace function public.remove_push(p_endpoints jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  if jsonb_typeof(p_endpoints) is distinct from 'array' then
    raise exception 'Invalid push endpoints';
  end if;
  delete from public.push_subscriptions
  where endpoint in (select jsonb_array_elements_text(p_endpoints));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.save_push(text, text, text, boolean, uuid, boolean) from public, anon, authenticated;
revoke all on function public.push_recipients(uuid) from public, anon, authenticated;
revoke all on function public.remove_push(jsonb) from public, anon, authenticated;
grant execute on function public.save_push(text, text, text, boolean, uuid, boolean) to service_role;
grant execute on function public.push_recipients(uuid) to service_role;
grant execute on function public.remove_push(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
