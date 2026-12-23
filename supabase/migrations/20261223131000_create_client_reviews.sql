create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to anon, authenticated, postgres, service_role;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  photo_path text check (photo_path is null or photo_path ~ '^pending/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$'),
  package text not null check (package in ('Starter', 'Business', 'Premium', 'Care Plan')),
  why_chosen text not null check (char_length(btrim(why_chosen)) between 10 and 500),
  review_text text not null check (char_length(btrim(review_text)) between 20 and 2000),
  rating numeric(2,1) not null check (
    rating between 1 and 5
    and rating * 2 = trunc(rating * 2)
  ),
  review_date date not null default current_date,
  amount numeric(10,2) check (amount is null or amount between 0.01 and 1000000),
  currency text check (currency is null or currency ~ '^[A-Z]{3}$'),
  received_discount boolean not null default false,
  verified boolean not null default false,
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  check ((amount is null) = (currency is null))
);

create index if not exists reviews_approved_date_idx
  on public.reviews (review_date desc)
  where moderation_status = 'approved';

create unique index if not exists reviews_photo_path_unique_idx
  on public.reviews (photo_path)
  where photo_path is not null;

create table if not exists private.review_contacts (
  review_id uuid primary key references public.reviews(id) on delete cascade,
  email text not null check (char_length(email) between 5 and 254),
  claimed_discount boolean not null default false,
  consent_at timestamptz not null,
  website_consent_at timestamptz,
  submitted_amount numeric(10,2),
  submitted_currency text,
  created_at timestamptz not null default now(),
  check (not claimed_discount or website_consent_at is not null)
);

create index if not exists review_contacts_email_created_idx
  on private.review_contacts (email, created_at desc);

alter table public.reviews enable row level security;
alter table private.review_contacts enable row level security;
revoke all on table public.reviews from public, anon, authenticated;
revoke all on table private.review_contacts from public, anon, authenticated;
grant select (
  id,
  display_name,
  photo_path,
  package,
  why_chosen,
  review_text,
  rating,
  review_date,
  amount,
  currency,
  received_discount,
  verified
) on public.reviews to anon, authenticated;

drop policy if exists "Anyone can read approved reviews" on public.reviews;
create policy "Anyone can read approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (moderation_status = 'approved');

create or replace function private.can_read_approved_review_photo(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.reviews as r
    where r.photo_path = p_object_name
      and r.moderation_status = 'approved'
  );
$$;

revoke all on function private.can_read_approved_review_photo(text) from public;
grant execute on function private.can_read_approved_review_photo(text) to anon, authenticated;

