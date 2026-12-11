\set ON_ERROR_STOP off
\pset pager off
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('test.uid', true), '')::uuid $$;

\echo ''
\echo '--- as ANON ---'
set role anon;
\echo '[1] anon sees published content (expect 61):'
select count(*) from public.content;
\echo '[2] anon writes content (expect DENIED):'
insert into public.content (collection,slug) values ('services','hacked');
\echo '[3] anon submits a lead (expect SUCCESS):'
insert into public.leads (kind,name,email,message) values ('quote','Test','t@example.com','hi');
\echo '[4] anon reads leads back (expect 0):'
select count(*) from public.leads;
\echo '[5] anon forges status=won (expect CHECK violation):'
insert into public.leads (kind,status) values ('quote','won');
\echo '[6] anon posts a comment (expect SUCCESS):'
insert into public.comments (post_slug,name,body,status) values ('x','Bob','hello','pending');
\echo '[7] anon reads approved comments (expect 0 - none approved yet):'
select count(*) from public.comments;
\echo '[8] anon reads profiles (expect 0):'
select count(*) from public.profiles;
\echo '[9] anon reads audit_log (expect DENIED):'
select count(*) from public.audit_log;
\echo '[10] anon calls reporting RPC (expect DENIED):'
select public.dashboard_overview();

reset role;
\echo ''
\echo '--- as EDITOR ---'
insert into auth.users (id,email) values ('11111111-1111-1111-1111-111111111111','editor@etax.test') on conflict do nothing;
update public.profiles set role='editor' where id='11111111-1111-1111-1111-111111111111';
set role authenticated;
select set_config('test.uid','11111111-1111-1111-1111-111111111111',false) \gset
\echo '[11] editor flags:'
select public.is_staff() as is_staff, public.is_admin() as is_admin;
\echo '[12] editor creates content (expect SUCCESS):'
insert into public.content (collection,slug,title) values ('services','editor-made','by editor');
\echo '[13] editor reads leads (expect 1):'
select count(*) from public.leads;
\echo '[14] editor updates a lead status (expect UPDATE 1):'
update public.leads set status='contacted' where kind='quote';
\echo '[15] editor approves the comment (expect UPDATE 1):'
update public.comments set status='approved' where post_slug='x';
\echo '[16] editor calls reporting RPC (expect json):'
select public.dashboard_overview() is not null as rpc_ok;
\echo '[17] editor promotes self to admin (expect "only admins may change roles"):'
select public.set_user_role('editor@etax.test','admin');
\echo '[18] editor reads audit_log (expect allowed):'
select count(*) from public.audit_log;
reset role;

\echo ''
\echo '--- as ADMIN ---'
insert into auth.users (id,email) values ('22222222-2222-2222-2222-222222222222','boss@etax.test') on conflict do nothing;
update public.profiles set role='admin' where id='22222222-2222-2222-2222-222222222222';
set role authenticated;
select set_config('test.uid','22222222-2222-2222-2222-222222222222',false) \gset
\echo '[19] admin promotes editor (expect success message):'
select public.set_user_role('editor@etax.test','editor');
\echo '[20] admin deletes content (expect DELETE 2):'
delete from public.content where collection='services' and slug in ('hacked','editor-made');
reset role;

\echo ''
\echo '--- back as ANON: did approved comments become visible? ---'
update public.comments set status='approved' where post_slug='x';
set role anon;
\echo '[21] anon now sees the approved comment (expect 1):'
select count(*) from public.comments;
\echo '[22] anon sees the submitted lead row count (expect 0):'
select count(*) from public.leads;
reset role;

\echo ''
\echo '--- trigger: first account becomes admin, later ones do not ---'
reset role;
-- Simulate Supabase's auth.users insert (which fires handle_new_user)
insert into auth.users (id, email) values ('33333333-3333-3333-3333-333333333333','first@owner.test');
\echo '[23] first-ever account role (expect admin):'
select role from public.profiles where email='first@owner.test';
insert into auth.users (id, email) values ('44444444-4444-4444-4444-444444444444','second@staff.test');
\echo '[24] second account role (expect viewer):'
select role from public.profiles where email='second@staff.test';
