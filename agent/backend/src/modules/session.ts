import RedisStore from "connect-redis"
import session from "express-session"
import redisClient from './redis'

// Initialize store.
const redisStore = new RedisStore({
  client: redisClient,
  prefix: "session:",
  ttl: 24 * 60 * 60, // 24 hours in seconds
})

export default function () {
  return session({
    store: redisStore,
    resave: false, // required: force lightweight session keep alive (touch)
    saveUninitialized: false, // recommended: only save session when data exists
    secret: process.env.SESSION_SECRET || "keyboard cat",
    name: 'mglotto.id',
    cookie: {
      secure: process.env.NODE_ENV === 'production', // true in production
      httpOnly: true, // Prevent XSS attacks
      maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
      sameSite: 'lax', // Protect against CSRF
    },
    rolling: true, // Refresh session on every request
    unset: 'destroy', // Destroy session when unset
  })
}