create or replace function private.can_upload_pending_review_photo(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_object_name ~ '^pending/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$'
    and exists (
      select 1
      from public.reviews as r
      where r.photo_path = p_object_name
        and r.moderation_status = 'pending'
    );
$$;

revoke all on function private.can_upload_pending_review_photo(text) from public;
grant execute on function private.can_upload_pending_review_photo(text) to anon, authenticated;

create or replace function public.submit_review(
  p_display_name text,
  p_email text,
  p_package text,
  p_why_chosen text,
  p_review_text text,
  p_rating numeric,
  p_consent boolean,
  p_photo_path text default null,
  p_amount numeric default null,
  p_currency text default null,
  p_show_amount boolean default false,
  p_claimed_discount boolean default false,
  p_website text default null,
  p_website_consent boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_review_id uuid := gen_random_uuid();
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_currency text := upper(btrim(coalesce(p_currency, '')));
  v_recent_submissions integer;
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then
    raise exception 'Review submissions are not available to this role.' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_website, '')), '') is not null then
    raise exception 'Review submission could not be accepted.' using errcode = '22023';
  end if;
  if char_length(btrim(coalesce(p_display_name, ''))) not between 2 and 80 then
    raise exception 'Display name must be between 2 and 80 characters.' using errcode = '22023';
  end if;
  if char_length(v_email) > 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
    raise exception 'Enter a valid email address.' using errcode = '22023';
  end if;
  if p_package is null or p_package not in ('Starter', 'Business', 'Premium', 'Care Plan') then
    raise exception 'Choose a valid package or service.' using errcode = '22023';
  end if;
  if char_length(btrim(coalesce(p_why_chosen, ''))) not between 10 and 500 then
    raise exception 'Reason must be between 10 and 500 characters.' using errcode = '22023';
  end if;
  if char_length(btrim(coalesce(p_review_text, ''))) not between 20 and 2000 then
    raise exception 'Review must be between 20 and 2000 characters.' using errcode = '22023';
  end if;
  if p_rating is null
    or p_rating < 1
    or p_rating > 5
    or p_rating * 2 <> trunc(p_rating * 2) then
    raise exception 'Rating must be a value from 1 to 5 in half-star increments.' using errcode = '22023';
  end if;
  if p_consent is distinct from true then
    raise exception 'Consent is required before submitting.' using errcode = '22023';
  end if;
  if coalesce(p_claimed_discount, false) and p_website_consent is distinct from true then
    raise exception 'Website display permission is required for the founding discount.' using errcode = '22023';
  end if;
  if (p_amount is null) <> (nullif(v_currency, '') is null) then
    raise exception 'Provide both amount and currency, or neither.' using errcode = '22023';
  end if;
  if p_amount is not null and (p_amount < 0.01 or p_amount > 1000000 or v_currency !~ '^[A-Z]{3}$') then
    raise exception 'Amount or currency is invalid.' using errcode = '22023';
  end if;
  if coalesce(p_show_amount, false) and p_amount is null then
    raise exception 'Enter an amount before choosing to show it publicly.' using errcode = '22023';
  end if;
  if p_photo_path is not null then
    if p_photo_path !~ '^pending/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$' then
      raise exception 'Photo path is invalid.' using errcode = '22023';
    end if;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_email, 0));
  select count(*) into v_recent_submissions
  from private.review_contacts as c
  where c.email = v_email
    and c.created_at > now() - interval '24 hours';
  if v_recent_submissions >= 3 then
    raise exception 'Submission limit reached. Try again later.' using errcode = 'P0001';
  end if;

  insert into public.reviews (
    id,
    display_name,
    photo_path,
    package,
    why_chosen,
    review_text,
    rating,
    amount,
    currency,
    received_discount,
    verified,
    moderation_status
  ) values (
    v_review_id,
    btrim(p_display_name),
    p_photo_path,
    p_package,
    btrim(p_why_chosen),
    btrim(p_review_text),
    p_rating,
    case when coalesce(p_show_amount, false) then p_amount else null end,
    case when coalesce(p_show_amount, false) then v_currency else null end,
    false,
    false,
    'pending'
  );

  insert into private.review_contacts (
    review_id,
    email,
    claimed_discount,
    consent_at,
    website_consent_at,
    submitted_amount,
    submitted_currency
  ) values (
    v_review_id,
    v_email,
    coalesce(p_claimed_discount, false),
    now(),
    case when coalesce(p_website_consent, false) then now() else null end,
    case when coalesce(p_show_amount, false) then null else p_amount end,
    case when coalesce(p_show_amount, false) then null else nullif(v_currency, '') end
  );

  return v_review_id;
end;
$$;

revoke all on function public.submit_review(text, text, text, text, text, numeric, boolean, text, numeric, text, boolean, boolean, text, boolean) from public;
grant execute on function public.submit_review(text, text, text, text, text, numeric, boolean, text, numeric, text, boolean, boolean, text, boolean) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-photos', 'review-photos', false, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = 3145728,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Visitors can upload pending review photos" on storage.objects;
create policy "Visitors can upload pending review photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'review-photos'
    and private.can_upload_pending_review_photo(name)
  );

drop policy if exists "Visitors can read approved review photos" on storage.objects;
create policy "Visitors can read approved review photos"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'review-photos'
    and private.can_read_approved_review_photo(name)
  );
