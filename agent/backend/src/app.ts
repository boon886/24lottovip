import 'dotenv/config'
import 'express-async-errors'

import consola from 'consola'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { connectDB } from './modules/database'
import session from './modules/session'
import sessionRefreshMiddleware from './middleware/session-refresh'
import { getPort } from "get-port-please"
import routes from './route'
import path from 'path'
import fs from 'fs'
import * as redis from './modules/redis'
import { callbackWrapper } from './utils'

async function main() {
  connectDB()

  const availablePort = await getPort({
    port: 4000,
    portRange: [4000, 4100],
  })
  const app = express()
  app.set('port', availablePort)
  app.disable('x-powered-by')

  // Plugin registering
  app.use(morgan('tiny'))
  // Trust reverse proxy (needed for Secure cookies behind TLS terminators like Nginx)
  app.set('trust proxy', 1)
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true, // Important for session cookies
  }))
  app.use(session())
  // app.use(sessionRefreshMiddleware) // Add session refresh middleware
  app.use(express.json())

  // Routes registering
  routes(app)

  // Serve static frontend
  if (fs.existsSync(path.join(__dirname, 'public'))) {
    app.use(express.static(path.join(__dirname, 'public')))
  } else if (fs.existsSync(path.join(__dirname, '..', 'public'))) {
    app.use(express.static(path.join(__dirname, '..', 'public')))
  }

  // Error handler middleware (ต้องอยู่หลัง routes ทั้งหมด)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    consola.error('❌ Error:', err)
    
    // Log stack trace ใน development mode
    if (process.env.NODE_ENV !== 'production') {
      console.error('Stack trace:', err.stack)
    }

    // ส่ง error response ที่เหมาะสม
    res.status(err.status || 500).json({
      error: {
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
      }
    }).end()
  })

  // Listen to port
  const server = app.listen(app.get('port'), () => {
    consola.info('Listen on port ::' + app.get('port'))
  })

  process.on('SIGTERM', async () => {
    consola.warn('Closing HTTP server...')

    await Promise.all([
      redis.close(),
      callbackWrapper(server.close),
    ])

    consola.warn('Exited.')
    process.exit(0)
  })

  process.on('SIGINT', async () => {
    consola.warn('Closing HTTP server...')

    await Promise.all([
      redis.close(),
      callbackWrapper(server.close),
    ])

    consola.warn('Exited.')
    process.exit(0)
  })
}

main()
