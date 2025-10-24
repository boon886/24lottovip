// MG LOTTO Environment Configuration for Docker
// สำหรับกรณีที่ไม่มี .env file หรือ Docker environment

// Database Configuration
if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017';
}

if (!process.env.DATABASE_DBNAME) {
    process.env.DATABASE_DBNAME = 'mglotto';
}

// Server Configuration
if (!process.env.PORT) {
    process.env.PORT = '4002';
}

if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = 'production';
}

// Redis Configuration
if (!process.env.REDIS_URL) {
    process.env.REDIS_URL = 'redis://:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@redis:6379/0';
}

// Session Configuration
if (!process.env.SESSION_SECRET_KEY) {
    process.env.SESSION_SECRET_KEY = 'YAYUwU1234';
}

// Version Configuration
if (!process.env.APP_VERSION) {
    process.env.APP_VERSION = '1.0.4';
}

if (!process.env.BUILD_VERSION) {
    process.env.BUILD_VERSION = '2025.08.05';
}

if (!process.env.API_VERSION) {
    process.env.API_VERSION = 'v3';
}

// Security Configuration
if (!process.env.COOKIE_SECURE) {
    process.env.COOKIE_SECURE = 'false';
}

if (!process.env.COOKIE_SAME_SITE) {
    process.env.COOKIE_SAME_SITE = 'lax';
}

if (!process.env.COOKIE_HTTP_ONLY) {
    process.env.COOKIE_HTTP_ONLY = 'true';
}

if (!process.env.COOKIE_MAX_AGE) {
    process.env.COOKIE_MAX_AGE = '15552000000';
}

// ThaiBulkSMS Configuration
if (!process.env.THAIBULKSMS_API_KEY) {
    process.env.THAIBULKSMS_API_KEY = 'WMOI0Red-I2BVGjoc6-0Yg6E_AUfHH';
}

if (!process.env.THAIBULKSMS_API_SECRET) {
    process.env.THAIBULKSMS_API_SECRET = 'wbv_V57gCnjYBCoNpT5sexKYyYsJIQ';
}

if (!process.env.THAIBULKSMS_SENDER) {
    process.env.THAIBULKSMS_SENDER = 'San_dev';
}

// Lobby Configuration
if (!process.env.LOBBY_JWT_SECRET) {
    process.env.LOBBY_JWT_SECRET = 'LoTtOSecret@tpBIYywOPClWxRt5aBqDzg';
}

if (!process.env.LOBBY_URL) {
    process.env.LOBBY_URL = 'https://lotto.mglotto.com';
}

// Debug Configuration
if (!process.env.DEBUG_MODE) {
    process.env.DEBUG_MODE = 'false';
}

if (!process.env.LOG_LEVEL) {
    process.env.LOG_LEVEL = 'info';
}

console.log('🐳 Environment configured for MG LOTTO (Docker)');
console.log('Database:', process.env.DATABASE_DBNAME);
console.log('Port:', process.env.PORT);
console.log('Environment:', process.env.NODE_ENV);
console.log('Version:', process.env.APP_VERSION);
console.log('Build:', process.env.BUILD_VERSION);
console.log('API Version:', process.env.API_VERSION);
console.log('Debug Mode:', process.env.DEBUG_MODE);
console.log('Log Level:', process.env.LOG_LEVEL);

export {}; 