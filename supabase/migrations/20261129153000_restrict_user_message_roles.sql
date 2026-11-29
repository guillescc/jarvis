drop policy if exists messages_insert_own on public.messages;
create policy messages_insert_own on public.messages for insert to authenticated
with check (
 (select auth.uid())=owner_id
 and role='user'
 and exists(select 1 from public.conversations c where c.id=conversation_id and c.owner_id=(select auth.uid()))
);
