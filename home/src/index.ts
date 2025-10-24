import "dotenv/config"
import "./env-config"
import "express-async-errors"
import express, { Request, Response, NextFunction } from "express"
import path from "path"
import multer from "multer"
import cors from "cors"
import session from "express-session"
import connectRedis from "connect-redis"
import { redis } from "./redis"
import bodyParser from "body-parser"
import { MongoClient } from "mongodb"
import { ZodError } from "zod"
import { ThaibulkSMS } from "./modules/thaibulksms"
import { sessionMiddleware } from "./middleware"
import apiRoutes from './routes'
import { app, httpServer, io } from './server'
import { connectDB, disconnectDB } from "./modules/database"
import { Lotto, serializeLottos } from "./model/lotto"
import { LottoPeriod, serializeLottoPeriods } from "./model/lottoPeriod"

const expressSessionMiddleware = session({
  secret: process.env.SESSION_SECRET_KEY as string,
  resave: false,
  saveUninitialized: true,
  store: new connectRedis({
    client: redis,
  }),
  cookie: {
    secure: process.env.COOKIE_SECURE === 'true',
    httpOnly: process.env.COOKIE_HTTP_ONLY === 'true',
    maxAge: parseInt(process.env.COOKIE_MAX_AGE || '15552000000'),
    sameSite: process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none',
  },
})

console.log('DATABASE_URL======>', process.env.DATABASE_URL);
app.locals.database = new MongoClient(process.env.DATABASE_URL as string)
app.locals.sms = new ThaibulkSMS(
  process.env.THAIBULKSMS_API_KEY as string,
  process.env.THAIBULKSMS_API_SECRET as string,
  process.env.THAIBULKSMS_SENDER as string
)

app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    preflightContinue: false,
    optionsSuccessStatus: 200
  })
)

app.set("trust proxy", 1)
app.set('x-powered-by', false)
app.use(express.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(multer().none())
app.use(expressSessionMiddleware)

app.use("/assets", express.static(path.resolve(__dirname, "public", "assets")))
app.use("/build", express.static(path.resolve(__dirname, "public", "build")))
app.use("/js", express.static(path.resolve(__dirname, "public", "js")))
app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))
app.use(apiRoutes)

app.get("/", sessionMiddleware(), async ({ session }: { session: any }, res: Response) => {
  try {
    console.log('=== Debug: Fetching lottos and lotto periods ===')
    
    // ดึงข้อมูลหวยทั้งหมด (เหมือนกับหน้า ajax)
    const lottos = await Lotto.find({ enabled: true }).sort({ sortOrder: 1 }).exec()
    const serializedLottos = await serializeLottos(lottos)
    console.log('Lottos count:', serializedLottos?.length || 0)
    
    // ลองดึงข้อมูลหวยที่เปิดในวันนี้จากฐานข้อมูล
    let todayPeriods = await (LottoPeriod as any).getTodayPeriods()
    console.log('Today periods count:', todayPeriods?.length || 0)
    
    // ถ้าไม่มีข้อมูลของวันนี้ ให้ลองดึงข้อมูลทั้งหมด (สำหรับ debug)
    if (!todayPeriods || todayPeriods.length === 0) {
      console.log('No today periods found, trying to get all periods...')
      todayPeriods = await (LottoPeriod as any).getAllPeriods()
      console.log('All periods count:', todayPeriods?.length || 0)
    }
    
    console.log('Raw periods sample:', JSON.stringify(todayPeriods?.slice(0, 2), null, 2))
    
    const serializedPeriods = await serializeLottoPeriods(todayPeriods || [])
    console.log('Serialized periods count:', serializedPeriods?.length || 0)
    console.log('Serialized periods sample:', JSON.stringify(serializedPeriods?.slice(0, 1), null, 2))
    
    res.render("home", { 
      user: session.user, 
      time: Date.now(),
      lottos: serializedLottos,        // เพิ่มข้อมูล lottos 
      lottoPeriods: serializedPeriods
    })
  } catch (error) {
    console.error('Error fetching lottos and lotto periods:', error)
    console.error('Full error stack:', error)
    res.render("home", { 
      user: session.user, 
      time: Date.now(),
      lottos: [],                     // เพิ่ม fallback
      lottoPeriods: []
    })
  }
})

app.get("/%E0%B8%AB%E0%B8%A7%E0%B8%A2", sessionMiddleware(), async ({ session }: { session: any }, res: Response) => {
  try {
    // ดึงข้อมูลหวยจากฐานข้อมูล
    const lottos = await Lotto.find({ enabled: true }).sort({ sortOrder: 1 }).exec()
    const serializedLottos = await serializeLottos(lottos)
    
    res.render("หวย", { 
      user: session.user, 
      time: Date.now(),
      lottos: serializedLottos
    })
  } catch (error) {
    console.error('Error fetching lottos:', error)
    res.render("หวย", { 
      user: session.user, 
      time: Date.now(),
      lottos: []
    })
  }
})

