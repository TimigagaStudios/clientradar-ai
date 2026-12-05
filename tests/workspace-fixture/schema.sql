-- EXPERIMENTAL DISPOSABLE TEST FIXTURE ONLY. Not a production migration.
-- Requires roles anon, authenticated and service_role and a test auth.uid().
-- No API is connected to these tables. No client access is enabled by this file.
create schema workspace_lab;
revoke all on schema workspace_lab from public;
grant usage on schema workspace_lab to authenticated, service_role;

create table workspace_lab.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160)
);
create table workspace_lab.memberships (
  organization_id uuid not null references workspace_lab.organizations(id) on delete restrict,
  user_id uuid not null,
  member_role text not null check (member_role in ('admin','viewer')),
  active boolean not null default true,
  primary key (organization_id,user_id)
);
create table workspace_lab.projects (
  id uuid not null default gen_random_uuid(),
  organization_id uuid not null references workspace_lab.organizations(id) on delete restrict,
  name text not null check (length(btrim(name)) between 1 and 160),
  industry text not null check (industry in ('beauty','health','dining','property','retail','services','general')),
  primary key (id), unique (organization_id,id)
);
create table workspace_lab.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  title text not null check (length(btrim(title)) between 1 and 300),
  status text not null default 'open' check (status in ('open','done')),
  foreign key (organization_id,project_id) references workspace_lab.projects(organization_id,id) on delete restrict
);

-- Definer function sees memberships but has no dynamic SQL. Only current auth.uid()
-- is checked; no caller-supplied user id. Secure search path avoids name hijacking.
create function workspace_lab.member_can(target uuid, need_admin boolean default false) returns boolean
language sql stable security definer set search_path = pg_catalog, workspace_lab, auth
as $$ select exists(select 1 from workspace_lab.memberships m where m.organization_id=target and m.user_id=auth.uid() and m.active and (not need_admin or m.member_role='admin')) $$;
revoke all on function workspace_lab.member_can(uuid,boolean) from public;
grant execute on function workspace_lab.member_can(uuid,boolean) to authenticated, service_role;

alter table workspace_lab.organizations enable row level security;
alter table workspace_lab.memberships enable row level security;
alter table workspace_lab.projects enable row level security;
alter table workspace_lab.tasks enable row level security;
revoke all on all tables in schema workspace_lab from public, anon, authenticated;
grant select on workspace_lab.organizations, workspace_lab.memberships to authenticated;
grant select,insert,update,delete on workspace_lab.projects, workspace_lab.tasks to authenticated;
grant all on all tables in schema workspace_lab to service_role;
create policy org_read on workspace_lab.organizations for select to authenticated using (workspace_lab.member_can(id,false));
create policy membership_own on workspace_lab.memberships for select to authenticated using (user_id=auth.uid() and active);
create policy project_read on workspace_lab.projects for select to authenticated using (workspace_lab.member_can(organization_id,false));
create policy project_insert on workspace_lab.projects for insert to authenticated with check (workspace_lab.member_can(organization_id,true));
create policy project_update on workspace_lab.projects for update to authenticated using (workspace_lab.member_can(organization_id,true)) with check (workspace_lab.member_can(organization_id,true));
create policy project_delete on workspace_lab.projects for delete to authenticated using (workspace_lab.member_can(organization_id,true));
create policy task_read on workspace_lab.tasks for select to authenticated using (workspace_lab.member_can(organization_id,false));
create policy task_insert on workspace_lab.tasks for insert to authenticated with check (workspace_lab.member_can(organization_id,true));
create policy task_update on workspace_lab.tasks for update to authenticated using (workspace_lab.member_can(organization_id,true)) with check (workspace_lab.member_can(organization_id,true));
create policy task_delete on workspace_lab.tasks for delete to authenticated using (workspace_lab.member_can(organization_id,true));
