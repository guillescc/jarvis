-- Fix approval resolution: authenticated owners may resolve only their own pending items.
create or replace function public.resolve_approval(p_approval_id uuid,p_decision text)
returns void language plpgsql security invoker set search_path=''
as $$
declare v_task_id uuid;
begin
 if auth.uid() is null or p_decision not in ('approved','rejected') then raise exception 'Invalid approval decision'; end if;
 update public.approvals set status=p_decision::public.approval_status,resolved_at=now(),resolved_by=auth.uid()
 where id=p_approval_id and owner_id=auth.uid() and status='pending'
 returning task_id into v_task_id;
 if v_task_id is null then raise exception 'Approval not found or already resolved'; end if;
 if p_decision='approved' then
  update public.tasks set status='queued',approved_at=now(),updated_at=now()
   where id=v_task_id and owner_id=auth.uid() and status='awaiting_approval';
 else
  update public.tasks set status='cancelled',updated_at=now()
   where id=v_task_id and owner_id=auth.uid() and status='awaiting_approval';
 end if;
 if not found then raise exception 'Task is not awaiting approval'; end if;
end;
$$;
revoke all on function public.resolve_approval(uuid,text) from public,anon;
grant execute on function public.resolve_approval(uuid,text) to authenticated;

create policy approvals_resolve_pending on public.approvals for update to authenticated
 using((select auth.uid())=owner_id and status='pending')
 with check((select auth.uid())=owner_id and status in ('approved','rejected') and resolved_by=(select auth.uid()));
create policy tasks_transition_approval on public.tasks for update to authenticated
 using((select auth.uid())=owner_id and status='awaiting_approval')
 with check((select auth.uid())=owner_id and status in ('queued','cancelled'));
grant update(status,resolved_at,resolved_by) on public.approvals to authenticated;
grant update(status,approved_at,updated_at) on public.tasks to authenticated;
create policy device_credentials_no_user_access on public.device_credentials for all to authenticated using(false) with check(false);

create index approvals_task_id_idx on public.approvals(task_id);
create index approvals_resolved_by_idx on public.approvals(resolved_by);
create index conversations_project_id_idx on public.conversations(project_id);
create index device_credentials_owner_id_idx on public.device_credentials(owner_id);
create index messages_owner_id_idx on public.messages(owner_id);
create index task_events_device_id_idx on public.task_events(device_id);
create index task_events_owner_id_idx on public.task_events(owner_id);
create index tasks_conversation_id_idx on public.tasks(conversation_id);
create index tasks_project_id_idx on public.tasks(project_id);
