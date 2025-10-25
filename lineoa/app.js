const express = require('express');
const { middleware, Client } = require('@line/bot-sdk');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const lineConfig = require('./config/line-config');
const webhookHandler = require('./handlers/webhook-handler');
const messageHandler = require('./handlers/message-handler');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));

// Create LINE client
const client = new Client(lineConfig);

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Max Lotto LINE OA',
        version: '1.0.0'
    });
});

// LINE webhook endpoint
app.post('/webhook', middleware(lineConfig), (req, res) => {
    Promise
        .all(req.body.events.map(handleEvent))
        .then((result) => res.json(result))
        .catch((err) => {
            console.error('Webhook error:', err);
            res.status(500).end();
        });
});

// Handle LINE events
async function handleEvent(event) {
    console.log('Received event:', JSON.stringify(event, null, 2));

    try {
        switch (event.type) {
            case 'message':
                return await messageHandler.handleMessage(event, client);
            case 'follow':
                return await webhookHandler.handleFollow(event, client);
            case 'unfollow':
                return await webhookHandler.handleUnfollow(event, client);
            case 'join':
                return await webhookHandler.handleJoin(event, client);
            case 'leave':
                return await webhookHandler.handleLeave(event, client);
            case 'postback':
                return await webhookHandler.handlePostback(event, client);
            default:
                console.log('Unknown event type:', event.type);
                return null;
        }
    } catch (error) {
        console.error('Error handling event:', error);
        throw error;
    }
}

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('App error:', error);
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested endpoint was not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Max Lotto LINE OA server is running on port ${PORT}`);
    console.log(`📱 Webhook URL: ${process.env.WEBHOOK_URL || `http://localhost:${PORT}`}/webhook`);
    console.log(`❤️  Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
