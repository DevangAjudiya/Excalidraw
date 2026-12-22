
import { createClient,type RedisClientType } from "redis";

const redisUrl = process.env.REDIS_URL;

console.log(redisUrl);
export const redisPublisher = createClient({
  url: redisUrl,
});

export const redisSubscriber : RedisClientType = redisPublisher.duplicate();

redisPublisher.on("error", (err) => {
  console.error("Redis Publisher Error:", err);
});

redisSubscriber.on("error", (err) => {
  console.error("Redis Subscriber Error:", err);
});

export async function connectRedis() {
  await Promise.all([
    redisPublisher.connect(),
    redisSubscriber.connect(),
  ]);

  console.log("Redis connected");
}
