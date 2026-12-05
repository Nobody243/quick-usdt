-- Quick USDT: complete database schema.
--
-- Design notes
--   * The app only ever connects with the anon key and the signed-in user's
--     JWT. Row level security is the authorization boundary; the service-role
--     key is not used anywhere.
--   * Clients can write a small set of columns directly (their own profile
--     text fields, their own ads). Everything with business rules attached
--     (opening and advancing trades, reviews, KYC decisions, roles, ratings)
--     goes through the SECURITY DEFINER functions at the bottom of this file.
--   * Functions raise plain exceptions (SQLSTATE P0001) whose messages are
--     shown to the user as-is.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  username         text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  full_name        text check (char_length(full_name) <= 80),
  bio              text check (char_length(bio) <= 280),
  city             text check (char_length(city) <= 60),
  role             text not null default 'buyer'
                     check (role in ('buyer', 'seller', 'admin')),
  kyc_status       text not null default 'none'
                     check (kyc_status in ('none', 'pending', 'approved', 'rejected')),
  completed_trades integer not null default 0 check (completed_trades >= 0),
  rating           numeric(3, 2) not null default 0 check (rating between 0 and 5),
  review_count     integer not null default 0 check (review_count >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- An ad is written from the advertiser's point of view: a 'sell' ad sells
-- USDT (the taker is the buyer), a 'buy' ad buys USDT (the taker sells).
create table public.ads (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  type            text not null check (type in ('buy', 'sell')),
  price           numeric(12, 2) not null check (price > 0),
  amount          numeric(14, 2) not null check (amount >= 0),
  min_order       numeric(14, 2) not null check (min_order > 0),
  max_order       numeric(14, 2) not null,
  payment_methods text[] not null,
  terms           text check (char_length(terms) <= 500),
  status          text not null default 'active' check (status in ('active', 'paused')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint ads_limits_check check (max_order >= min_order),
  constraint ads_payment_methods_check check (
    cardinality(payment_methods) between 1 and 6
    and payment_methods <@ array[
      'bank_transfer', 'raast', 'easypaisa', 'jazzcash', 'sadapay', 'nayapay'
    ]::text[]
  )
);

create index ads_market_idx on public.ads (type, price) where status = 'active';
create index ads_user_id_idx on public.ads (user_id);

create table public.trades (
  id             uuid primary key default gen_random_uuid(),
  ad_id          uuid references public.ads (id) on delete set null,
  buyer_id       uuid not null references public.profiles (id) on delete cascade,
  seller_id      uuid not null references public.profiles (id) on delete cascade,
  amount         numeric(14, 2) not null check (amount > 0),
  price          numeric(12, 2) not null check (price > 0),
  payment_method text not null,
  status         text not null default 'pending'
                   check (status in ('pending', 'paid', 'released', 'cancelled')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint trades_parties_check check (buyer_id <> seller_id)
);

create index trades_buyer_id_idx on public.trades (buyer_id, created_at desc);
create index trades_seller_id_idx on public.trades (seller_id, created_at desc);

create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  trade_id    uuid not null references public.trades (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  rating      integer not null check (rating between 1 and 5),
  comment     text check (char_length(comment) <= 500),
  created_at  timestamptz not null default now(),
  constraint reviews_one_per_side unique (trade_id, reviewer_id)
);

create index reviews_reviewee_id_idx on public.reviews (reviewee_id, created_at desc);

-- Identity details submitted by users who want to become sellers. Readable
-- only by the submitting user and by admins.
create table public.kyc_submissions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  full_name        text not null check (char_length(full_name) between 2 and 80),
  id_number        text not null check (char_length(id_number) between 5 and 32),
  phone            text not null check (char_length(phone) between 7 and 20),
  address          text not null check (char_length(address) between 5 and 200),
  city             text not null check (char_length(city) between 2 and 60),
  country          text not null check (char_length(country) between 2 and 60),
  status           text not null default 'pending'
                     check (status in ('pending', 'approved', 'rejected')),
  rejection_reason text check (char_length(rejection_reason) <= 300),
  reviewed_by      uuid references public.profiles (id) on delete set null,
  reviewed_at      timestamptz,
  created_at       timestamptz not null default now()
);

create index kyc_submissions_user_id_idx on public.kyc_submissions (user_id, created_at desc);
create unique index kyc_one_pending_per_user
  on public.kyc_submissions (user_id) where status = 'pending';

-- ---------------------------------------------------------------------------
-- Helpers and triggers
-- ---------------------------------------------------------------------------

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger ads_touch before update on public.ads
  for each row execute function public.touch_updated_at();
create trigger trades_touch before update on public.trades
  for each row execute function public.touch_updated_at();

-- Creates the public profile when someone signs up. The username comes from
-- sign-up metadata; if it is missing, malformed or taken, a generated one is
-- used instead so sign-up never fails here.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
begin
  if v_username !~ '^[a-z0-9_]{3,24}$'
     or exists (select 1 from public.profiles where username = v_username) then
    v_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;

  insert into public.profiles (id, username) values (new.id, v_username);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_seller()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'seller'
  );
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- Privileges and row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.ads enable row level security;
alter table public.trades enable row level security;
alter table public.reviews enable row level security;
alter table public.kyc_submissions enable row level security;

-- Start from nothing, then grant exactly what the client may touch. Column
-- level grants keep role, kyc_status and the rating counters out of reach.
revoke all on public.profiles, public.ads, public.trades, public.reviews,
  public.kyc_submissions from anon, authenticated;

grant select on public.profiles, public.ads, public.reviews to anon, authenticated;
grant select on public.trades, public.kyc_submissions to authenticated;

grant update (full_name, bio, city) on public.profiles to authenticated;

grant insert (user_id, type, price, amount, min_order, max_order, payment_methods, terms)
  on public.ads to authenticated;
grant update (type, price, amount, min_order, max_order, payment_methods, terms, status)
  on public.ads to authenticated;
grant delete on public.ads to authenticated;

create policy "Profiles are public" on public.profiles
  for select using (true);
create policy "Users update their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Active ads are public, owners see all of theirs" on public.ads
  for select using (status = 'active' or user_id = (select auth.uid()));
create policy "Sellers create their own ads" on public.ads
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_seller());
create policy "Sellers update their own ads" on public.ads
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.is_seller());
create policy "Owners delete their own ads" on public.ads
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Participants read their trades" on public.trades
  for select to authenticated
  using ((select auth.uid()) in (buyer_id, seller_id));

