import os, asyncio
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv('/app/backend/.env')


async def main():
    db = AsyncIOMotorClient(os.environ['MONGO_URL'])[os.environ['DB_NAME']]
    n = datetime.now(timezone.utc)
    await db.users.update_one({"user_id": "user_mover"}, {"$set": {"user_id": "user_mover", "email": "mover@example.com", "name": "Mia Mover", "subscription_tier": "pro", "created_at": "2026-11-01T00:00:00+00:00"}}, upsert=True)
    await db.license_keys.update_one({"license_key": "TEST-MOVE-0001"}, {"$set": {"license_key": "TEST-MOVE-0001", "user_id": "user_mover", "email": "mover@example.com", "is_active": True, "activated_machine_id": "MACHINE-OLD-AAAA1111", "created_at": "2026-11-01T00:00:00+00:00"}, "$unset": {"retired_machines": ""}}, upsert=True)
    await db.payment_transactions.update_one({"transaction_id": "txn_mover"}, {"$set": {"transaction_id": "txn_mover", "user_id": "user_mover", "session_id": "cs_test_mover", "amount": 1999, "currency": "usd", "payment_status": "paid", "created_at": "2026-11-01T00:00:00+00:00"}}, upsert=True)
    await db.admin_notes.delete_one({"email": "mover@example.com"})
    for mid, ls in [("MACHINE-OLD-AAAA1111", n - timedelta(days=3)), ("MACHINE-NEW-BBBB2222", n)]:
        await db.usage_tracking.update_one({"machine_id": mid}, {"$set": {"machine_id": mid, "license_key": "TEST-MOVE-0001", "is_pro": True, "version": "1.7.10", "movie_count": 1200, "session_count": 4, "first_seen": (n - timedelta(days=30)).isoformat(), "last_seen": ls.isoformat()}}, upsert=True)
    await db.usage_tracking.update_one({"machine_id": "MACHINE-QUIET-CCCC"}, {"$set": {"machine_id": "MACHINE-QUIET-CCCC", "license_key": None, "is_pro": False, "version": "1.6.9", "movie_count": 40, "session_count": 2, "first_seen": (n - timedelta(days=200)).isoformat(), "last_seen": (n - timedelta(days=120)).isoformat()}}, upsert=True)
    await db.user_sessions.update_one({"session_token": "test_mover_session_token"}, {"$set": {"session_token": "test_mover_session_token", "user_id": "user_mover", "created_at": n, "expires_at": n + timedelta(days=365)}}, upsert=True)
    await db.license_keys.update_one({"license_key": "TEST-MOVE-0001"}, {"$unset": {"last_self_move_at": ""}})
    print("seeded")

asyncio.run(main())
