-- ============================================================
-- TezMarket — схема базы данных Supabase
-- Выполните этот файл целиком в SQL Editor проекта.
-- Скрипт идемпотентен: его можно запускать повторно.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Профили ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'Пользователь',
  created_at timestamptz not null default now()
);

-- Профиль создаётся автоматически при регистрации.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Объявления ----------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  price bigint not null check (price > 0),
  category text not null check (category in ('electronics', 'auto', 'realty', 'clothing', 'sport')),
  city text not null check (city in ('Алматы', 'Астана', 'Караганда', 'Темиртау', 'Шымкент')),
  description text not null default '' check (char_length(description) <= 600),
  condition text default 'Не указано',
  image_url text,
  image_credit text,
  specs jsonb not null default '[]'::jsonb,
  views integer not null default 0,
  is_top boolean not null default false,
  seller_id uuid references auth.users (id) on delete set null,
  seller_name text not null default 'Частное лицо',
  seller_phone text,
  seller_rating numeric(2, 1) default 5.0,
  seller_since integer default extract(year from now())::int,
  seller_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists listings_created_at_idx on public.listings (created_at desc);
create index if not exists listings_seller_idx on public.listings (seller_id);
create index if not exists listings_category_idx on public.listings (category);

-- Продавец и служебные поля всегда берутся из сессии, а не из запроса клиента.
create or replace function public.set_listing_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_name text;
  profile_since timestamptz;
begin
  if auth.uid() is not null then
    select name, created_at into profile_name, profile_since
    from public.profiles
    where id = auth.uid();

    new.seller_id := auth.uid();
    new.seller_name := coalesce(profile_name, 'Пользователь');
    new.seller_since := extract(year from coalesce(profile_since, now()))::int;
    new.seller_verified := false;
    new.views := 0;
    new.is_top := false;
  end if;
  return new;
end;
$$;

drop trigger if exists on_listing_owner on public.listings;
create trigger on_listing_owner
  before insert on public.listings
  for each row execute function public.set_listing_owner();

