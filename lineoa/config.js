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
        url: process.env.FRONTEND_URL || 'https://auto.ultra7.uk/lottery-betting?'
    },
    api: {
        // URL ของ Backend API
        // สำหรับ Dokploy: ใช้ service name หรือ external URL
        baseUrl: process.env.API_BASE_URL || 'http://backend:4001/api'
    },
    parent: {
        id: process.env.PARENT_ID || ''
    },
    server: {
        port: process.env.PORT || 3000
    },
    database: {
        url: process.env.DATABASE_URL || '',
        name: process.env.DATABASE_NAME || ''
    },
    slip2go: {
        apiUrl: process.env.SLIP2GO_API_URL || 'https://connect.slip2go.com/api/verify-slip/qr-code/info',
        apiToken: process.env.SLIP2GO_API_TOKEN || 'h81j9TcJw9e6jiKqZ8VFaYCjYBKuafexYDQgdOVQrsE='
    }
};