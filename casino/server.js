require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const { connectDB } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3006;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/api/health', (req, res) => {
    const mongoose = require('mongoose');
    const dbStatus = mongoose.connection.readyState;
    const dbStates = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };

    res.json({
        success: true,
        message: 'Casino Web Server is running',
        timestamp: new Date().toISOString(),
        port: PORT,
        database: {
            status: dbStates[dbStatus] || 'unknown',
            connected: dbStatus === 1,
            name: mongoose.connection.db?.databaseName || 'N/A'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// Initialize database connection and start server
async function startServer() {
    try {
        // Connect to MongoDB
        await connectDB();

        // Start server with error handling
        const server = app.listen(PORT, () => {
            console.log(`
╔═══════════════════════════════════════════════════════════╗
║     Casino Web Application                                ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                 ║
║  Environment: ${(process.env.NODE_ENV || 'development').padEnd(39)}║
║  Database: ${(process.env.DATABASE_NAME || 'max_lotto').padEnd(40)}║
╠═══════════════════════════════════════════════════════════╣
║  Open your browser and visit:                             ║
║  http://localhost:${PORT}                                      ║
╚═══════════════════════════════════════════════════════════╝
            `);
        });

        // Handle port already in use error
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`
╔═══════════════════════════════════════════════════════════╗
║  ⚠️  ERROR: Port ${PORT} is already in use                ║
╠═══════════════════════════════════════════════════════════╣
║  Solutions:                                               ║
║  1. Kill the process using port ${PORT}:                  ║
║     PowerShell: Get-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess | Stop-Process -Force ║
║                                                           ║
║  2. Use a different port by setting PORT in .env file      ║
╚═══════════════════════════════════════════════════════════╝
                `);
                process.exit(1);
            } else {
                console.error('Server error:', err);
                process.exit(1);
            }
        });

        return server;
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        console.error('🔍 Error details:', error);
        process.exit(1);
    }
}

// Start the server
startServer();

module.exports = app;