-- ---------- Просмотры ----------
create or replace function public.increment_listing_views(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.listings
  set views = views + 1
  where id = p_id;
$$;

grant execute on function public.increment_listing_views(uuid) to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.listings enable row level security;

drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public"
  on public.profiles for select
  using (true);

drop policy if exists "users insert own profile" on public.profiles;
create policy "users insert own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "listings are public" on public.listings;
create policy "listings are public"
  on public.listings for select
  using (true);

drop policy if exists "authenticated users create listings" on public.listings;
create policy "authenticated users create listings"
  on public.listings for insert to authenticated
  with check (auth.uid() = seller_id);

drop policy if exists "owners update listings" on public.listings;
create policy "owners update listings"
  on public.listings for update to authenticated
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

drop policy if exists "owners delete listings" on public.listings;
create policy "owners delete listings"
  on public.listings for delete to authenticated
  using (auth.uid() = seller_id);

-- ---------- Хранилище фотографий ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "photos are public" on storage.objects;
create policy "photos are public"
  on storage.objects for select
  using (bucket_id = 'photos');

drop policy if exists "users upload photos to own folder" on storage.objects;
create policy "users upload photos to own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "users delete own photos" on storage.objects;
create policy "users delete own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------- Права для Data API ----------
-- RLS остаётся включённым: гранты лишь открывают доступ к таблицам,
-- а построчная фильтрация выполняется политиками выше.
grant usage on schema public to anon, authenticated;

grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant execute on function public.increment_listing_views(uuid) to anon, authenticated;

-- ---------- Realtime ----------
do $$
begin
  alter publication supabase_realtime add table public.listings;
exception
  when duplicate_object then null;
  when undefined_object then null;
end;
$$;

-- ---------- Демонстрационные объявления ----------
do $$
begin
  if not exists (select 1 from public.listings) then
    insert into public.listings
      (title, price, category, city, description, condition, image_url, image_credit,
       specs, views, is_top, seller_name, seller_phone, seller_rating, seller_since,
       seller_verified, created_at)
    values
      ('iPhone 15 Pro 256 ГБ, Natural Titanium', 485000, 'electronics', 'Алматы',
       'iPhone 15 Pro, 256 ГБ, титан Natural Titanium. Аккумулятор 98%, всегда в чехле и с защитным стеклом. Полный комплект: оригинальная коробка, кабель и документы. Без сколов и царапин, Face ID и все функции работают идеально.',
       'Как новый', 'images/iphone.jpg', 'IPHONE 15 · Wikimedia Commons · CC BY-SA 4.0',
       '[["Память","256 ГБ"],["Цвет","Natural Titanium"],["Аккумулятор","98%"],["Комплект","Полный"]]'::jsonb,
       342, true, 'Айгерим К.', '+7 701 234 56 78', 4.9, 2022, true, now() - interval '1.5 hours'),

      ('MacBook Air 13" M2, 16 ГБ / 512 ГБ', 420000, 'electronics', 'Астана',
       'MacBook Air на чипе M2 в цвете Midnight. 16 ГБ оперативной памяти, 512 ГБ SSD. Использовался для работы, состояние отличное. Батарея держит целый день, клавиатура и экран без дефектов. В комплекте зарядное устройство.',
       'Отличное', 'images/macbook.jpg', 'Image Catalog · CC0',
       '[["Процессор","Apple M2"],["Память","16 ГБ"],["Накопитель","512 ГБ"],["Батарея","94%"]]'::jsonb,
       208, false, 'Данияр С.', '+7 702 988 41 20', 5.0, 2021, true, now() - interval '3.2 hours'),

      ('Toyota Camry 2.5, 2021 год, полный привод', 12900000, 'auto', 'Алматы',
       'Toyota Camry 2.5 в комплектации Premium. 2021 год, пробег 68 000 км, полный привод, автоматическая коробка. Один владелец, вся история обслуживания у официального дилера. Без ДТП и окрасов, резина в подарок.',
       'Отличное', 'images/camry.jpg', 'Stradablog · CC BY 2.0',
       '[["Год","2021"],["Пробег","68 000 км"],["Двигатель","2.5 л"],["Коробка","Автомат"]]'::jsonb,
       1204, true, 'Нурлан А.', '+7 777 312 08 55', 4.8, 2020, true, now() - interval '4.8 hours'),

      ('Горный велосипед Trek Marlin 7, рама L', 185000, 'sport', 'Караганда',
       'Trek Marlin 7, рама размера L, колёса 29". Обслужен перед продажей: новые тормозные колодки, настроены скорости. Есть косметические следы эксплуатации, на ход не влияют. Отличный вариант для города и лёгкого бездорожья.',
       'Хорошее', 'images/bike.jpg', 'lydia_shiningbrightly · CC BY 2.0',
       '[["Рама","L"],["Колёса","29\""],["Скорости","1 × 10"],["Тормоза","Гидравлика"]]'::jsonb,
       176, false, 'Ерасыл Т.', '+7 705 664 19 03', 4.7, 2023, false, now() - interval '2.6 hours'),

      ('2-комнатная квартира, 68 м², ЖК «Атмосфера»', 62000000, 'realty', 'Астана',
       'Просторная 2-комнатная квартира в ЖК «Атмосфера». 68 м², 12 этаж, панорамные окна с видом на город. Чистовая отделка, тёплый пол, кухня встроенная. Развитая инфраструктура, закрытый двор и подземный паркинг.',
       'Новостройка', 'images/apartment.jpg', 'frame.fusion · CC BY 2.0',
       '[["Площадь","68 м²"],["Этаж","12 / 20"],["Комнаты","2"],["Отделка","Чистовая"]]'::jsonb,
       890, false, 'Асель М.', '+7 701 445 77 90', 4.9, 2019, true, now() - interval '6.4 hours'),

      ('Куртка The North Face, мужская, размер M', 45000, 'clothing', 'Темиртау',
       'Оригинальная зимняя куртка The North Face, размер M. Утеплитель 550 fill power, водонепроницаемая ткань. Носилась один сезон, состояние отличное: молнии, манжеты и капюшон без повреждений. Цвет графитовый.',
       'Отличное', 'images/jacket.jpg', 'Eli Duke · CC BY-SA 2.0',
       '[["Размер","M"],["Сезон","Зима"],["Цвет","Графит"],["Состояние","Отличное"]]'::jsonb,
       94, false, 'Мадина Ж.', '+7 747 103 26 18', 4.9, 2022, true, now() - interval '4.1 hours'),

      ('PlayStation 5 Slim + 2 геймпада и 3 игры', 210000, 'sport', 'Шымкент',
       'PlayStation 5 Slim с дисководом. Куплена 4 месяца назад, играли пару раз. В комплекте два DualSense, три игры на дисках и вертикальная подставка. Полный комплект, коробка, чек. Никаких перегрехов и ремонтов.',
       'Как новый', 'images/ps5.jpg', 'Kyu3 · Wikimedia Commons · CC BY-SA 4.0',
       '[["Версия","Slim, дисковод"],["Геймпады","2 × DualSense"],["Игры","3 диска"],["Гарантия","До 2027"]]'::jsonb,
       311, true, 'Санжар Б.', '+7 708 229 63 41', 4.8, 2021, false, now() - interval '7.5 hours'),

      ('Samsung Galaxy S24 Ultra 512 ГБ, Titanium', 395000, 'electronics', 'Шымкент',
       'Galaxy S24 Ultra 512 ГБ в титановом цвете. Куплен в официальном магазине, состояние отличное. Полный комплект: коробка, кабель, стилус. Защитное стекло наклеено с первого дня, телефон всегда в чехле.',
       'Отличное', 'images/samsung.jpg', 'TGspot.co.il · CC BY-SA 4.0',
       '[["Память","512 ГБ"],["Цвет","Titanium Gray"],["Камера","200 Мп"],["Комплект","Полный"]]'::jsonb,
       267, false, 'Мадияр Е.', '+7 702 777 12 09', 4.6, 2023, false, now() - interval '5.7 hours'),

      ('Hyundai Tucson 2.0, 2020 год, 4WD', 9850000, 'auto', 'Караганда',
       'Hyundai Tucson 2.0, 2020 год, полный привод. Пробег 94 000 км, своевременное ТО, два комплекта резины. Автомобиль не участвовал в ДТП, кузов весь в родной краске. Салон чистый, не курили.',
       'Хорошее', 'images/tucson.jpg', 'Vauxford · CC BY-SA 4.0',
       '[["Год","2020"],["Пробег","94 000 км"],["Двигатель","2.0 л"],["Привод","Полный"]]'::jsonb,
       743, false, 'Арман К.', '+7 701 800 55 34', 4.7, 2020, true, now() - interval '1.1 days'),

      ('Nike Air Max 90, оригинал, размер 42', 52000, 'clothing', 'Астана',
       'Оригинальные кроссовки Nike Air Max 90, размер 42 EU. Надевались два раза, не подошли по размеру. Коробка в комплекте, чек сохранён. Цвет белый с серыми акцентами, подлинность гарантирую.',
       'Как новые', 'images/nike.jpg', 'flows_2000 · CC BY-SA 2.0',
       '[["Размер","42 EU"],["Состояние","Как новые"],["Цвет","White / Grey"],["Коробка","Есть"]]'::jsonb,
       132, false, 'Алина Р.', '+7 777 445 09 83', 5.0, 2022, true, now() - interval '1.2 hours'),

      ('Apple Watch Series 9 45 мм, GPS + Cellular', 145000, 'electronics', 'Алматы',
       'Apple Watch Series 9, 45 мм, алюминий Midnight, GPS + Cellular. Всегда с защитной плёнкой, без царапин. Аккумулятор в отличном состоянии. В комплекте два ремешка: оригинальный спортивный и миланская петля.',
       'Отличное', 'images/watch.jpg', 'MIKI Yoshihito · CC BY 2.0',
       '[["Корпус","45 мм"],["Связь","GPS + LTE"],["Цвет","Midnight"],["Ремешки","2 шт."]]'::jsonb,
       198, false, 'Жанна О.', '+7 701 555 32 21', 4.9, 2021, true, now() - interval '1.8 days'),

      ('Kia K5 2.0, 2022 год, 35 000 км', 11450000, 'auto', 'Темиртау',
       'Kia K5 2.0, 2022 год, пробег 35 000 км. Максимальная комплектация: панорамная крыша, кожаный салон, камеры 360°. На гарантии у дилера до 2027 года. Без ДТП, один владелец, сервисная книжка на руках.',
       'Отличное', 'images/kia.jpg', 'Mr.choppers · CC BY-SA 3.0',
       '[["Год","2022"],["Пробег","35 000 км"],["Двигатель","2.0 л"],["Гарантия","До 2027"]]'::jsonb,
       612, false, 'Тимур И.', '+7 705 771 40 11', 5.0, 2018, true, now() - interval '2.8 days');
  end if;
end;
$$;
