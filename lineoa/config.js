require('dotenv').config();

module.exports = {
    line: {
        channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
        channelSecret: process.env.CHANNEL_SECRET,
        channelId: process.env.CHANNEL_ID
    },
    server: {
        port: process.env.PORT || 3000
    },
    database: {
        url: process.env.DATABASE_URL || 'mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/',
        name: process.env.DATABASE_NAME || 'max_lotto'
    }
};