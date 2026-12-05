-- Only for a fresh local disposable fixture with 011 installed. Not a migration.
do $$ declare n int; t text; f text; privilege_name text; begin
 for t in select unnest(array['cr_owner_workspaces','cr_owner_requests','cr_owner_workspace_events']) loop
  if not (select relrowsecurity from pg_class where oid=('public.'||t)::regclass) then raise exception 'RLS disabled for %',t; end if;
  for privilege_name in select unnest(array['select','insert','update','delete','truncate','references','trigger']) loop
   if has_table_privilege('anon','public.'||t,privilege_name) or has_table_privilege('authenticated','public.'||t,privilege_name) then raise exception 'direct % granted for %',privilege_name,t; end if;
  end loop;
  if not has_table_privilege('service_role','public.'||t,'select') then raise exception 'service role missing select %',t; end if;
 end loop;
 for f in select unnest(array['cr_owner_ws_create(text,text,uuid)','cr_owner_request_create(uuid,text,text,text,uuid)','cr_owner_request_edit(uuid,uuid,integer,text,text,text)','cr_owner_request_decide(uuid,uuid,integer,text)']) loop
  if has_function_privilege('anon','public.'||f,'execute') or has_function_privilege('authenticated','public.'||f,'execute') then raise exception 'function executable by client: %',f; end if;
  if not has_function_privilege('service_role','public.'||f,'execute') then raise exception 'service role cannot execute %',f; end if;
 end loop;
 select count(*) into n from pg_policies where schemaname='public' and tablename in ('cr_owner_workspaces','cr_owner_requests','cr_owner_workspace_events'); if n<>0 then raise exception 'unexpected client policy';end if;
end $$;
set role authenticated;
do $$ begin
 begin perform count(*) from public.cr_owner_requests; raise exception 'authenticated read succeeded';exception when insufficient_privilege then null;end;
 begin perform public.cr_owner_ws_create('Attack','beauty',gen_random_uuid());raise exception 'authenticated rpc succeeded';exception when insufficient_privilege then null;end;
end $$;
reset role;
set role anon;
do $$ begin
 begin perform count(*) from public.cr_owner_workspaces;raise exception 'anon read succeeded';exception when insufficient_privilege then null;end;
 begin perform public.cr_owner_ws_create('Attack','beauty',gen_random_uuid());raise exception 'anon rpc succeeded';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'PASS direct anon/auth grants, service grants, RPC grants and RLS on isolated owner desk objects' as result;
