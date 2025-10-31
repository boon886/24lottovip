import consola from "consola"
import { createClient, RedisClientType } from "redis"

const isRedisDisabled = String(process.env.REDIS_DISABLE || '').toLowerCase() === 'true'
const redisURL = process.env.REDIS_URL

let redisClient: RedisClientType | null = null

if (!isRedisDisabled && redisURL) {
  redisClient = createClient({
    url: redisURL,
    socket: {
      timeout: 10000,
      reconnectStrategy(retries) {
        const next = Math.min(retries * 500, 30000)
        consola.fail(`Redis: Connect failed, retry in ${(next / 1000)} sec....`)
        return next
      }
    },
  })
  redisClient.on('connect', () => {
    consola.success('Redis: Connected')
  })

  redisClient.on('error', (error: any) => {
    if (error.code === 'ECONNREFUSED') return
    consola.error(`Redis: client error ->`, error)
  })

  // Fire and forget connect
  void redisClient.connect()
} else {
  consola.warn('Redis: disabled (set REDIS_DISABLE=true or missing REDIS_URL)')
}

export default redisClient as unknown as RedisClientType

export async function close() {
  if (redisClient) {
    await redisClient.disconnect()
  }
}