app.get("/_ajax_/%E0%B8%AB%E0%B8%A7%E0%B8%A2", sessionMiddleware(), async ({ session }: { session: any }, res: Response) => {
  try {
    // ดึงข้อมูลหวยจากฐานข้อมูล
    const lottos = await Lotto.find({ enabled: true }).sort({ sortOrder: 1 }).exec()
    const serializedLottos = await serializeLottos(lottos)
    
    res.render("_ajax_/หวย", { 
      user: session.user, 
      time: Date.now(),
      lottos: serializedLottos
    })
  } catch (error) {
    console.error('Error fetching lottos:', error)
    res.render("_ajax_/หวย", { 
      user: session.user, 
      time: Date.now(),
      lottos: []
    })
  }
})

app.post("/%E0%B8%AB%E0%B8%A7%E0%B8%A2", sessionMiddleware(), async ({ session }: { session: any }, res: Response) => {
  try {
    // ดึงข้อมูลหวยจากฐานข้อมูล
    const lottos = await Lotto.find({ enabled: true }).sort({ sortOrder: 1 }).exec()
    const serializedLottos = await serializeLottos(lottos)
    
    res.render("_ajax_/หวย", { 
      user: session.user, 
      time: Date.now(),
      lottos: serializedLottos
    })
  } catch (error) {
    console.error('Error fetching lottos:', error)
    res.render("_ajax_/หวย", { 
      user: session.user, 
      time: Date.now(),
      lottos: []
    })
  }
})

app.get("/_ajax_/v3/register/entry", (req: Request, res: Response) =>
  res.render("auth/register")
)

app.get('/_ajax_/inbox-user/badge-info', ({ session }: { session: any }, res: Response) => {
 res.send(`
  <a href="#notificationCenter" class="-link-wrapper -shake"
  data-toggle="modal" data-target="#notificationCenterModal">
    <div class="-img-wrapper">
      <img  alt="Notification bell image png" class="-img" width="40" height="40" src="https://asset.cloudigame.co/build/admin/img/wt_theme/ezs/notification-ic-bell.png">
    </div>
    <div class="x-notification-badge-container">
      <span class="-text">5</span>
    </div>
  </a>`
  ) 
})

app.post('/promotion/:id/apply', ({ session, params }: { session: any, params: { id: string } }, res: Response) => {
  res.json({
    has_customer: true,
    promotion: 'EZ Lotto ต้อนรับคอหวย',
    promotion_active_html: '<div class=\"py-3\">\n                    <div class=\"text-center\">\n                <span>รับโปรโมชั่น : <b class=\"-detail\">EZ Lotto ต้อนรับคอหวย</b></span>\n            </div>\n            <div data-ajax-calculate-deposit=\"/account/_ajax_/deposit-calculate?promotion=109\"></div>\n        \n        <div class=\"js-turnover -turnover-wrapper d-none text-center\">\n            Turnover :  <span>0</span>\n        </div>\n    </div>\n',
    type: 'deposit',
  })
})

app.post('/promotion-active/cancel', ({ session, params }: { session: any, params: { id: string } }, res: Response) => {
  res.status(200).end()
})

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ZodError) {
    const children: Record<string, { errors: string[] }> = {}
    for (const issues of err.issues) {
      children[issues.path[0]] = {
        errors: [issues.message],
      }
    }

    res.status(400).json({
      children: {
        ...children,
        termAndCondition: [],
      },
    })
    return
  }

  console.error(err)
  res.sendStatus(500)
})

httpServer.listen(process.env.PORT || 4002, async () => {
  console.log("🚀 Starting MG Lotto Server...")
  console.log(`📦 NODE_ENV: ${process.env.NODE_ENV || 'undefined (defaults to development)'}`)
  console.log(`🎯 Mode: ${process.env.NODE_ENV === 'production' ? 'Production' : 'Development'}`)
  console.log(`🌐 Server running on port: ${4002}`)
  console.log("Connecting to database....")
  await Promise.all([
    app.locals.database.connect().then(() => {
      console.log("Connected")
    }),
    connectDB(),
  ])
  console.log(`Started listen :${process.env.PORT || 4002}`)
})

process.on("SIGTERM", () => {
  console.log("Closing HTTP server....")
  Promise.all([
    io.sockets.disconnectSockets(true),
    disconnectDB(), 
  ]).then(() => {
    httpServer.close(() => {
      console.log("Closed HTTP. Bye 👋")
      process.exit(0)
    })
  })
})

io.engine.use(expressSessionMiddleware)
io.use((socket, next) => {
  try {
    const session = (socket.request as any).session
    const token = socket.handshake.auth.token
    if (!token) {
      return next(new Error("Unauthorized"))
    }

    const id = atob(token)

    if (session.user.id === id) {
      return next()
    } else {
      return next(new Error("Unauthorized"))
    }
  } catch (e) {
    console.error(e)
    return next(new Error("Server Error"))
  }
})

io.on("connection", (socket) => {
  const session = (socket.request as any).session
  socket.join(`user/notify/${session.user.id}`)
})