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
  
  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    console.log(`✅ CORS Allowed for origin: ${origin}`);
  } else {
    console.log(`❌ CORS Blocked for origin: ${origin}`);
  }

  res.header("Access-Control-Allow-Credentials", "true");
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