create policy "Reviews are public" on public.reviews
  for select using (true);

create policy "Users read their own KYC, admins read all" on public.kyc_submissions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- ---------------------------------------------------------------------------
-- Business operations
-- ---------------------------------------------------------------------------

-- Opens a trade against an ad and reserves the amount on the ad.
create function public.open_trade(
  p_ad_id uuid,
  p_amount numeric,
  p_payment_method text
)
returns public.trades
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user   uuid := auth.uid();
  v_amount numeric := round(p_amount, 2);
  v_ad     public.ads;
  v_trade  public.trades;
begin
  if v_user is null then
    raise exception 'Please sign in first.';
  end if;

  select * into v_ad from public.ads where id = p_ad_id for update;

  if not found or v_ad.status <> 'active' then
    raise exception 'This offer is no longer active.';
  end if;
  if v_ad.user_id = v_user then
    raise exception 'You cannot trade against your own offer.';
  end if;
  if p_payment_method is null or not (p_payment_method = any (v_ad.payment_methods)) then
    raise exception 'That payment method is not accepted.';
  end if;
  if v_amount is null or v_amount < v_ad.min_order then
    raise exception 'Minimum order is % USDT.', v_ad.min_order;
  end if;
  if v_amount > least(v_ad.amount, v_ad.max_order) then
    raise exception 'Maximum order is % USDT.', least(v_ad.amount, v_ad.max_order);
  end if;

  update public.ads set amount = amount - v_amount where id = v_ad.id;

  insert into public.trades (ad_id, buyer_id, seller_id, amount, price, payment_method)
  values (
    v_ad.id,
    case when v_ad.type = 'sell' then v_user else v_ad.user_id end,
    case when v_ad.type = 'sell' then v_ad.user_id else v_user end,
    v_amount,
    v_ad.price,
    p_payment_method
  )
  returning * into v_trade;

  return v_trade;
end;
$$;

-- Moves a trade through its lifecycle:
--   pending --mark_paid (buyer)--> paid --release (seller)--> released
--   pending --cancel (either party)--> cancelled
create function public.advance_trade(p_trade_id uuid, p_action text)
returns public.trades
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := auth.uid();
  v_trade public.trades;
begin
  if v_user is null then
    raise exception 'Please sign in first.';
  end if;

  select * into v_trade from public.trades where id = p_trade_id for update;

  if not found or v_user not in (v_trade.buyer_id, v_trade.seller_id) then
    raise exception 'Trade not found.';
  end if;

  if p_action = 'mark_paid'
     and v_trade.status = 'pending' and v_user = v_trade.buyer_id then
    update public.trades set status = 'paid'
      where id = v_trade.id returning * into v_trade;

  elsif p_action = 'release'
     and v_trade.status = 'paid' and v_user = v_trade.seller_id then
    update public.trades set status = 'released'
      where id = v_trade.id returning * into v_trade;
    update public.profiles set completed_trades = completed_trades + 1
      where id in (v_trade.buyer_id, v_trade.seller_id);

  elsif p_action = 'cancel' and v_trade.status = 'pending' then
    update public.trades set status = 'cancelled'
      where id = v_trade.id returning * into v_trade;
    -- Return the reserved amount to the ad, if it still exists.
    update public.ads set amount = amount + v_trade.amount
      where id = v_trade.ad_id;

  else
    raise exception 'That action is not available right now.';
  end if;

  return v_trade;
