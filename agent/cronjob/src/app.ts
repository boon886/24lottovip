import 'dotenv/config'
import './modules/sentry'

import consola from 'consola'
import * as mongo from './modules/database'
import * as redis from './modules/redis'
import * as cronController from './controller/lottoController'
import LottoPeriod from './models/lottoPeriod'

const now = new Date()

async function main() {
  await Promise.all([
    mongo.connectDB(),
    redis.connect(),
  ])

  consola.info('Now:', now.toLocaleString(undefined, { timeZone: 'Asia/Bangkok' }))
  await cronController.startAll()
}

process.on('SIGTERM', async () => {
  await cronController.stopAll()
  consola.warn('Exited.')

  await Promise.all([
    redis.close(),
    mongo.disconnectDB(),
  ])

  process.exit(0)
})

process.on('SIGINT', async () => {
  await cronController.stopAll()
  consola.warn('Exited.')

  await Promise.all([
    redis.close(),
    mongo.disconnectDB(),
  ])

  process.exit(0)
})

main()
