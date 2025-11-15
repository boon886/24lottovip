require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const { connectDB } = require('./config/database');
const User = require('./models/User');
const CasinoCategory = require('./models/CasinoCategory');
const CasinoTransaction = require('./models/CasinoTransaction');
const GameEvent = require('./models/GameEvent');
const axios = require('axios');
const crypto = require('crypto');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3020;

// ===== Seamless API Config (Basic Auth) =====
const AGENT_USERNAME = process.env.AGENT_USERNAME || 'lottopjoe';
const X_API_KEY = process.env.X_API_KEY || 'f1e1283c-5ba8-44de-9caf-efea1e3c7937';
const API_URL = process.env.API_URL || 'https://api.hentory.io/seamless';
const AUTH_HEADER = 'Basic ' + Buffer.from(`${AGENT_USERNAME}:${X_API_KEY}`).toString('base64');
const SEAMLESS_CALLBACK_URL = process.env.SEAMLESS_CALLBACK_URL || process.env.CALLBACK_URL || '';
const SEAMLESS_CURRENCY = process.env.SEAMLESS_CURRENCY || process.env.CURRENCY || 'THB';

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
        const type = req.query.type; // egame, livecasino, sport, cardgame

        // ตรวจสอบว่ามี uid หรือไม่
        if (!uid) {
            console.log('❌ No uid parameter provided, redirecting to index.html');
            return res.redirect('/');
        } else {
            console.log(`✅ uid parameter provided: ${uid}`);
        }

        console.log(`🔍 Searching for user with uid: ${uid}${type ? `, type: ${type}` : ''}`);

        // ค้นหาผู้ใช้ในฐานข้อมูลโดยใช้ username (ซึ่งเก็บ LINE User ID)
        // ใช้ case-insensitive search เพื่อรองรับ username ที่อาจมี case ต่างกัน
        let user = await User.findOne({ username: uid });

        // ถ้าไม่พบ ให้ลองค้นหาแบบ case-insensitive
        if (!user) {
            console.log(`⚠️ User not found with exact match, trying case-insensitive search...`);
            user = await User.findOne({
                username: { $regex: new RegExp(`^${uid}$`, 'i') }
            });
        }

        // ถ้าไม่พบผู้ใช้ ให้ redirect ไปหน้า index.html
        if (!user) {
            console.log(`❌ User not found with uid: ${uid} (tried exact and case-insensitive), redirecting to index.html`);
            console.log(`🔍 Debug: Checking if database is connected...`);
            const dbStatus = mongoose.connection.readyState;
            console.log(`📊 Database connection state: ${dbStatus} (0=disconnected, 1=connected, 2=connecting, 3=disconnecting)`);
            return res.redirect('/');
        }

        console.log(`✅ User found: ${user.name || user.username} (${user._id})`);
        console.log(`📋 User details: username="${user.username}", status="${user.status}", remainCredit=${user.remainCredit || 0}`);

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
                console.log('✅ listgame.html sent successfully');
            }
        });
    } catch (error) {
        console.error('❌ Error in /listgame route:', error);
        console.error('🔍 Error stack:', error.stack);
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

        console.log(`🔍 Searching for user with uid: ${uid}, productId: ${productId}`);

        // ค้นหาผู้ใช้ในฐานข้อมูลโดยใช้ username (ซึ่งเก็บ LINE User ID)
        // ใช้ case-insensitive search เพื่อรองรับ username ที่อาจมี case ต่างกัน
        let user = await User.findOne({ username: uid });

        // ถ้าไม่พบ ให้ลองค้นหาแบบ case-insensitive
        if (!user) {
            console.log(`⚠️ User not found with exact match, trying case-insensitive search...`);
            user = await User.findOne({
                username: { $regex: new RegExp(`^${uid}$`, 'i') }
            });
        }

        // ถ้าไม่พบผู้ใช้ ให้ redirect ไปหน้า index.html
        if (!user) {
            console.log(`❌ User not found with uid: ${uid} (tried exact and case-insensitive), redirecting to index.html`);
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
                console.log('✅ gamelist.html sent successfully');
            }
        });
    } catch (error) {
        console.error('❌ Error in /gamelist route:', error);
        console.error('🔍 Error stack:', error.stack);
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
                gamesCount: categoryObj.data?.games?.length || 0,
                sort: categoryObj.sort !== undefined ? categoryObj.sort : null // เพิ่ม field sort
            };
        });

        // จัดเรียงข้อมูล: document ที่มี sort ให้เรียงตาม sort ก่อน, document ที่ไม่มี sort ให้เรียงตาม _id
        categoriesData.sort((a, b) => {
            const aHasSort = a.sort !== null && a.sort !== undefined;
            const bHasSort = b.sort !== null && b.sort !== undefined;

            // ถ้าทั้งคู่มี sort → เรียงตาม sort
            if (aHasSort && bHasSort) {
                return a.sort - b.sort;
            }
            // ถ้า a มี sort แต่ b ไม่มี → a มาก่อน
            if (aHasSort && !bHasSort) {
                return -1;
            }
            // ถ้า a ไม่มี sort แต่ b มี → b มาก่อน
            if (!aHasSort && bHasSort) {
                return 1;
            }
            // ถ้าทั้งคู่ไม่มี sort → เรียงตาม _id
            return a._id.toString().localeCompare(b._id.toString());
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

// ====================================================
// Seamless Login Proxy (เรียกเข้า /seamless/logIn)
// อ้างอิงสเปค: https://doc.ambsuperapi.com/seamless/login.html
// ====================================================
app.post('/api/seamless/login', async (req, res) => {
    try {
        const { uid, productId, gameCode, isMobileLogin } = req.body || {};

        console.log('[SEAMLESS] Incoming login request', {
            uid,
            productId,
            gameCode,
            isMobileLogin
        });

        if (!uid || !productId || !gameCode) {
            return res.status(400).json({
                success: false,
                message: 'uid, productId, gameCode เป็นข้อมูลจำเป็น'
            });
        }

        // ตรวจสอบ user มีอยู่จริงก่อน เพื่อให้ username ตรง agent system
        const user = await User.findOne({ username: uid }).select('username').lean();
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const sessionToken = (crypto.randomUUID && crypto.randomUUID()) || crypto.randomBytes(16).toString('hex');

        const payload = {
            username: String(user.username || '').toLowerCase(),
            productId: productId,
            gameCode: gameCode,
            isMobileLogin: Boolean(isMobileLogin !== undefined ? isMobileLogin : true),
            sessionToken: sessionToken,
            language: 'th',
            // บาง product ต้องการ currency / callbackUrl
            ...(SEAMLESS_CURRENCY ? { currency: SEAMLESS_CURRENCY } : {}),
            ...(SEAMLESS_CALLBACK_URL ? { callbackUrl: SEAMLESS_CALLBACK_URL } : {})
        };

        const url = `${API_URL}/logIn`;

        console.log('[SEAMLESS] Outgoing request', {
            url,
            authHeaderPreview: AUTH_HEADER.substring(0, 10) + '...',
            payload
        });

        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': AUTH_HEADER,
                'Content-Type': 'application/json'
            },
            timeout: 15000
        });

        // คาดหวังรูปแบบ { code:0, data: { url: '...' } }
        console.log('[SEAMLESS] Response received', {
            status: response.status,
            data: response.data
        });
        if (response.data && response.data.code === 0 && response.data.data && response.data.data.url) {
            return res.json({ success: true, url: response.data.data.url });
        }

        return res.status(502).json({
            success: false,
            message: 'Invalid response from seamless API',
            details: response.data
        });
    } catch (error) {
        const status = error.response?.status || 500;
        const errData = error.response?.data;
        console.error('[SEAMLESS] Error response', {
            status,
            message: error.message,
            data: errData,
            validation: (errData && (errData.message?.message || errData.message)) || undefined
        });
        return res.status(status).json({
            success: false,
            message: 'Failed to login to seamless',
            error: error.message,
            details: errData
        });
    }
});

