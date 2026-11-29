-- Initial Jarvis AI schema. Applied to project jugplswuzrrmhyvwpzuk.
create extension if not exists pgcrypto with schema extensions;

create type public.device_status as enum ('offline','online','revoked');
create type public.project_status as enum ('active','archived');
create type public.task_status as enum ('queued','running','awaiting_approval','completed','failed','cancelled');
create type public.approval_status as enum ('pending','approved','rejected','expired');
create type public.entitlement_tier as enum ('beta','free','pro','business');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text, display_name text, locale text not null default 'es', avatar_url text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.entitlements (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 tier public.entitlement_tier not null default 'beta',
 features jsonb not null default '{"local_agent":true,"chat":true,"projects":true,"media_generation":true,"automation":true}'::jsonb,
 limits jsonb not null default '{"devices":2,"projects":10,"monthly_tasks":1000}'::jsonb,
 updated_at timestamptz not null default now()
);
create table public.projects (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (char_length(name) between 1 and 80),
 description text not null default '' check (char_length(description)<=500),
 status public.project_status not null default 'active', metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index projects_owner_updated_idx on public.projects(owner_id,updated_at desc);

create table public.devices (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (char_length(name) between 1 and 120), platform text not null default 'windows',
 status public.device_status not null default 'offline', capabilities jsonb not null default '{}'::jsonb,
 last_seen_at timestamptz, created_at timestamptz not null default now(), revoked_at timestamptz
);
create index devices_owner_status_idx on public.devices(owner_id,status);

create table public.pairing_codes (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 code_hash text not null unique check (length(code_hash)=64), expires_at timestamptz not null,
 used_at timestamptz, created_at timestamptz not null default now()
);
create index pairing_codes_owner_created_idx on public.pairing_codes(owner_id,created_at desc);

-- Token hashes are accessible only to trusted Edge Functions via service_role.
create table public.device_credentials (
 device_id uuid primary key references public.devices(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 token_hash text not null unique check (length(token_hash)=64),
 created_at timestamptz not null default now(), last_used_at timestamptz, revoked_at timestamptz
);

create table public.conversations (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid references public.projects(id) on delete set null,
 title text not null default 'Nueva conversación' check (char_length(title)<=120),
 metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index conversations_owner_updated_idx on public.conversations(owner_id,updated_at desc);

create table public.messages (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 conversation_id uuid not null references public.conversations(id) on delete cascade,
 role text not null check (role in ('user','assistant','system','agent')),
 content text not null check (char_length(content)<=20000),
 metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index messages_conversation_created_idx on public.messages(conversation_id,created_at);

create table public.tasks (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid references public.projects(id) on delete set null,
 conversation_id uuid references public.conversations(id) on delete set null,
 device_id uuid references public.devices(id) on delete set null,
 kind text not null check (char_length(kind) between 1 and 80), payload jsonb not null default '{}'::jsonb,
 status public.task_status not null default 'queued', requires_approval boolean not null default false,
 approved_at timestamptz, result jsonb, error text, created_at timestamptz not null default now(),
 started_at timestamptz, completed_at timestamptz, updated_at timestamptz not null default now()
);
create index tasks_owner_created_idx on public.tasks(owner_id,created_at desc);
create index tasks_device_queue_idx on public.tasks(device_id,status,created_at) where status='queued';

create table public.approvals (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 task_id uuid not null references public.tasks(id) on delete cascade, action_type text not null,
 summary text not null check (char_length(summary)<=1000), status public.approval_status not null default 'pending',
 requested_at timestamptz not null default now(), resolved_at timestamptz, resolved_by uuid references auth.users(id)
);
create index approvals_owner_status_idx on public.approvals(owner_id,status,requested_at);

create table public.task_events (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 task_id uuid not null references public.tasks(id) on delete cascade, device_id uuid references public.devices(id) on delete set null,
 event_type text not null, payload jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index task_events_task_created_idx on public.task_events(task_id,created_at);

create table public.activity_logs (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 event_type text not null, resource_type text, resource_id uuid, metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index activity_logs_owner_created_idx on public.activity_logs(owner_id,created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,email,display_name)
 values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',split_part(coalesce(new.email,''),'@',1)))
 on conflict(id) do nothing;
 insert into public.entitlements(owner_id) values(new.id) on conflict(owner_id) do nothing;
 return new;
end;
$$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.resolve_approval(p_approval_id uuid,p_decision text)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if p_decision not in ('approved','rejected') then raise exception 'Invalid approval decision'; end if;
 update public.approvals set status=p_decision::public.approval_status,resolved_at=now(),resolved_by=auth.uid()
 where id=p_approval_id and owner_id=auth.uid() and status='pending';
 if not found then raise exception 'Approval not found or already resolved'; end if;
 if p_decision='approved' then
  update public.tasks t set status='queued',approved_at=now(),updated_at=now()
  from public.approvals a where a.id=p_approval_id and t.id=a.task_id and t.owner_id=auth.uid();
 else
  update public.tasks t set status='cancelled',updated_at=now()
  from public.approvals a where a.id=p_approval_id and t.id=a.task_id and t.owner_id=auth.uid();
 end if;
end;
$$;
revoke all on function public.resolve_approval(uuid,text) from public,anon;
grant execute on function public.resolve_approval(uuid,text) to authenticated;

alter table public.profiles enable row level security;
alter table public.entitlements enable row level security;
alter table public.projects enable row level security;
alter table public.devices enable row level security;
alter table public.pairing_codes enable row level security;
alter table public.device_credentials enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.tasks enable row level security;
alter table public.approvals enable row level security;
alter table public.task_events enable row level security;
alter table public.activity_logs enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated using((select auth.uid())=id);
create policy profiles_update_own on public.profiles for update to authenticated using((select auth.uid())=id) with check((select auth.uid())=id);
create policy entitlements_select_own on public.entitlements for select to authenticated using((select auth.uid())=owner_id);
create policy projects_select_own on public.projects for select to authenticated using((select auth.uid())=owner_id);
create policy projects_insert_own on public.projects for insert to authenticated with check((select auth.uid())=owner_id);
create policy projects_update_own on public.projects for update to authenticated using((select auth.uid())=owner_id) with check((select auth.uid())=owner_id);
create policy projects_delete_own on public.projects for delete to authenticated using((select auth.uid())=owner_id);
create policy devices_select_own on public.devices for select to authenticated using((select auth.uid())=owner_id);
create policy devices_update_own on public.devices for update to authenticated using((select auth.uid())=owner_id) with check((select auth.uid())=owner_id);
create policy pairing_codes_insert_own on public.pairing_codes for insert to authenticated with check((select auth.uid())=owner_id and expires_at>now() and expires_at<=now()+interval '15 minutes');
create policy conversations_select_own on public.conversations for select to authenticated using((select auth.uid())=owner_id);
create policy conversations_insert_own on public.conversations for insert to authenticated with check((select auth.uid())=owner_id and (project_id is null or exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid()))));
create policy conversations_update_own on public.conversations for update to authenticated using((select auth.uid())=owner_id) with check((select auth.uid())=owner_id);
create policy messages_select_own on public.messages for select to authenticated using((select auth.uid())=owner_id);
create policy messages_insert_own on public.messages for insert to authenticated with check((select auth.uid())=owner_id and exists(select 1 from public.conversations c where c.id=conversation_id and c.owner_id=(select auth.uid())));
create policy tasks_select_own on public.tasks for select to authenticated using((select auth.uid())=owner_id);
create policy tasks_insert_own on public.tasks for insert to authenticated with check((select auth.uid())=owner_id and (project_id is null or exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid()))) and (conversation_id is null or exists(select 1 from public.conversations c where c.id=conversation_id and c.owner_id=(select auth.uid()))) and (device_id is null or exists(select 1 from public.devices d where d.id=device_id and d.owner_id=(select auth.uid()))));
create policy approvals_select_own on public.approvals for select to authenticated using((select auth.uid())=owner_id);
create policy approvals_insert_own on public.approvals for insert to authenticated with check((select auth.uid())=owner_id and exists(select 1 from public.tasks t where t.id=task_id and t.owner_id=(select auth.uid())));
create policy task_events_select_own on public.task_events for select to authenticated using((select auth.uid())=owner_id);
create policy activity_logs_select_own on public.activity_logs for select to authenticated using((select auth.uid())=owner_id);

grant select,insert,update,delete on public.projects to authenticated;
grant select,insert,update on public.conversations to authenticated;
grant select,insert on public.messages to authenticated;
grant select,insert on public.tasks to authenticated;
grant select,insert on public.approvals to authenticated;
grant select on public.profiles,public.entitlements,public.devices,public.task_events,public.activity_logs to authenticated;
grant update on public.profiles to authenticated;
grant insert on public.pairing_codes to authenticated;
revoke all on public.device_credentials from anon,authenticated;
revoke all on public.profiles,public.entitlements,public.projects,public.devices,public.pairing_codes,public.device_credentials,public.conversations,public.messages,public.tasks,public.approvals,public.task_events,public.activity_logs from anon;
