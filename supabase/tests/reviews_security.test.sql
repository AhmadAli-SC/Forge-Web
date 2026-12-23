begin;

select plan(10);
select set_config('request.jwt.claim.role', 'anon', true);
set local role anon;

select set_config(
  'test.submitted_review_id',
  public.submit_review(
    'Test Client',
    'test-' || gen_random_uuid()::text || '@example.test',
    'Starter',
    'I chose this studio for clear communication.',
    'The process was clear and the finished website works well.',
    4.5,
    true,
    'pending/123e4567-e89b-12d3-a456-426614174000.jpg',
    399,
    'USD',
    false,
    true,
    '',
    true
  )::text,
  true
);

select throws_ok(
  $$select public.submit_review(
    'Test Client',
    'invalid-rating@example.test',
    'Starter',
    'I chose this studio for clear communication.',
    'The process was clear and the finished website works well.',
    4.25,
    true
  )$$,
  '22023',
  'Rating must be a value from 1 to 5 in half-star increments.',
  'Rejects ratings that are not half-star increments'
);

select throws_ok(
  $$update public.reviews
    set moderation_status = 'approved', verified = true
    where id = current_setting('test.submitted_review_id')::uuid$$,
  '42501',
  'permission denied for table reviews',
  'Anonymous visitors cannot approve or verify reviews'
);

select throws_ok(
  $$select email from private.review_contacts$$,
  '42501',
  'permission denied for table review_contacts',
  'Anonymous visitors cannot read private review emails'
);

select is(
  (select count(id) from public.reviews),
  0::bigint,
  'Pending reviews are not visible to anonymous visitors'
);
select is(
  private.can_upload_pending_review_photo('pending/123e4567-e89b-12d3-a456-426614174000.jpg'),
  true,
  'A reserved photo path is eligible for upload while its review is pending'
);
select is(
  private.can_upload_pending_review_photo('pending/123e4567-e89b-12d3-a456-426614174001.jpg'),
  false,
  'An unreserved photo path cannot be uploaded'
);

reset role;

select is(
  (select moderation_status from public.reviews where id = current_setting('test.submitted_review_id')::uuid),
  'pending',
  'New reviews start pending'
);
select is(
  (select verified from public.reviews where id = current_setting('test.submitted_review_id')::uuid),
  false,
  'New reviews start unverified'
);
select is(
  (select received_discount from public.reviews where id = current_setting('test.submitted_review_id')::uuid),
  false,
  'A claimed discount is not a public discount label'
);
select is(
  (select amount from public.reviews where id = current_setting('test.submitted_review_id')::uuid),
  null::numeric,
  'Unshared project amounts are not stored in public review fields'
);

select * from finish();
rollback;
