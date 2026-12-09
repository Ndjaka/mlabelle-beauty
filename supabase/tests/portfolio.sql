-- Run only against an isolated database after migrations 001–015.
-- Example: psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/portfolio.sql
-- Storage tests exercise metadata/RLS only; fixtures are rolled back.
begin;
create function pg_temp.assert_portfolio(condition boolean, message text)
returns void language plpgsql as $$ begin
  if condition is not true then raise exception '%', message; end if;
end $$;

insert into public.service_categories (id, name)
values ('d9500000-0000-4000-8000-000000000001', 'TEST Portfolio');
insert into public.services (id, category_id, name, duration_minutes, price_cents)
values ('d9500000-0000-4000-8000-000000000002', 'd9500000-0000-4000-8000-000000000001', 'TEST Portfolio service', 60, 1000);

insert into public.portfolio_items (id, title, image_path, service_id, is_published) values
('d9500000-0000-4000-8000-000000000101', 'TEST Published', 'd9500000-0000-4000-8000-000000000101/d9500000-0000-4000-8000-000000000201.jpg', 'd9500000-0000-4000-8000-000000000002', true),
('d9500000-0000-4000-8000-000000000102', 'TEST Draft', 'd9500000-0000-4000-8000-000000000102/d9500000-0000-4000-8000-000000000202.png', null, false),
('d9500000-0000-4000-8000-000000000103', 'TEST Third', 'd9500000-0000-4000-8000-000000000103/d9500000-0000-4000-8000-000000000203.webp', null, false);

insert into storage.objects (bucket_id, name) select 'portfolio-images', image_path from public.portfolio_items where title like 'TEST %';
select pg_temp.assert_portfolio((select not public from storage.buckets where id = 'portfolio-images'), 'Portfolio bucket must remain private');

set local role anon;
select set_config('request.jwt.claims', '{}', true);
select pg_temp.assert_portfolio((select count(*) = 1 from public.portfolio_items where title like 'TEST %'), 'Draft metadata is visible to anonymous visitors');
select pg_temp.assert_portfolio((select count(*) = 1 from storage.objects where bucket_id = 'portfolio-images'), 'Draft image is visible to anonymous visitors');
do $$ begin
  begin
    perform public.move_portfolio_item('d9500000-0000-4000-8000-000000000101', 'down');
    raise exception 'Anonymous reordering should fail';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"app_metadata":{"role":"client"}}', true);
select pg_temp.assert_portfolio((select count(*) = 1 from public.portfolio_items where title like 'TEST %'), 'Client can see drafts');
do $$ begin
  begin
    insert into public.portfolio_items (id, title, image_path) values ('d9500000-0000-4000-8000-000000000104', 'TEST Client', 'd9500000-0000-4000-8000-000000000104/d9500000-0000-4000-8000-000000000204.jpg');
    raise exception 'Client insert should fail';
  exception when insufficient_privilege then null; end;
  begin
    perform public.move_portfolio_item('d9500000-0000-4000-8000-000000000101', 'down');
    raise exception 'Client reordering should fail';
  exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims', '{"app_metadata":{"role":"admin"}}', true);
select pg_temp.assert_portfolio((select count(*) = 3 from public.portfolio_items where title like 'TEST %'), 'Admin cannot read drafts');
select pg_temp.assert_portfolio((select count(*) = 3 from storage.objects where bucket_id = 'portfolio-images'), 'Admin cannot preview drafts');

-- Reordering swaps two positions, preserves uniqueness, and handles boundaries.
select public.move_portfolio_item('d9500000-0000-4000-8000-000000000102', 'up');
select pg_temp.assert_portfolio((select id = 'd9500000-0000-4000-8000-000000000102'::uuid from public.portfolio_items order by sort_order limit 1), 'Reorder did not move the photo up');
select public.move_portfolio_item('d9500000-0000-4000-8000-000000000102', 'up');
select public.move_portfolio_item('d9500000-0000-4000-8000-000000000102', 'down');
select pg_temp.assert_portfolio((select id = 'd9500000-0000-4000-8000-000000000101'::uuid from public.portfolio_items order by sort_order limit 1), 'Reorder did not restore the first photo');
select pg_temp.assert_portfolio((select count(distinct sort_order) = count(*) from public.portfolio_items), 'Ordering produced duplicates');

do $$ declare previous_version timestamptz; modified_count integer; begin
  select updated_at into previous_version from public.portfolio_items where id = 'd9500000-0000-4000-8000-000000000102';
  update public.portfolio_items set description = 'Updated' where id = 'd9500000-0000-4000-8000-000000000102';
  update public.portfolio_items set title = 'Stale edit' where id = 'd9500000-0000-4000-8000-000000000102' and updated_at = previous_version;
  get diagnostics modified_count = row_count;
  if modified_count <> 0 then raise exception 'Stale edit was accepted'; end if;
  begin
    perform public.move_portfolio_item('d9500000-0000-4000-8000-000000000101', 'sideways');
    raise exception 'Invalid move direction was accepted';
  exception when invalid_parameter_value then null; end;
  begin
    update public.portfolio_items set image_path = 'd9500000-0000-4000-8000-000000000101/d9500000-0000-4000-8000-000000000204.jpg' where id = 'd9500000-0000-4000-8000-000000000102';
    raise exception 'A realization accepted another photo folder';
  exception when check_violation then null; end;
end $$;

-- Existing photographs cannot be removed before their referencing item.
delete from storage.objects where bucket_id = 'portfolio-images' and name like 'd9500000-0000-4000-8000-000000000103/%';
select pg_temp.assert_portfolio((select count(*) = 1 from storage.objects where bucket_id = 'portfolio-images' and name like 'd9500000-0000-4000-8000-000000000103/%'), 'A referenced photo was deleted');
delete from public.portfolio_items where id = 'd9500000-0000-4000-8000-000000000103';
delete from storage.objects where bucket_id = 'portfolio-images' and name like 'd9500000-0000-4000-8000-000000000103/%';
select pg_temp.assert_portfolio((select count(*) = 0 from storage.objects where bucket_id = 'portfolio-images' and name like 'd9500000-0000-4000-8000-000000000103/%'), 'Unused photo cleanup failed');

update public.portfolio_items set is_published = true where id = 'd9500000-0000-4000-8000-000000000102';
reset role;
set local role anon;
select pg_temp.assert_portfolio((select count(*) = 2 from public.portfolio_items where title like 'TEST %'), 'Published realization is missing');
reset role;
set local role authenticated;
update public.portfolio_items set is_published = false where id = 'd9500000-0000-4000-8000-000000000102';
reset role;
set local role anon;
select pg_temp.assert_portfolio((select count(*) = 1 from public.portfolio_items where title like 'TEST %'), 'Hidden realization remains public');
select pg_temp.assert_portfolio((select count(*) = 1 from storage.objects where bucket_id = 'portfolio-images'), 'Hidden photo can still be signed by a new visitor');
reset role;

-- Removing a service preserves the published portfolio photograph.
delete from public.services where id = 'd9500000-0000-4000-8000-000000000002';
select pg_temp.assert_portfolio((select service_id is null and is_published from public.portfolio_items where id = 'd9500000-0000-4000-8000-000000000101'), 'Deleting a service damaged its realization');
rollback;
