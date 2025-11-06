require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const { connectDB } = require('./config/database');
const User = require('./models/User');
const CasinoCategory = require('./models/CasinoCategory');

const app = express();
const PORT = process.env.PORT || 3020;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// Routes - ต้องกำหนดก่อน static files เพื่อให้แน่ใจว่า route นี้ทำงานก่อน

// Route สำหรับ /listgame - ตรวจสอบ uid และแสดงข้อมูลผู้ใช้
app.get('/listgame', async (req, res) => {
    try {
        const uid = req.query.uid;

        // ตรวจสอบว่ามี uid หรือไม่
        if (!uid) {
            console.log('❌ No uid parameter provided, redirecting to index.html');
            return res.redirect('/');
        }

        console.log(`🔍 Searching for user with uid: ${uid}`);

        // ค้นหาผู้ใช้ในฐานข้อมูลโดยใช้ username (ซึ่งเก็บ LINE User ID)
        const user = await User.findOne({ username: uid });

        // ถ้าไม่พบผู้ใช้ ให้ redirect ไปหน้า index.html
        if (!user) {
            console.log(`❌ User not found with uid: ${uid}, redirecting to index.html`);
            return res.redirect('/');
        }

        console.log(`✅ User found: ${user.name || user.username} (${user._id})`);

        // ถ้าพบผู้ใช้ ให้ส่งหน้า HTML ที่แสดงข้อมูลผู้ใช้
        const listgamePath = path.join(__dirname, 'views', 'listgame.html');
        res.sendFile(listgamePath, (err) => {
            if (err) {
                console.error('Error sending listgame.html:', err);
                res.status(500).json({
                    success: false,
                    message: 'Error loading listgame page',
                    error: err.message
                });
            } else {
                console.log('listgame.html sent successfully');
            }
        });
    } catch (error) {
        console.error('❌ Error in /listgame route:', error);
        // ถ้ามี error ให้ redirect ไปหน้า index.html
        res.redirect('/');
    }
});

// Route สำหรับ /gamelist - ตรวจสอบ uid และ productId แล้วแสดงรายการเกม
app.get('/gamelist', async (req, res) => {
    try {
        const uid = req.query.uid;
        const productId = req.query.productId;

        // ตรวจสอบว่ามี uid หรือไม่
        if (!uid) {
            console.log('❌ No uid parameter provided, redirecting to index.html');
            return res.redirect('/');
        }

        // ตรวจสอบว่ามี productId หรือไม่
        if (!productId) {
            console.log('❌ No productId parameter provided, redirecting to listgame');
            return res.redirect(`/listgame?uid=${encodeURIComponent(uid)}`);
        }

        console.log(`🔍 Searching for user with uid: ${uid}`);

        // ค้นหาผู้ใช้ในฐานข้อมูลโดยใช้ username (ซึ่งเก็บ LINE User ID)
        const user = await User.findOne({ username: uid });

        // ถ้าไม่พบผู้ใช้ ให้ redirect ไปหน้า index.html
        if (!user) {
            console.log(`❌ User not found with uid: ${uid}, redirecting to index.html`);
            return res.redirect('/');
        }

        console.log(`✅ User found: ${user.name || user.username} (${user._id})`);

        // ถ้าพบผู้ใช้ ให้ส่งหน้า HTML ที่แสดงรายการเกม
        const gamelistPath = path.join(__dirname, 'views', 'gamelist.html');
        res.sendFile(gamelistPath, (err) => {
            if (err) {
                console.error('Error sending gamelist.html:', err);
                res.status(500).json({
                    success: false,
                    message: 'Error loading gamelist page',
                    error: err.message
                });
            } else {
                console.log('gamelist.html sent successfully');
            }
        });
    } catch (error) {
        console.error('❌ Error in /gamelist route:', error);
        // ถ้ามี error ให้ redirect ไปหน้า index.html
        res.redirect('/');
    }
});

app.get('/', (req, res) => {
    console.log('Root route hit, sending index.html');
    const indexPath = path.join(__dirname, 'views', 'index.html');
    res.sendFile(indexPath, (err) => {
        if (err) {
            console.error('Error sending index.html:', err);
            res.status(500).json({
                success: false,
                message: 'Error loading index page',
                error: err.message
            });
        } else {
            console.log('index.html sent successfully');
        }
    });
});

// API endpoint สำหรับดึงข้อมูลผู้ใช้ตาม uid (ต้องอยู่ก่อน static files)
app.get('/api/user/:uid', async (req, res) => {
    try {
        const uid = req.params.uid;

        if (!uid) {
            return res.status(400).json({
                success: false,
                message: 'uid parameter is required'
            });
        }

        console.log(`🔍 API: Searching for user with uid: ${uid}`);

        const user = await User.findOne({ username: uid }).select('-password'); // ไม่ส่ง password กลับ

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        console.log(`✅ API: User found: ${user.name || user.username}`);

        res.json({
            success: true,
            data: {
                id: user._id,
                username: user.username,
                name: user.name || user.username,
                phoneNumber: user.phoneNumber,
                status: user.status,
                usedCredit: user.usedCredit || 0,
                remainCredit: user.remainCredit || 0,
                totalCredit: user.totalCredit || 0,
                type: user.type,
                createdAt: user.createdAt,
                lastLogin: user.lastLogin
            }
        });
    } catch (error) {
        console.error('❌ Error in /api/user/:uid route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
        });
    }
});