// ====================================================
// Product Callback Endpoints (สำหรับ Provider เรียกมา)
// ====================================================

// Helper: ค้นหา user แบบ case-insensitive (รองรับ username ที่ callback ส่งมาเป็นตัวเล็ก)
async function findUserByUsernameCaseInsensitive(username) {
    if (!username) return null;
    // ลองค้นหาแบบตรงก่อน (เร็วกว่า)
    let user = await User.findOne({ username: username }).lean();
    if (user) return user;

    // ถ้าไม่เจอ ให้ค้นหาแบบ case-insensitive ด้วย regex
    user = await User.findOne({
        username: { $regex: new RegExp(`^${username}$`, 'i') }
    }).lean();
    return user;
}

// Helper: อัปเดตยอดเงินแบบ atomic
async function updateUserBalance(username, netChange) {
    const user = await findUserByUsernameCaseInsensitive(username);
    if (!user) return null;

    // ใช้ $inc เพื่อลด race condition
    const updated = await mongoose.connection.db.collection('users').findOneAndUpdate(
        { username: user.username }, // ใช้ username จริงจาก DB
        { $inc: { remainCredit: Number(netChange) || 0 } },
        { returnDocument: 'after' }
    );
    return updated.value;
}

// Helper: สร้าง response base สำหรับ callback
function getCallbackResponse(reqBody, overrides = {}) {
    return {
        id: crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex'),
        statusCode: 0,
        timestampMillis: Date.now(),
        productId: reqBody?.productId || '',
        currency: reqBody?.currency || 'THB',
        username: reqBody?.username || '',
        ...overrides
    };
}

