# Supabase: база для TezMarket

Всё, что нужно для бэкенда, лежит в [`schema.sql`](schema.sql) — один идемпотентный скрипт, который можно запускать повторно.

## Что создаёт schema.sql

| Объект | Назначение |
| --- | --- |
| `public.profiles` | Имя пользователя, дата регистрации; создаётся триггером при регистрации |
| `public.listings` | Объявления: цена, категория, город, описание, фото, продавец, просмотры |
| `handle_new_user()` | Триггер `auth.users` → строка в `profiles` |
| `set_listing_owner()` | Проставляет `seller_id`, `seller_name`, `seller_since`, сбрасывает `views` при вставке |
| `increment_listing_views(uuid)` | Атомарно увеличивает счётчик просмотров |
| Политики RLS | Чтение всем, вставка авторизованным, изменение и удаление — только автору |
| Бакет `photos` | Публичное чтение, загрузка и удаление только в своей папке `<user_id>/` |
| Publication `supabase_realtime` | INSERT/DELETE по `listings` для живой ленты |
| Демо-данные | 12 объявлений с фотографиями из `images/` |

Полный список политик и триггеров — в самом `schema.sql`, там же комментарии.

## Подключение своего проекта

1. Создайте проект на [supabase.com](https://supabase.com) (Free tier достаточно).
2. Откройте **SQL Editor** и выполните `schema.sql`.
3. **Authentication → Sign In / Providers → Email**: включите автоподтверждение (Confirm email = off), чтобы регистрация работала без писем. В демо-проекте TezMarket так и сделано.
4. **Authentication → URL Configuration**: Site URL — адрес сайта, Redirect URLs — `https://<username>.github.io/tezmarket/` и `http://localhost:8000`.
5. В `script.js` замените `SUPABASE_URL` и `SUPABASE_KEY` на свои (Settings → API Keys → publishable key).

## Ключи и безопасность

В клиенте используется **publishable**-ключ (`sb_publishable_…`). Он публичен по дизайну и лежит в открытом `script.js` — это нормально. Доступ к данным ограничивают RLS-политики:

- чужое объявление нельзя удалить или изменить;
- `seller_id`, `seller_name` и `views` нельзя подделать из запроса — их выставляет триггер;
- в Storage пользователь может писать только в `photos/<свой user_id>/…`.

Если в вашей версии Supabase выдаёт `permission denied for table listings` (код 42501), выполните [`grants.sql`](grants.sql) — он выдаёт `anon` и `authenticated` права на таблицы и функции.

## Проверка после установки

```sql
select count(*) from public.listings;            -- 12 демо-объявлений
select proname from pg_proc where proname = 'increment_listing_views';
```

Затем откройте сайт, зарегистрируйтесь и опубликуйте объявление с фото — оно должно появиться в ленте на другом устройстве.
