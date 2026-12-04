import os, asyncio
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv; load_dotenv('/app/backend/.env')
from motor.motor_asyncio import AsyncIOMotorClient
async def m():
    db = AsyncIOMotorClient(os.environ['MONGO_URL'])[os.environ['DB_NAME']]
    now = datetime.now(timezone.utc)
    await db.users.update_one({'user_id': 'user_free_test'}, {'$set': {'user_id': 'user_free_test', 'email': 'free.tester@example.com', 'name': 'Free Tester', 'subscription_tier': 'free', 'movies_count': 0, 'created_at': now}}, upsert=True)
    await db.user_sessions.update_one({'session_token': 'test_free_session_token'}, {'$set': {'session_token': 'test_free_session_token', 'user_id': 'user_free_test', 'created_at': now, 'expires_at': now + timedelta(days=365)}}, upsert=True)
    print('ok')
asyncio.run(m())
