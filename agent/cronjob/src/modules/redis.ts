import consola from "consola"
import { createClient } from "redis"

const redisURL = process.env.REDIS_URL || 'redis://localhost:6379'

// Initialize client.
const redisClient = createClient({
  url: redisURL,
  socket: {
    timeout: 10000,
    reconnectStrategy(retries) {
      if (retries > 20) {
        consola.error("Too many attempts to reconnect. Redis connection was terminated");
        return new Error("Too many retries.");
      } else {
        return retries * 500
      }
    }
  },
})

redisClient.on('error', error => {
  consola.error(`Redis: client error ->`, error)
})

export default redisClient

export async function connect() {
  try {
    await redisClient.connect()
    consola.success('Redis: Connected')
  } catch (e) {
    consola.error('Redis: client error ->', e)
  }
}

export async function close() {
  await redisClient.disconnect()
}
