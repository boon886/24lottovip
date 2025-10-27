require('dotenv').config();

module.exports = {
    line: {
        channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
        channelSecret: process.env.CHANNEL_SECRET,
        channelId: process.env.CHANNEL_ID
    },
    liff: {
        // LIFF ID ที่จะใช้เปิดหน้าเว็บ Frontend
        // ต้องสร้าง LIFF App ใน LINE Developers Console
        liffId: process.env.LIFF_ID || process.env.LIFF_FRONTEND_ID,
        // หรือใช้ full LIFF URL
        liffUrl: process.env.LIFF_URL || 'https://liff.line.me'
    },
    frontend: {
        // URL ของ Frontend
        url: process.env.FRONTEND_URL || 'https://lotto.ultra7.uk/lottery-betting?'
    },
    server: {
        port: process.env.PORT || 3000
    },
    database: {
        url: process.env.DATABASE_URL || 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/',
        name: process.env.DATABASE_NAME || 'max_lotto'
    }
};