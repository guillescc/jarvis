drop policy if exists tasks_insert_own on public.tasks;
create policy tasks_insert_own on public.tasks for insert to authenticated
with check (
  (select auth.uid()) = owner_id
  and kind = 'ollama.chat'
  and status = 'queued'
  and requires_approval = false
  and approved_at is null
  and result is null
  and error is null
  and started_at is null
  and completed_at is null
  and (project_id is null or exists (
    select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())
  ))
  and (conversation_id is null or exists (
    select 1 from public.conversations c where c.id = conversation_id and c.owner_id = (select auth.uid())
  ))
  and (device_id is null or exists (
    select 1 from public.devices d where d.id = device_id and d.owner_id = (select auth.uid())
  ))
);
revoke insert on public.tasks from authenticated;
grant insert (owner_id,project_id,conversation_id,device_id,kind,payload) on public.tasks to authenticated;
drop policy if exists approvals_insert_own on public.approvals;
revoke insert on public.approvals from authenticated;
