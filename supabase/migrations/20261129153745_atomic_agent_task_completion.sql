create or replace function public.complete_agent_task(
 p_task_id uuid,p_device_id uuid,p_owner_id uuid,p_ok boolean,p_result jsonb,p_error text
)
returns void language plpgsql security definer set search_path=''
as $$
declare v_conversation_id uuid; v_error text;
begin
 if p_ok is null then raise exception 'Completion status is required'; end if;
 if not exists (
  select 1 from public.devices d
  where d.id=p_device_id and d.owner_id=p_owner_id and d.status <> 'revoked' and d.revoked_at is null
 ) then raise exception 'Device is not active for this owner'; end if;
 v_error := case when p_ok then null else left(coalesce(p_error,'Agent task failed'),2000) end;
 update public.tasks
 set status=case when p_ok then 'completed'::public.task_status else 'failed'::public.task_status end,
     result=case when p_ok then p_result else null end,
     error=v_error, completed_at=now(), updated_at=now()
 where id=p_task_id and device_id=p_device_id and owner_id=p_owner_id and status='running'
 returning conversation_id into v_conversation_id;
 if not found then raise exception 'Task not found, not running, or not assigned to this device'; end if;
 if p_ok and v_conversation_id is not null and jsonb_typeof(p_result)='object'
    and jsonb_typeof(p_result->'content')='string' and length(p_result->>'content')>0 then
  insert into public.messages(owner_id,conversation_id,role,content,metadata)
  values(p_owner_id,v_conversation_id,'assistant',left(p_result->>'content',20000),
    jsonb_build_object('model',p_result->>'model','runtime',coalesce(p_result->>'runtime','local-agent')));
 end if;
 insert into public.task_events(owner_id,task_id,device_id,event_type,payload)
 values(p_owner_id,p_task_id,p_device_id,case when p_ok then 'completed' else 'failed' end,
   jsonb_build_object('error',v_error,'model',p_result->>'model'));
end;
$$;
revoke all on function public.complete_agent_task(uuid,uuid,uuid,boolean,jsonb,text) from public,anon,authenticated,service_role;
grant execute on function public.complete_agent_task(uuid,uuid,uuid,boolean,jsonb,text) to service_role;
