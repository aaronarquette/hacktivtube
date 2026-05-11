const Redis = require('ioredis')
const redis = new Redis(process.env.REDIS_URI);

redis.on("connect", async () => {
  console.log('Clearing Redis cache');
  await redis.flushall()
  console.log(":white_check_mark: Redis connected");
});

redis.on("error", (err) => {
  console.log(":x: Redis error:", err.message);
});

module.exports = redis;