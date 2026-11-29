create policy device_pairing_attempts_deny_user on public.device_pairing_attempts
for all to authenticated using(false) with check(false);
revoke all on public.device_pairing_attempts from anon,authenticated;