// Check Balance - POST /callback/checkBalance
app.post('/callback/checkBalance', async (req, res) => {
    let responseData = null;
    let eventData = {
        username: null,
        userId: null,
        status: 'failed',
        statusCode: 50001,
        errorMessage: null
    };

    try {
        const body = req.body || {};
        const { username, productId, currency } = body;

        console.log('[CALLBACK] checkBalance', { username, productId, currency });

        eventData.username = username;
        eventData.productId = productId;
        eventData.currency = currency;
        eventData.rawRequest = body;

        if (!username || !productId || !currency) {
            responseData = getCallbackResponse(body, { statusCode: 50001 });
            eventData.status = 'failed';
            eventData.statusCode = 50001;
            eventData.errorMessage = 'Missing required fields';
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'checkBalance'
                });
            } catch (eventError) {
                console.error('[CALLBACK] checkBalance - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        const user = await findUserByUsernameCaseInsensitive(username);
        if (!user) {
            console.log('[CALLBACK] checkBalance - User not found', { username });
            responseData = getCallbackResponse(body, { statusCode: 10001 });
            eventData.status = 'failed';
            eventData.statusCode = 10001;
            eventData.errorMessage = 'User not found';
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'checkBalance'
                });
            } catch (eventError) {
                console.error('[CALLBACK] checkBalance - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        const balance = Number(user.remainCredit || 0);
        console.log('[CALLBACK] checkBalance - Success', { username, balance, dbUsername: user.username });

        responseData = getCallbackResponse(body, {
            balance: balance
        });

        // บันทึก event สำเร็จ
        eventData.userId = user._id;
        eventData.status = 'success';
        eventData.statusCode = 0;
        eventData.balance = balance;
        eventData.rawResponse = responseData;

        try {
            await GameEvent.create({
                ...eventData,
                eventType: 'checkBalance'
            });
        } catch (eventError) {
            console.error('[CALLBACK] checkBalance - Failed to save event:', eventError);
        }

        return res.status(200).json(responseData);
    } catch (error) {
        console.error('[CALLBACK] checkBalance error:', error);
        responseData = getCallbackResponse(req.body || {}, { statusCode: 50001 });
        eventData.status = 'error';
        eventData.statusCode = 50001;
        eventData.errorMessage = error.message;
        eventData.rawResponse = responseData;

        // บันทึก event error
        try {
            await GameEvent.create({
                ...eventData,
                eventType: 'checkBalance'
            });
        } catch (eventError) {
            console.error('[CALLBACK] checkBalance - Failed to save event:', eventError);
        }

        return res.status(200).json(responseData);
    }
});

