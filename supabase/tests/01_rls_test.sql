\set ON_ERROR_STOP 1
insert into auth.users values ('11111111-1111-1111-1111-111111111111','a@x.com','{"display_name":"Asha"}'),('22222222-2222-2222-2222-222222222222','b@x.com','{}');
select id, display_name from public.profiles order by id;
-- user A
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select public.save_user_data('{"a":1}'::jsonb, 2, 0) as first_save;
select public.save_user_data('{"a":2}'::jsonb, 2, 1) as second_save;
select public.save_user_data('{"a":3}'::jsonb, 2, 1) as stale_save_conflict;
select public.save_user_data('{"a":9}'::jsonb, 2, 0) as insert_again_conflict;
-- user B
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select count(*) as b_sees_rows from public.user_data;
select count(*) as b_sees_profiles from public.profiles;
update public.user_data set data='{"hacked":1}' where user_id='11111111-1111-1111-1111-111111111111';
delete from public.user_data;
\set ON_ERROR_STOP 0
insert into public.user_data(user_id,data,schema_version) values ('11111111-1111-1111-1111-111111111111','{}',2);
update public.profiles set display_name='x' where id='11111111-1111-1111-1111-111111111111';
-- anon
reset role; set role anon;
select count(*) from public.user_data;
select public.save_user_data('{}'::jsonb,2,0);
select public.delete_my_account();
reset role;
select user_id, data, revision from public.user_data;
-- A deletes account
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select public.delete_my_account();
reset role;
select count(*) users_left from auth.users; select count(*) data_left from public.user_data; select count(*) profiles_left from public.profiles;
