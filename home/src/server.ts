import express from "express"
import { createServer } from "http"
import { Server } from "socket.io"
import { createAdapter } from "@socket.io/redis-adapter"
import { redis } from "./redis"

const pubClient = redis.duplicate()
const subClient = redis.duplicate()

export const app = express()
export const httpServer = createServer(app)
export const io = new Server(httpServer, {
  adapter: createAdapter(pubClient, subClient),
  path: '/real-time',
})

app.locals.io = io
app.set('socket.io', io)