// Place Bets - POST /callback/placeBets
app.post('/callback/placeBets', async (req, res) => {
    let responseData = null;
    let eventData = {
        username: null,
        userId: null,
        status: 'failed',
        statusCode: 50001,
        errorMessage: null
    };

    try {
        const body = req.body || {};
        const { username, txns, productId, currency } = body;

        console.log('[CALLBACK] placeBets', { username, txnsCount: txns?.length });

        eventData.username = username;
        eventData.productId = productId;
        eventData.currency = currency;
        eventData.transactionsCount = txns?.length || 0;
        eventData.rawRequest = body;

        if (!username || !Array.isArray(txns)) {
            responseData = getCallbackResponse(body, { statusCode: 50001 });
            eventData.status = 'failed';
            eventData.statusCode = 50001;
            eventData.errorMessage = 'Missing required fields';
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'placeBets'
                });
            } catch (eventError) {
                console.error('[CALLBACK] placeBets - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        const user = await findUserByUsernameCaseInsensitive(username);
        if (!user) {
            responseData = getCallbackResponse(body, { statusCode: 10001 });
            eventData.status = 'failed';
            eventData.statusCode = 10001;
            eventData.errorMessage = 'User not found';
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'placeBets'
                });
            } catch (eventError) {
                console.error('[CALLBACK] placeBets - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        eventData.userId = user._id;

        // คำนวณยอดที่ต้องหัก (เฉพาะ txns ที่ไม่ skip และ status = OPEN)
        const totalDeduct = txns.reduce((acc, t) => {
            const skip = Boolean(t?.skipBalanceUpdate);
            const bet = Number(t?.betAmount) || 0;
            const status = (t?.status) || 'OPEN';
            if (!skip && status === 'OPEN' && bet > 0) return acc + bet;
            return acc;
        }, 0);

        const balanceBefore = Number(user.remainCredit || 0);
        if (balanceBefore < totalDeduct) {
            console.log('[CALLBACK] placeBets - Insufficient balance', { username, balanceBefore, totalDeduct });
            responseData = getCallbackResponse(body, { statusCode: 10002 });
            eventData.status = 'failed';
            eventData.statusCode = 10002;
            eventData.errorMessage = 'Insufficient balance';
            eventData.balanceBefore = balanceBefore;
            eventData.totalBetAmount = totalDeduct;
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'placeBets'
                });
            } catch (eventError) {
                console.error('[CALLBACK] placeBets - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        const netChange = -totalDeduct;
        const updatedUser = await updateUserBalance(username, netChange);
        const balanceAfter = Number(updatedUser?.remainCredit || (balanceBefore + netChange));

        console.log('[CALLBACK] placeBets - Success', { username, balanceBefore, balanceAfter, totalDeduct });

        responseData = getCallbackResponse(body, {
            balanceBefore,
            balanceAfter
        });

        // บันทึก event สำเร็จ
        eventData.status = 'success';
        eventData.statusCode = 0;
        eventData.balanceBefore = balanceBefore;
        eventData.balanceAfter = balanceAfter;
        eventData.totalBetAmount = totalDeduct;
        eventData.netChange = netChange;
        eventData.rawResponse = responseData;

        // บันทึก GameEvent
        let savedEvent = null;
        try {
            savedEvent = await GameEvent.create({
                ...eventData,
                eventType: 'placeBets'
            });
        } catch (eventError) {
            console.error('[CALLBACK] placeBets - Failed to save event:', eventError);
        }

        // บันทึก CasinoTransaction สำหรับแต่ละ transaction
        if (Array.isArray(txns) && txns.length > 0) {
            const transactionPromises = txns.map(async (t) => {
                try {
                    const transactionId = t?.transactionId || t?.id || crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
                    const betAmount = Number(t?.betAmount) || 0;
                    const skip = Boolean(t?.skipBalanceUpdate);
                    const status = (t?.status) || 'OPEN';

                    // บันทึกเฉพาะ transaction ที่ไม่ skip
                    if (!skip && betAmount > 0) {
                        await CasinoTransaction.create({
                            userId: user._id,
                            username: user.username,
                            productId: productId || '',
                            gameCode: t?.gameCode || '',
                            currency: currency || 'THB',
                            transactionId: transactionId,
                            roundId: t?.roundId || '',
                            betId: t?.betId || '',
                            betAmount: betAmount,
                            payoutAmount: 0,
                            netChange: -betAmount,
                            status: status,
                            isSingleState: Boolean(t?.isSingleState),
                            skipBalanceUpdate: skip,
                            balanceBefore: balanceBefore,
                            balanceAfter: balanceAfter,
                            transactionType: 'placeBet',
                            metadata: {
                                gameEventId: savedEvent?._id,
                                ...t
                            },
                            rawRequest: t
                        });
                    }
                } catch (txnError) {
                    console.error('[CALLBACK] placeBets - Failed to save transaction:', txnError);
                }
            });

            // รอให้บันทึก transactions ทั้งหมดเสร็จ (ไม่ block response)
            Promise.all(transactionPromises).catch(err => {
                console.error('[CALLBACK] placeBets - Error saving transactions:', err);
            });
        }

        return res.status(200).json(responseData);
    } catch (error) {
        console.error('[CALLBACK] placeBets error:', error);
        responseData = getCallbackResponse(req.body || {}, { statusCode: 50001 });
        eventData.status = 'error';
        eventData.statusCode = 50001;
        eventData.errorMessage = error.message;
        eventData.rawResponse = responseData;

        // บันทึก event error
        try {
            await GameEvent.create({
                ...eventData,
                eventType: 'placeBets'
            });
        } catch (eventError) {
            console.error('[CALLBACK] placeBets - Failed to save event:', eventError);
        }

        return res.status(200).json(responseData);
    }
});

