create table profiles(id uuid primary key references auth.users on delete cascade, role text not null default 'customer' check(role in('customer','courier','store','admin')));
create table restaurants(id uuid primary key default gen_random_uuid(), name text not null, category text, address text, image_url text,
 status text not null default 'pending' check(status in('pending','active','suspended')), owner_id uuid references profiles);
create table meals(id uuid primary key default gen_random_uuid(), restaurant_id uuid not null references restaurants on delete cascade,
 name text not null, size text not null, price numeric not null check(price>0), description text, image_url text, available boolean not null default true);
create table delivery_zones(restaurant_id uuid references restaurants on delete cascade, neighborhood text, fee numeric check(fee>=0), primary key(restaurant_id,neighborhood));
create index on meals(restaurant_id);

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
create function owns(r uuid) returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from restaurants where id=r and owner_id=auth.uid())$$;
create function is_live(r uuid) returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from restaurants where id=r and status='active')$$;

alter table profiles enable row level security;
alter table restaurants enable row level security;
alter table meals enable row level security;
alter table delivery_zones enable row level security;
grant select on profiles to authenticated;
grant select on restaurants,meals,delivery_zones to anon,authenticated;
grant insert,update,delete on restaurants,meals,delivery_zones to authenticated;

create policy own_profile on profiles for select using(id=auth.uid());
create policy read_r on restaurants for select using(status='active' or owner_id=auth.uid() or is_admin());
create policy admin_r on restaurants for all using(is_admin()) with check(is_admin());
create policy read_m on meals for select using(is_live(restaurant_id) or owns(restaurant_id) or is_admin());
create policy edit_m on meals for all using(owns(restaurant_id) or is_admin()) with check(owns(restaurant_id) or is_admin());
create policy read_z on delivery_zones for select using(is_live(restaurant_id) or owns(restaurant_id) or is_admin());
create policy edit_z on delivery_zones for all using(owns(restaurant_id) or is_admin()) with check(owns(restaurant_id) or is_admin());

insert into restaurants(name,category) values
('مطاعم الكورنيش السياحية',null),('مطعم مذاقي السياحي',null),('3 فريندز كوفيهاوس ومخبز','قهوة ومخبوزات'),
('مطعم النمر للأسماك','أسماك'),('مطعم ومطبخ سعيد الحامدي','مطعم ومطبخ'),('بيتزا هاوس','بيتزا'),('مطعم داؤود',null);
