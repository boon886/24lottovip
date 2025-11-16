// Load environment variables
require('dotenv').config();

const express = require("express");
const moment = require("moment-timezone");
const { reset } = require("nodemon");
const axios = require("axios");

// Import configurations และ middleware
const connectDB = require('./config/database');
const corsMiddleware = require('./middleware/cors');

// Import routes
const lotteryRoutes = require('./routes/lotteryRoutes');
const lotteryGroupRoutes = require('./routes/lotteryGroupRoutes');
const userRoutes = require('./routes/userRoutes');
const betRoutes = require('./routes/betRoutes');
const resultRoutes = require('./routes/resultRoutes');
const adminRoutes = require('./routes/adminRoutes');
const cronRoutes = require('./routes/cronRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const authRoutes = require('./routes/authRoutes');
const payrateRoutes = require('./routes/payrateRoutes');
const memberRoutes = require('./routes/memberRoutes');
const chatMessagesRoutes = require('./routes/chatMessagesRoutes');

// Import legacy schemas (ยังคงใช้ schema.js สำหรับส่วนที่ยังไม่ได้แปลง)
const schemas = require("./schema");
const { Types } = require("mongoose");
const mongoose = require("mongoose");

// เชื่อมต่อ MongoDB
connectDB();

// Import และเริ่มต้น Cron Jobs
const { initializeCronJobs } = require('./cronInit');

const app = express();

// Middleware
app.use(corsMiddleware);

// Body parsing middleware - ต้องอยู่ก่อน routes
// เพิ่ม limit และ extended: true สำหรับรองรับข้อมูลขนาดใหญ่
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Debug middleware - log request details
app.use((req, res, next) => {
  if (req.path === '/api/auth/login') {
    console.log('📥 Request details:');
    console.log('Method:', req.method);
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Body received:', req.body);
    console.log('Raw body keys:', Object.keys(req.body || {}));
  }
  next();
});

// Additional CORS headers for all responses
app.use((req, res, next) => {
  // Add CORS headers to all responses
  const origin = req.headers.origin;
  const allowedOrigins = [
    'https://lotto.mglotto.com',
    'https://mglotto.com',
    'https://admin.mglotto.com',
    'https://api.ultra7.uk',
    'https://auto.ultra7.uk',
    'https://www.auto.ultra7.uk',
    'http://localhost:4002',
    'http://localhost:3000',
    'http://localhost:4001',
    'http://localhost:4000'
  ];
  
  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }
  
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma");
  
  next();
});

// Legacy models (สำหรับส่วนที่ยังไม่ได้แปลง)
const Lotto_period_bet = mongoose.model(
  "lotto_period_bets",
  schemas.lotto_period_betSchema
);

// API Routes (MVC structure)
app.use('/api/lottery', lotteryRoutes);
app.use('/api/lottery-groups', lotteryGroupRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bets', betRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cron', cronRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/payrate', payrateRoutes);
app.use('/api/member', memberRoutes);
app.use('/api/chat-messages', chatMessagesRoutes);

// Legacy routes (backward compatibility) - จะค่อยๆ ย้ายไปใช้ MVC
// Route เดิมที่ใช้งานอยู่ ให้ redirect ไปใช้ API ใหม่
app.get("/lottodialy1", (req, res) => {
  // Redirect ไปใช้ API ใหม่
  res.redirect(301, '/api/lottery/periods');
});

app.get("/lottodialy", (req, res) => {
  res.redirect(301, '/api/lottery/legacy');
});

app.get("/lottotoday", (req, res) => {
  res.redirect(301, '/api/lottery/today');
});

app.get("/getlotto/:id", (req, res) => {
  res.redirect(301, `/api/lottery/${req.params.id}`);
});

app.get("/getuser/:id", (req, res) => {
  res.redirect(301, `/api/users/${req.params.id}`);
});

app.get("/updateuser/:id", (req, res) => {
  res.redirect(301, `/api/users/${req.params.id}`);
});

app.get("/startlotto", (req, res) => {
  res.redirect(301, '/api/admin/startlotto');
});

app.get("/getsiamapi", (req, res) => {
  res.redirect(301, '/api/admin/siamapi');
});

app.get("/getsiamlimit", (req, res) => {
  res.redirect(301, '/api/admin/siamlimit');
});

app.get("/getmember", (req, res) => {
  res.redirect(301, '/api/admin/members');
});

app.get("/getupline", (req, res) => {
  res.redirect(301, '/api/admin/upline');
});

app.post("/savedata", (req, res) => {
  res.redirect(307, '/api/bets');
});

app.get("/getbalance", (req, res) => {
  res.redirect(301, '/api/bets/balance');
});

app.get("/getlottobill", (req, res) => {
  res.redirect(301, '/api/bets/bills');
});

app.get("/getlottodialy", (req, res) => {
  res.redirect(301, '/api/lottery/periods/daily');
});

app.get("/inputaward", (req, res) => {
  res.redirect(301, '/api/results/input');
});

app.get("/test", (req, res) => {
  res.redirect(301, '/api/admin/test');
});

app.get("/resetaward", (req, res) => {
  res.redirect(301, '/api/results/reset');
});

app.get("/updateresult", (req, res) => {
  res.redirect(301, '/api/results/update');
});

app.get("/getlottoresult", (req, res) => {
  res.redirect(301, '/api/results/');
});

app.get("/getlistlottodialy", (req, res) => {
  res.redirect(301, '/api/admin/lottery/periods/list');
});

app.get("/getlistlottobill", (req, res) => {
  res.redirect(301, '/api/bets/bills/list');
});

app.get("/timezone", (req, res) => {
  res.redirect(301, '/api/admin/timezone');
});

app.get("/getidldbyidty", (req, res) => {
  res.redirect(301, '/api/lottery/lookup/');
});

// Health check
app.get("/hello", (req, res) => {
  console.log("hello");
  res.send("Hello World!");
});

// เริ่มต้น Server
const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`Backend backend.mglotto.com Server is running on port ${PORT}`);
  console.log(`Health check available at: http://localhost:${PORT}/hello`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);

  // เริ่มต้น Cron Jobs หลังจาก server เริ่มทำงาน
  // initializeCronJobs(); // ปิด Backend cronjob เพื่อหลีกเลี่ยงการทำงานซ้ำซ้อนกับ Admin cronjob
});

module.exports = app;