// Settle Bets - POST /callback/settleBets
app.post('/callback/settleBets', async (req, res) => {
    let responseData = null;
    let eventData = {
        username: null,
        userId: null,
        status: 'failed',
        statusCode: 50001,
        errorMessage: null
    };

    try {
        const body = req.body || {};
        const { username, txns, productId, currency } = body;

        console.log('[CALLBACK] settleBets', { username, txnsCount: txns?.length });

        eventData.username = username;
        eventData.productId = productId;
        eventData.currency = currency;
        eventData.transactionsCount = txns?.length || 0;
        eventData.rawRequest = body;

        if (!username || !Array.isArray(txns)) {
            responseData = getCallbackResponse(body, { statusCode: 50001 });
            eventData.status = 'failed';
            eventData.statusCode = 50001;
            eventData.errorMessage = 'Missing required fields';
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'settleBets'
                });
            } catch (eventError) {
                console.error('[CALLBACK] settleBets - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        const user = await findUserByUsernameCaseInsensitive(username);
        if (!user) {
            responseData = getCallbackResponse(body, { statusCode: 10001 });
            eventData.status = 'failed';
            eventData.statusCode = 10001;
            eventData.errorMessage = 'User not found';
            eventData.rawResponse = responseData;

            // บันทึก event
            try {
                await GameEvent.create({
                    ...eventData,
                    eventType: 'settleBets'
                });
            } catch (eventError) {
                console.error('[CALLBACK] settleBets - Failed to save event:', eventError);
            }

            return res.status(200).json(responseData);
        }

        eventData.userId = user._id;

        // คำนวณ net change (payout - bet สำหรับ single-state, หรือ payout อย่างเดียว)
        let totalBet = 0;
        let totalPayout = 0;
        const netChange = txns.reduce((acc, t) => {
            const skip = Boolean(t?.skipBalanceUpdate);
            if (skip) return acc;
            const bet = Number(t?.betAmount) || 0;
            const payout = Number(t?.payoutAmount) || 0;
            const isSingle = Boolean(t?.isSingleState);
            const delta = isSingle ? (payout - bet) : payout;
            totalBet += bet;
            totalPayout += payout;
            return acc + delta;
        }, 0);

        const balanceBefore = Number(user.remainCredit || 0);
        const updatedUser = await updateUserBalance(username, netChange);
        const balanceAfter = Number(updatedUser?.remainCredit || (balanceBefore + netChange));

        console.log('[CALLBACK] settleBets - Success', { username, balanceBefore, balanceAfter, netChange });

        responseData = getCallbackResponse(body, {
            balanceBefore,
            balanceAfter
        });

        // บันทึก event สำเร็จ
        eventData.status = 'success';
        eventData.statusCode = 0;
        eventData.balanceBefore = balanceBefore;
        eventData.balanceAfter = balanceAfter;
        eventData.totalBetAmount = totalBet;
        eventData.totalPayoutAmount = totalPayout;
        eventData.netChange = netChange;
        eventData.rawResponse = responseData;

        // บันทึก GameEvent
        let savedEvent = null;
        try {
            savedEvent = await GameEvent.create({
                ...eventData,
                eventType: 'settleBets'
            });
        } catch (eventError) {
            console.error('[CALLBACK] settleBets - Failed to save event:', eventError);
        }

        // บันทึก CasinoTransaction สำหรับแต่ละ transaction
        if (Array.isArray(txns) && txns.length > 0) {
            const transactionPromises = txns.map(async (t) => {
                try {
                    const transactionId = t?.transactionId || t?.id || crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
                    const bet = Number(t?.betAmount) || 0;
                    const payout = Number(t?.payoutAmount) || 0;
                    const skip = Boolean(t?.skipBalanceUpdate);
                    const isSingle = Boolean(t?.isSingleState);
                    const delta = isSingle ? (payout - bet) : payout;

                    // บันทึกเฉพาะ transaction ที่ไม่ skip
                    if (!skip) {
                        await CasinoTransaction.create({
                            userId: user._id,
                            username: user.username,
                            productId: productId || '',
                            gameCode: t?.gameCode || '',
                            currency: currency || 'THB',
                            transactionId: transactionId,
                            roundId: t?.roundId || '',
                            betId: t?.betId || '',
                            betAmount: bet,
                            payoutAmount: payout,
                            netChange: delta,
                            status: t?.status || 'CLOSED',
                            isSingleState: isSingle,
                            skipBalanceUpdate: skip,
                            balanceBefore: balanceBefore,
                            balanceAfter: balanceAfter,
                            transactionType: 'settleBet',
                            metadata: {
                                gameEventId: savedEvent?._id,
                                ...t
                            },
                            rawRequest: t
                        });
                    }
                } catch (txnError) {
                    console.error('[CALLBACK] settleBets - Failed to save transaction:', txnError);
                }
            });

            // รอให้บันทึก transactions ทั้งหมดเสร็จ (ไม่ block response)
            Promise.all(transactionPromises).catch(err => {
                console.error('[CALLBACK] settleBets - Error saving transactions:', err);
            });
        }

        return res.status(200).json(responseData);
    } catch (error) {
        console.error('[CALLBACK] settleBets error:', error);
        responseData = getCallbackResponse(req.body || {}, { statusCode: 50001 });
        eventData.status = 'error';
        eventData.statusCode = 50001;
        eventData.errorMessage = error.message;
        eventData.rawResponse = responseData;

        // บันทึก event error
        try {
            await GameEvent.create({
                ...eventData,
                eventType: 'settleBets'
            });
        } catch (eventError) {
            console.error('[CALLBACK] settleBets - Failed to save event:', eventError);
        }

        return res.status(200).json(responseData);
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

