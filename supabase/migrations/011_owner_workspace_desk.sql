-- OWNER-ONLY WORKSPACE DESK. Review and test on a separate disposable project first.
-- NOT a client portal or tenant-isolation migration. This creates new objects only.
-- Does not change older tables, grants, policies, demos, messages or payments.
-- Fail closed if objects already exist; transaction rolls back. Do not rerun migration 010.
begin;

create table public.cr_owner_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160),
  industry text not null check (industry in ('beauty','health','dining','property','retail','services','general')),
  created_at timestamptz not null default now()
);
create table public.cr_owner_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.cr_owner_workspaces(id) on delete restrict,
  title text not null check (length(btrim(title)) between 1 and 160),
  detail text not null check (length(btrim(detail)) between 1 and 2000),
  kind text not null check (kind in ('text','visual','contact','layout','other')),
  status text not null default 'draft' check (status in ('draft','pending','approved','declined')),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id,id)
);
create table public.cr_owner_workspace_events (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.cr_owner_workspaces(id) on delete restrict,
  request_id uuid,
  kind text not null check (kind in ('workspace_created','request_created','draft_edited','submitted','approved','declined')),
  created_at timestamptz not null default now(),
  foreign key (workspace_id,request_id) references public.cr_owner_requests(workspace_id,id) on delete restrict
);
create index cr_owner_requests_workspace_idx on public.cr_owner_requests(workspace_id,created_at desc,id);
create index cr_owner_events_workspace_idx on public.cr_owner_workspace_events(workspace_id,created_at desc,id desc);

alter table public.cr_owner_workspaces enable row level security;
alter table public.cr_owner_requests enable row level security;
alter table public.cr_owner_workspace_events enable row level security;
-- No anon/authenticated policies. Browser and future client accounts have no direct access.
revoke all on public.cr_owner_workspaces, public.cr_owner_requests, public.cr_owner_workspace_events from public, anon, authenticated;
revoke all on sequence public.cr_owner_workspace_events_id_seq from public, anon, authenticated;
grant select on public.cr_owner_workspaces, public.cr_owner_requests, public.cr_owner_workspace_events to service_role;

create function public.cr_owner_ws_create(p_name text, p_industry text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public as $$
declare w public.cr_owner_workspaces%rowtype;
begin
  if p_id is null or p_name is null or length(btrim(p_name)) not between 1 and 160 or p_industry not in ('beauty','health','dining','property','retail','services','general') or p_industry is null then raise exception using errcode='22023', message='invalid workspace'; end if;
  insert into public.cr_owner_workspaces(id,name,industry) values (p_id,btrim(p_name),p_industry) on conflict (id) do nothing returning * into w;
  if not found then
    select * into w from public.cr_owner_workspaces where id=p_id and name=btrim(p_name) and industry=p_industry;
    if not found then raise exception using errcode='P0001',message='workspace key already used'; end if;
    return to_jsonb(w);
  end if;
  insert into public.cr_owner_workspace_events(workspace_id,kind) values(w.id,'workspace_created');
  return to_jsonb(w);
end $$;

create function public.cr_owner_request_create(p_workspace uuid,p_title text,p_detail text,p_kind text,p_id uuid) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public as $$
declare r public.cr_owner_requests%rowtype;
begin
  if p_id is null or p_workspace is null or p_title is null or length(btrim(p_title)) not between 1 and 160 or p_detail is null or length(btrim(p_detail)) not between 1 and 2000 or p_kind is null or p_kind not in ('text','visual','contact','layout','other') then raise exception using errcode='22023', message='invalid request'; end if;
  if not exists(select 1 from public.cr_owner_workspaces where id=p_workspace) then raise exception using errcode='P0001',message='workspace unavailable'; end if;
  insert into public.cr_owner_requests(id,workspace_id,title,detail,kind) values(p_id,p_workspace,btrim(p_title),btrim(p_detail),p_kind) on conflict (id) do nothing returning * into r;
  if not found then
    select * into r from public.cr_owner_requests where id=p_id and workspace_id=p_workspace and title=btrim(p_title) and detail=btrim(p_detail) and kind=p_kind and status='draft' and revision=1;
    if not found then raise exception using errcode='P0001',message='request key already used'; end if;
    return to_jsonb(r);
  end if;
  insert into public.cr_owner_workspace_events(workspace_id,request_id,kind) values(p_workspace,r.id,'request_created');
  return to_jsonb(r);
end $$;

create function public.cr_owner_request_edit(p_workspace uuid,p_request uuid,p_revision integer,p_title text,p_detail text,p_kind text) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public as $$
declare r public.cr_owner_requests%rowtype;
begin
  if p_workspace is null or p_request is null or p_revision is null or p_revision < 1 or p_title is null or length(btrim(p_title)) not between 1 and 160 or p_detail is null or length(btrim(p_detail)) not between 1 and 2000 or p_kind is null or p_kind not in ('text','visual','contact','layout','other') then raise exception using errcode='22023', message='invalid draft'; end if;
  update public.cr_owner_requests set title=btrim(p_title),detail=btrim(p_detail),kind=p_kind,revision=revision+1,updated_at=now()
    where id=p_request and workspace_id=p_workspace and status='draft' and revision=p_revision returning * into r;
  if not found then raise exception using errcode='P0001',message='request changed or unavailable'; end if;
  insert into public.cr_owner_workspace_events(workspace_id,request_id,kind) values(p_workspace,r.id,'draft_edited');
  return to_jsonb(r);
end $$;

create function public.cr_owner_request_decide(p_workspace uuid,p_request uuid,p_revision integer,p_action text) returns jsonb
language plpgsql security definer set search_path = pg_catalog, public as $$
declare r public.cr_owner_requests%rowtype; from_status text; next_status text; event_kind text;
begin
  if p_workspace is null or p_request is null or p_revision is null or p_revision < 1 or p_action is null then raise exception using errcode='22023',message='invalid decision'; end if;
  case p_action
    when 'submit' then from_status:='draft'; next_status:='pending'; event_kind:='submitted';
    when 'approve' then from_status:='pending'; next_status:='approved'; event_kind:='approved';
    when 'decline' then from_status:='pending'; next_status:='declined'; event_kind:='declined';
    else raise exception using errcode='22023',message='invalid decision';
  end case;
  update public.cr_owner_requests set status=next_status,revision=revision+1,updated_at=now()
    where id=p_request and workspace_id=p_workspace and status=from_status and revision=p_revision returning * into r;
  if not found then raise exception using errcode='P0001',message='request changed or unavailable'; end if;
  insert into public.cr_owner_workspace_events(workspace_id,request_id,kind) values(p_workspace,r.id,event_kind);
  return to_jsonb(r);
end $$;

revoke all on function public.cr_owner_ws_create(text,text,uuid), public.cr_owner_request_create(uuid,text,text,text,uuid), public.cr_owner_request_edit(uuid,uuid,integer,text,text,text), public.cr_owner_request_decide(uuid,uuid,integer,text) from public, anon, authenticated;
grant execute on function public.cr_owner_ws_create(text,text,uuid), public.cr_owner_request_create(uuid,text,text,text,uuid), public.cr_owner_request_edit(uuid,uuid,integer,text,text,text), public.cr_owner_request_decide(uuid,uuid,integer,text) to service_role;
notify pgrst, 'reload schema';
commit;
