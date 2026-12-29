create type app_role as enum ('admin','merchant','customer');
create table profiles (id uuid primary key references auth.users on delete cascade, role app_role not null default 'merchant', created_at timestamptz not null default now());
create table merchants (id uuid primary key default gen_random_uuid(), owner_id uuid not null unique references profiles on delete cascade, store_name text not null default 'My store');
create table products (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants on delete cascade,
  name text not null check (length(trim(name)) > 0), sku text not null check (length(trim(sku)) > 0),
  description text, category text,
  price numeric(12,2) not null check (price >= 0),
  discount_price numeric(12,2) check (discount_price >= 0 and discount_price < price),
  stock int not null default 0 check (stock >= 0),
  available boolean not null default true,
  created_at timestamptz not null default now(),
  unique (merchant_id, sku));
create table product_images (id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade, path text not null);
create index on product_images (product_id);

create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.merchants (owner_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

alter table profiles enable row level security;
alter table merchants enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
create policy own on profiles for select using (id = auth.uid());
create policy own on merchants for select using (owner_id = auth.uid());
create policy own on products for all
  using (merchant_id in (select id from merchants where owner_id = auth.uid()))
  with check (merchant_id in (select id from merchants where owner_id = auth.uid()));
create policy own on product_images for all
  using (product_id in (select id from products))
  with check (product_id in (select id from products) and split_part(path,'/',1) = auth.uid()::text);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy product_images_own on storage.objects for all to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
