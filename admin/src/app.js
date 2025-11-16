const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const session = require('express-session');
require('dotenv').config();

const connectDB = require('./config/db');
const { requireAuth } = require('./middleware/auth');

// Import cronjob scheduler
const { startCronJobs } = require('../cronjob/lottery-scheduler');

// Import routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const dailyLotteryRoutes = require('./routes/daily-lottery');
const lotteryManagementRoutes = require('./routes/lottery-management');
const usersRoutes = require('./routes/users');
const chatMessagesRoutes = require('./routes/chat-messages');
const indexRoutes = require('./routes/index');

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com", "https://code.jquery.com", "https://static.cloudflareinsights.com", "*.kaspersky-labs.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://fonts.gstatic.com", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:", "https://storage.googleapis.com"],
      connectSrc: ["'self'", process.env.API_BASE_URL || "http://localhost:4001", "http://localhost:*", "https://static.cloudflareinsights.com", "*.kaspersky-labs.com", "wss://gc.kis.v2.scr.kaspersky-labs.com"],
      fontSrc: ["'self'", "https://fonts.googleapis.com", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// Body parsing middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Cookie parser
app.use(cookieParser());

// Session middleware
app.use(session({
  secret: process.env.JWT_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', './src/views');

// Static files
app.use('/public', express.static('public'));

// Routes
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/daily-lottery', dailyLotteryRoutes);
app.use('/lottery-management', requireAuth, lotteryManagementRoutes);
app.use('/users', requireAuth, usersRoutes);
app.use('/chat-messages', requireAuth, chatMessagesRoutes);
app.use('/', indexRoutes);

// Debug route (REMOVE IN PRODUCTION)
app.get('/debug-daily', async (req, res) => {
  try {
    const moment = require('moment-timezone');
    const today = moment().tz('Asia/Bangkok').format('YYYY-MM-DD');

    res.json({
      status: 'Server is running',
      today: today,
      timestamp: new Date().toISOString(),
      env: {
        NODE_ENV: process.env.NODE_ENV,
        hasMongoUri: !!process.env.MONGO_URI || !!process.env.MONGO_URL
      }
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
      stack: error.stack
    });
  }
});

// Health check endpoint สำหรับ Docker
app.get('/health', (req, res) => {
  res.status(200).json({
    message: 'API is running',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'admin'
  });
});

// Initialize cronjobs when app starts
if (process.env.ENABLE_CRONJOB === 'true') {
  console.log('🚀 เริ่มต้น Cronjob Scheduler...');
  startCronJobs().catch(console.error);
}

module.exports = app;

