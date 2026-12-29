# Test Credentials (preview only)

## Admin (web, Emergent Google auth — use session token directly)
- Admin email: billrules@gmail.com (ADMIN_EMAIL hardcoded in backend/server.py)
- Preview session token: `test_admin_session_token` (expiry extended to 2027-12 in preview DB)
  - Cookie: `session_token=test_admin_session_token` (secure, httpOnly, path=/), or header `Authorization: Bearer test_admin_session_token`
- Admin panel: `/admin` (tabs: Overview, Users, Licenses, Usage, Gift Key, Banners)

## Test data seeded in preview DB
- License keys: TEST-REVOKE-0001, TEST-DELETE-0002 (email tester@example.com)
- Gift key created via /api/admin/licenses/gift for giftee@example.com
- usage_tracking record machine_id=test-machine-abc linked to TEST-REVOKE-0001

## Free web user (preview)
- Session token: `test_free_session_token` (user_id user_free_test, free.tester@example.com, tier free). Re-seed: `python3 /app/memory/seed_free_user.py`

## Missing-licence test data
- Re-seed: `python3 /app/memory/seed_missing_license.py` (Pro user user_paid_nolic / delivered@resend.dev with no licence; usage row test-machine-second using TEST-REVOKE-0001)

## Admin tools test data
- Re-seed: python3 /app/memory/seed_admin_tools.py (Mia Mover mover@example.com, key TEST-MOVE-0001 registered to MACHINE-OLD-AAAA1111, also used on MACHINE-NEW-BBBB2222; anonymous MACHINE-QUIET-CCCC last seen 120 days ago)
- Website buyer test session: `test_mover_session_token` (user_mover, mover@example.com, Pro, key TEST-MOVE-0001). Re-seed resets move + 7-day cooldown.