end;
$$;

-- Records a review for the other party of a released trade and refreshes
-- that party's rating.
create function public.submit_review(
  p_trade_id uuid,
  p_rating integer,
  p_comment text
)
returns public.reviews
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user     uuid := auth.uid();
  v_trade    public.trades;
  v_reviewee uuid;
  v_review   public.reviews;
begin
  if v_user is null then
    raise exception 'Please sign in first.';
  end if;

  select * into v_trade from public.trades where id = p_trade_id;

  if not found or v_user not in (v_trade.buyer_id, v_trade.seller_id) then
    raise exception 'Trade not found.';
  end if;
  if v_trade.status <> 'released' then
    raise exception 'Only completed trades can be reviewed.';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'Rating must be between 1 and 5.';
  end if;
  if exists (
    select 1 from public.reviews
    where trade_id = p_trade_id and reviewer_id = v_user
  ) then
    raise exception 'You have already reviewed this trade.';
  end if;

  v_reviewee := case
    when v_user = v_trade.buyer_id then v_trade.seller_id
    else v_trade.buyer_id
  end;

  insert into public.reviews (trade_id, reviewer_id, reviewee_id, rating, comment)
  values (p_trade_id, v_user, v_reviewee, p_rating, nullif(trim(left(p_comment, 500)), ''))
  returning * into v_review;

  update public.profiles p
  set rating = s.avg_rating, review_count = s.total
  from (
    select round(avg(rating), 2) as avg_rating, count(*) as total
    from public.reviews
    where reviewee_id = v_reviewee
  ) s
  where p.id = v_reviewee;

  return v_review;
end;
$$;

create function public.submit_kyc(
  p_full_name text,
  p_id_number text,
  p_phone text,
  p_address text,
  p_city text,
  p_country text
)
returns public.kyc_submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user       uuid := auth.uid();
  v_status     text;
  v_submission public.kyc_submissions;
begin
  if v_user is null then
    raise exception 'Please sign in first.';
  end if;

  select kyc_status into v_status from public.profiles where id = v_user for update;

  if v_status = 'approved' then
    raise exception 'Your identity is already verified.';
  end if;
  if v_status = 'pending' then
    raise exception 'Your previous submission is still being reviewed.';
  end if;

  insert into public.kyc_submissions
    (user_id, full_name, id_number, phone, address, city, country)
  values
    (v_user, trim(p_full_name), trim(p_id_number), trim(p_phone),
     trim(p_address), trim(p_city), trim(p_country))
  returning * into v_submission;

  update public.profiles set kyc_status = 'pending' where id = v_user;

  return v_submission;
end;
$$;

-- Admin decision on a pending submission. Approval promotes the user to seller.
create function public.review_kyc(
  p_submission_id uuid,
  p_approve boolean,
  p_reason text
)
returns public.kyc_submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission public.kyc_submissions;
begin
  if not public.is_admin() then
    raise exception 'Only admins can review verification requests.';
  end if;

  select * into v_submission
  from public.kyc_submissions where id = p_submission_id for update;

  if not found or v_submission.status <> 'pending' then
    raise exception 'This submission has already been reviewed.';
  end if;
  if not p_approve and coalesce(trim(p_reason), '') = '' then
    raise exception 'A reason is required when rejecting.';
  end if;

  update public.kyc_submissions
  set status = case when p_approve then 'approved' else 'rejected' end,
      rejection_reason = case when p_approve then null else left(trim(p_reason), 300) end,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_submission_id
  returning * into v_submission;

  update public.profiles
  set kyc_status = v_submission.status,
      role = case
        when p_approve and role = 'buyer' then 'seller'
        else role
      end
  where id = v_submission.user_id;

  return v_submission;
end;
$$;

-- Functions are executable by PUBLIC by default; restrict them.
revoke execute on function
  public.open_trade(uuid, numeric, text),
  public.advance_trade(uuid, text),
  public.submit_review(uuid, integer, text),
  public.submit_kyc(text, text, text, text, text, text),
  public.review_kyc(uuid, boolean, text),
  public.handle_new_user()
from public, anon;

grant execute on function
  public.open_trade(uuid, numeric, text),
  public.advance_trade(uuid, text),
  public.submit_review(uuid, integer, text),
  public.submit_kyc(text, text, text, text, text, text),
  public.review_kyc(uuid, boolean, text)
to authenticated;

-- To create the first admin, run this once in the SQL editor:
--   update public.profiles set role = 'admin' where username = 'your_username';
