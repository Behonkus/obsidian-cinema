import os,asyncio
from dotenv import load_dotenv; load_dotenv('/app/backend/.env')
from motor.motor_asyncio import AsyncIOMotorClient
db=AsyncIOMotorClient(os.environ['MONGO_URL'])[os.environ['DB_NAME']]
async def m():
  await db.users.update_one({"user_id":"user_paid_nolic"},{"$set":{"user_id":"user_paid_nolic","email":"delivered@resend.dev","name":"Paid NoLicense","subscription_tier":"pro","created_at":"2026-12-28T10:00:00+00:00"}},upsert=True)
  await db.license_keys.delete_many({"user_id":"user_paid_nolic"})
  await db.usage_tracking.update_one({"machine_id":"test-machine-second"},{"$set":{"machine_id":"test-machine-second","license_key":"TEST-REVOKE-0001","is_pro":True,"first_seen":"2026-12-28T10:00:00+00:00","last_seen":"2026-12-28T10:00:00+00:00","version":"1.7.10","movie_count":10}},upsert=True)
  await db.license_keys.update_one({"license_key":"TEST-REVOKE-0001"},{"$set":{"activated_machine_id":"test-machine-abc"}})
asyncio.run(m())
