import consola from "consola"
import { createClient } from "redis"
// import * as utils from 'util'

const redisURL = process.env.REDIS_URL || 'redis://localhost:6379'

// Initialize client.
const redisClient = createClient({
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

redisClient.on('error', error => {
  if (error.code === 'ECONNREFUSED') return
  consola.error(`Redis: client error ->`, error)
  // utils.inspect(error, true, null, true)
})

redisClient.connect()

export default redisClient

export async function close() {
  await redisClient.disconnect()
}
