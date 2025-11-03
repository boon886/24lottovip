/**
 * AMBSuperAPI Integration Server
 * Casino Games, Wallet, and User Management API
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const config = require('./config/config');

// Import routes
const gameRoutes = require('./routes/gameRoutes');
const walletRoutes = require('./routes/walletRoutes');
const transferRoutes = require('./routes/transferRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = config.server.port;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'AMBSuperAPI Integration Server is running',
        timestamp: new Date().toISOString(),
        environment: config.server.env
    });
});

// API Routes
app.use('/api/games', gameRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transfer', transferRoutes);
app.use('/api/users', userRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'AMBSuperAPI Integration Server',
        version: '1.0.0',
        endpoints: {
            games: '/api/games',
            wallet: '/api/wallet',
            transfer: '/api/transfer',
            users: '/api/users',
            health: '/health'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
        path: req.path
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: config.server.env === 'development' ? err.message : 'Something went wrong'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║     AMBSuperAPI Integration Server                       ║
║     Casino Games, Wallet & User Management API          ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                 ║
║  Environment: ${config.server.env.padEnd(39)}║
║  API Base URL: ${config.api.baseUrl.padEnd(38)}║
╠═══════════════════════════════════════════════════════════╣
║  Available Endpoints:                                     ║
║  • Games:        http://localhost:${PORT}/api/games         ║
║  • Wallet:       http://localhost:${PORT}/api/wallet        ║
║  • Transfer:     http://localhost:${PORT}/api/transfer      ║
║  • Users:        http://localhost:${PORT}/api/users         ║
║  • Health Check: http://localhost:${PORT}/health            ║
╚═══════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;