// API endpoint สำหรับดึงข้อมูล casino categories ที่ status = active
app.get('/api/casino-games', async (req, res) => {
    try {
        const type = req.query.type; // egame, livecasino, sport, cardgame
        console.log(`🔍 Fetching casino games with status = active${type ? `, type = ${type}` : ''}`);

        // สร้าง filter object
        const filter = { status: 'active' };

        // ถ้ามี type parameter ให้เพิ่มเข้าไปใน filter
        if (type && ['egame', 'livecasino', 'sport', 'cardgame'].includes(type)) {
            filter.type = type;
        }

        // ค้นหาข้อมูลตาม filter
        const categories = await CasinoCategory.find(filter);

        // รวมข้อมูล games จากทุก document
        let allGames = [];
        categories.forEach(category => {
            if (category.data && category.data.games && Array.isArray(category.data.games)) {
                category.data.games.forEach(game => {
                    // แปลง game object เป็น plain object
                    const gameObj = game.toObject ? game.toObject() : (typeof game === 'object' ? game : {});
                    allGames.push({
                        name: gameObj.name,
                        category: gameObj.category,
                        type: gameObj.type,
                        code: gameObj.code,
                        img: gameObj.img,
                        rank: gameObj.rank,
                        productId: category.productId
                    });
                });
            }
        });

        // เรียงตาม rank
        allGames.sort((a, b) => (a.rank || 0) - (b.rank || 0));

        console.log(`✅ Found ${allGames.length} games from ${categories.length} categories`);

        res.json({
            success: true,
            count: allGames.length,
            categories: categories.length,
            data: allGames
        });
    } catch (error) {
        console.error('❌ Error in /api/casino-games route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
        });
    }
});

// API endpoint สำหรับดึงข้อมูล casino categories พร้อม img
app.get('/api/casino-categories', async (req, res) => {
    try {
        const type = req.query.type; // egame, livecasino, sport, cardgame
        console.log(`🔍 Fetching casino categories with status = active${type ? `, type = ${type}` : ''}`);

        // สร้าง filter object
        const filter = { status: 'active' };

        // ถ้ามี type parameter ให้เพิ่มเข้าไปใน filter
        if (type && ['egame', 'livecasino', 'sport', 'cardgame'].includes(type)) {
            filter.type = type;
        }

        // ค้นหาข้อมูลตาม filter
        const categories = await CasinoCategory.find(filter);

        // แปลงข้อมูล categories พร้อม img
        const categoriesData = categories.map(category => {
            const categoryObj = category.toObject ? category.toObject() : category;
            return {
                _id: categoryObj._id,
                productId: categoryObj.productId,
                type: categoryObj.type,
                status: categoryObj.status,
                img: categoryObj.img || null, // ดึง img field (อาจไม่มีใน schema แต่มีในฐานข้อมูล)
                gamesCount: categoryObj.data?.games?.length || 0
            };
        });

        console.log(`✅ Found ${categoriesData.length} categories`);

        res.json({
            success: true,
            count: categoriesData.length,
            data: categoriesData
        });
    } catch (error) {
        console.error('❌ Error in /api/casino-categories route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
        });
    }
});

// API endpoint สำหรับดึงข้อมูล games ของ category ตาม productId
app.get('/api/casino-category/:productId/games', async (req, res) => {
    try {
        const { productId } = req.params;
        console.log(`🔍 Fetching games for category productId: ${productId}`);

        // ค้นหา category ตาม productId
        const category = await CasinoCategory.findOne({
            productId: productId,
            status: 'active'
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // ดึงข้อมูล games จาก data.games
        let games = [];
        if (category.data && category.data.games && Array.isArray(category.data.games)) {
            games = category.data.games.map(game => {
                const gameObj = game.toObject ? game.toObject() : (typeof game === 'object' ? game : {});
                return {
                    name: gameObj.name,
                    category: gameObj.category,
                    type: gameObj.type,
                    code: gameObj.code,
                    img: gameObj.img,
                    rank: gameObj.rank
                };
            });

            // เรียงตาม rank
            games.sort((a, b) => (a.rank || 0) - (b.rank || 0));
        }

        console.log(`✅ Found ${games.length} games for category ${productId}`);

        res.json({
            success: true,
            count: games.length,
            productId: category.productId,
            type: category.type,
            data: games
        });
    } catch (error) {
        console.error('❌ Error in /api/casino-category/:productId/games route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
        });
    }
});

// Serve static files from public folder (ต้องอยู่หลัง routes)
app.use(express.static(path.join(__dirname, 'public')));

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

