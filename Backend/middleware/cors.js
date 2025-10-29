const corsMiddleware = (req, res, next) => {
  // Allow specific origins when using credentials
  const allowedOrigins = [
    'https://lotto.mglotto.com',
    'https://mglotto.com',
    'https://admin.mglotto.com',
    'https://api.ultra7.uk',
    'https://auto.ultra7.uk',
    'http://localhost:4002',
    'http://localhost:3000',
    'http://localhost:4001'
  ];

  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
  }

  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
};

module.exports = corsMiddleware;
