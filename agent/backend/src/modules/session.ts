import RedisStore from "connect-redis"
import session from "express-session"
import consola from "consola"
import redisClient from './redis'

export default function () {
  const baseOptions: session.SessionOptions = {
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET || "keyboard cat",
    name: 'mglotto.id',
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    },
    rolling: true,
    unset: 'destroy',
  }

  if (redisClient) {
    const store = new RedisStore({
      // @ts-expect-error redis v4 type mismatch in connect-redis
      client: redisClient,
      prefix: "session:",
      ttl: 24 * 60 * 60,
    })
    return session({ ...baseOptions, store })
  }

  consola.warn('Session: Using MemoryStore (Redis disabled)')
  return session(baseOptions)
}
