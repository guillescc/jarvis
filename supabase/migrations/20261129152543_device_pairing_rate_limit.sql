create table public.device_pairing_attempts (
 id bigint generated always as identity primary key,
 ip_hash text not null,
 created_at timestamptz not null default now()
);
create index device_pairing_attempts_ip_created_idx on public.device_pairing_attempts(ip_hash,created_at desc);
alter table public.device_pairing_attempts enable row level security;
revoke all on public.device_pairing_attempts from anon,authenticated;
