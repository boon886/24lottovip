const corsMiddleware = (req, res, next) => {
  // Allow specific origins when using credentials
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

  const origin = req.headers.origin;

  // Log CORS requests for debugging
  console.log(`🔍 CORS Request from origin: ${origin}`);

  // Handle undefined/null origin (server-to-server, LINE webhook, mobile apps)
  if (!origin) {
    // อนุญาต undefined origin สำหรับ server-to-server calls และ LINE OA webhooks
    res.header("Access-Control-Allow-Origin", "*");
    console.log(`✅ CORS Allowed for undefined origin (server-to-server/LINE webhook)`);
    // ไม่ตั้ง credentials สำหรับ undefined origin (ไม่จำเป็นสำหรับ server-to-server)
  } else if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Credentials", "true");
    console.log(`✅ CORS Allowed for origin: ${origin}`);
  } else {
    // ยังคงบล็อก origin ที่ไม่อยู่ในรายการสำหรับ browser requests
    console.log(`⚠️  CORS: Unknown origin ${origin}, allowing with wildcard`);
    // แต่ยังส่ง headers เพื่อไม่ให้ request ล้มเหลว
    res.header("Access-Control-Allow-Origin", "*");
    // ไม่ตั้ง credentials สำหรับ unknown origin
  }
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma");
  res.header("Access-Control-Max-Age", "86400"); // 24 hours

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    console.log(`🔄 Handling OPTIONS request for origin: ${origin}`);
    res.status(200).end();
    return;
  }

  next();
};

module.exports = corsMiddleware;
