-- Disposable isolated PostgreSQL cluster only. The caller must be test superuser.
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated, service_role;
grant execute on function auth.uid() to authenticated, service_role;
\ir schema.sql
insert into workspace_lab.organizations(id,name) values ('10000000-0000-0000-0000-000000000001','A'),('20000000-0000-0000-0000-000000000002','B');
insert into workspace_lab.memberships values
 ('10000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000001','admin',true),
 ('10000000-0000-0000-0000-000000000001','c0000000-0000-0000-0000-000000000003','viewer',true),
 ('20000000-0000-0000-0000-000000000002','b0000000-0000-0000-0000-000000000002','admin',true);
insert into workspace_lab.projects(id,organization_id,name,industry) values
 ('30000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A project','beauty'),
 ('40000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000002','B project','dining');
insert into workspace_lab.tasks(organization_id,project_id,title) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','A task'),
 ('20000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000002','B task');
set role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-000000000001',false);
do $$ declare n int; begin
 select count(*) into n from workspace_lab.organizations; if n<>1 then raise exception 'A sees other org'; end if;
 select count(*) into n from workspace_lab.projects; if n<>1 then raise exception 'A sees other project'; end if;
 select count(*) into n from workspace_lab.tasks; if n<>1 then raise exception 'A sees other task'; end if;
 update workspace_lab.projects set name='forged' where id='40000000-0000-0000-0000-000000000002'; get diagnostics n=row_count; if n<>0 then raise exception 'cross-tenant update succeeded';end if;
 begin insert into workspace_lab.tasks(organization_id,project_id,title) values('10000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000002','cross-org'); raise exception 'cross-org FK accepted'; exception when foreign_key_violation then null; end;
 begin insert into workspace_lab.projects(organization_id,name,industry) values('20000000-0000-0000-0000-000000000002','forged','beauty'); raise exception 'cross-tenant insert accepted'; exception when insufficient_privilege then null; end;
 begin update workspace_lab.memberships set member_role='admin';raise exception 'membership mutation accepted'; exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','c0000000-0000-0000-0000-000000000003',false);
do $$ declare n int; begin
 select count(*) into n from workspace_lab.tasks;if n<>1 then raise exception 'viewer cannot read';end if;
 update workspace_lab.tasks set title='forged'; get diagnostics n=row_count;if n<>0 then raise exception 'viewer update succeeded';end if;
 begin insert into workspace_lab.tasks(organization_id,project_id,title) values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','forged');raise exception 'viewer insert succeeded';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','b0000000-0000-0000-0000-000000000002',false);
do $$ declare n int;begin select count(*) into n from workspace_lab.projects where name='A project';if n<>0 then raise exception 'B sees A';end if;end $$;
select set_config('request.jwt.claim.sub','',false);
do $$ declare n int;begin select count(*) into n from workspace_lab.tasks;if n<>0 then raise exception 'missing identity sees tasks';end if;end $$;
reset role;
update workspace_lab.memberships set active=false where user_id='a0000000-0000-0000-0000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-000000000001',false);
do $$ declare n int;begin select count(*) into n from workspace_lab.tasks;if n<>0 then raise exception 'revoked user sees tasks';end if;end $$;
reset role;
set role anon;
do $$ begin begin perform count(*) from workspace_lab.tasks;raise exception 'anon accessed task table';exception when insufficient_privilege then null;end;end $$;
reset role;
-- This deliberately demonstrates why client-facing service-role access must be authorized separately.
set role service_role;
do $$ declare n int;begin select count(*) into n from workspace_lab.tasks;if n<>2 then raise exception 'expected service-role bypass';end if;end $$;
reset role;
select 'PASS isolated PostgreSQL tenant/RLS fixture; not production authorization' as result;
