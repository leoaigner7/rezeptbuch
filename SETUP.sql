-- Einmal im Supabase SQL Editor ausführen
create table if not exists recipes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  data jsonb not null
);
create table if not exists settings (key text primary key, value text);
grant usage on schema public to anon;
grant select, insert, update, delete on recipes, settings to anon;
alter table recipes enable row level security;
alter table settings enable row level security;
create policy "rezepte_alle" on recipes for all to anon using (true) with check (true);
create policy "settings_alle" on settings for all to anon using (true) with check (true);
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true) on conflict (id) do nothing;
create policy "fotos_hochladen" on storage.objects for insert to anon with check (bucket_id = 'fotos');
create policy "fotos_ueberschreiben" on storage.objects for update to anon using (bucket_id = 'fotos');
create policy "fotos_lesen" on storage.objects for select to anon using (bucket_id = 'fotos');
