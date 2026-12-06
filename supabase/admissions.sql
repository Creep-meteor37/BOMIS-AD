-- BOMIS admissions enquiries
-- Run once in Supabase Dashboard > SQL Editor.
-- Public visitors can INSERT valid enquiries only; they cannot read or change rows.

create table if not exists public.admission_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  guardian_name text not null
    check (char_length(btrim(guardian_name)) between 2 and 90),
  grade_of_interest text not null
    check (grade_of_interest in (
      'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
      'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 11',
      'Not sure yet'
    )),
  contact_method text not null
    check (contact_method in ('none', 'phone', 'email')),
  phone text check (phone is null or char_length(phone) <= 30),
  email text check (email is null or char_length(email) <= 254),
  message text check (message is null or char_length(message) <= 1000),
  consent boolean not null check (consent is true),
  constraint admission_contact_matches_choice check (
    (contact_method = 'none' and phone is null and email is null)
    or (contact_method = 'phone' and phone is not null and email is null)
    or (contact_method = 'email' and email is not null and phone is null)
  )
);

alter table public.admission_enquiries enable row level security;

revoke all on table public.admission_enquiries from public, anon, authenticated;
grant usage on schema public to anon;
grant insert on table public.admission_enquiries to anon;

drop policy if exists "Public can submit admissions enquiries" on public.admission_enquiries;
create policy "Public can submit admissions enquiries"
  on public.admission_enquiries
  for insert
  to anon
  with check (consent is true);
