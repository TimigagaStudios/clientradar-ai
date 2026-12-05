-- Disposable local owner desk database ONLY. Intentionally forces an event write failure.
begin;
create function public.desk_test_fail_event() returns trigger language plpgsql as $$ begin if new.kind='request_created' then raise exception 'simulated event failure';end if;return new;end $$;
create trigger desk_test_fail_event before insert on public.cr_owner_workspace_events for each row execute function public.desk_test_fail_event();
do $$ declare w uuid; prior int; after_count int; begin
 select id into w from public.cr_owner_workspaces limit 1;if w is null then raise exception 'test workspace missing';end if;
 select count(*) into prior from public.cr_owner_requests where workspace_id=w;
 begin
  perform public.cr_owner_request_create(w,'Atomicity test','This is a synthetic request for an isolated test.','other',gen_random_uuid());
  raise exception 'expected event failure did not occur';
 exception when raise_exception then if sqlerrm <> 'simulated event failure' then raise;end if;
 end;
 select count(*) into after_count from public.cr_owner_requests where workspace_id=w;
 if after_count<>prior then raise exception 'request persisted without its event';end if;
end $$;
rollback;
select 'PASS failed event write rolls back request mutation' as result;
