// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();
const port = process.env.PORT || 3355;
const axios = require('axios');

//====================================================
// Database Configuration
const connectDB = async () => {
    try {
        // Try the direct connection string first (with authSource)
        const connectionString = process.env.DATABASE_URL || `mongodb://myAdminUser:cg9jwxzrco7ibf90@localhost:27017/max_lotto?authSource=admin`;

        console.log('Attempting to connect to MongoDB...');
        console.log('Connection string:', connectionString.replace(/:[^:@]*@/, ':****@')); // Hide password in logs
        console.log('MongoDB URL from env:', process.env.DATABASE_URL ? 'Found' : 'Not found');

        const conn = await mongoose.connect(connectionString);

        console.log(`MongoDB Connected Successfully: ${conn.connection.host}`);
        console.log(`Database Name: ${conn.connection.name}`);
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message);
        console.error('Please check your database credentials and connection string');
        // Don't exit process, just log the error for now
        // process.exit(1);
    }
};

// Connect to MongoDB
connectDB();

//====================================================
// API Configuration
const agent_username = process.env.AGENT_USERNAME || 'lottopjoe';
const x_api_key = process.env.X_API_KEY || 'f1e1283c-5ba8-44de-9caf-efea1e3c7937';
const api_url = process.env.API_URL || 'https://api.hentory.io/seamless';


//====================================================

const auth_string = `${agent_username}:${x_api_key}`;
const encoded_auth = Buffer.from(auth_string).toString('base64');
const auth_header = `Basic ${encoded_auth}`;
//====================================================

// Middleware สำหรับการประมวลผล JSON ใน request body (สำคัญสำหรับการทำ POST/PUT request)
app.use(express.json());

// ตัวอย่าง API Endpoint (Route) สำหรับการทดสอบ
// เมื่อมีการร้องขอแบบ GET มาที่ URL หลัก (/)
app.get('/', (req, res) => {
    res.send('Welcome to the Node.js API Server!');
});

// ตรวจสอบ collections ที่มีอยู่ในฐานข้อมูล
app.get('/api/collections', async (req, res) => {
    try {
        const collections = await mongoose.connection.db.listCollections().toArray();
        const collectionNames = collections.map(col => col.name);
        res.json({
            database: mongoose.connection.name,
            collections: collectionNames,
            totalCollections: collectionNames.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ตรวจสอบโครงสร้างของ collection
app.get('/api/collections/:name/sample', async (req, res) => {
    try {
        const collectionName = req.params.name;
        const collection = mongoose.connection.db.collection(collectionName);
        const sample = await collection.findOne();
        const count = await collection.countDocuments();

        res.json({
            collection: collectionName,
            totalDocuments: count,
            sampleDocument: sample
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/getgame', async (req, res) => {
    try {
        const productId = req.query.productId || 'EVOPLAY'; // เปลี่ยนกลับเป็น EGAMES เป็นค่าเริ่มต้น
        const url = `${api_url}/games?productId=${productId}`; // ใช้ /games endpoint

        console.log(`Fetching game data from URL: ${url}`);
        console.log(`Authorization header: ${auth_header}`);
        console.log(`Agent username: ${agent_username}`);
        console.log(`API key: ${x_api_key}`);

        const response = await axios.get(url, {
            headers: {
                'Authorization': auth_header,
                'Content-Type': 'application/json'
            }
        });

        // ส่งข้อมูลที่ได้รับจาก API กลับไปยัง Client
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching game data:', error.message);
        if (error.response) {
            console.error('Error response status:', error.response.status);
            console.error('Error response data:', error.response.data);
        }
        res.status(error.response?.status || 500).json({
            error: 'Failed to fetch game data',
            details: error.response?.data || error.message
        });
    }
});



// Import Models
const CasinoGamelist = require('./models/CasinoGamelist');
const CasinoCategories = require('./models/CasinoCategories');
// const User = require('./models/User');
// const GameTransaction = require('./models/GameTransaction');
// const LottoTicket = require('./models/LottoTicket');

// ====================================================
// API Endpoints สำหรับ Casino Gamelist
// ====================================================

// GET - ดูรายการเกมทั้งหมด
app.get('/api/casino-gamelist', async (req, res) => {
    try {
        const { categories, active, productId } = req.query;
        let filter = {};

        if (categories) filter.categories = categories;
        if (active !== undefined) filter.active = active === 'true';
        if (productId) filter.productId = productId;

        const games = await CasinoGamelist.find(filter);
        const productIds = games.map(game => game.productId);

        console.log(`Found ${games.length} games in casino_gamelist`);
        console.log('ProductIds:', productIds);

        // ดึงข้อมูลจาก API สำหรับแต่ละ productId และบันทึกลง casino_categories
        const gameResults = [];

        for (const currentProductId of productIds) {
            try {
                const url = `${api_url}/games?productId=${currentProductId}`;
                console.log(`\n=== Processing ${currentProductId} ===`);
                console.log(`Fetching game data from URL: ${url}`);
                console.log(`Auth header: ${auth_header.substring(0, 20)}...`);

                const response = await axios.get(url, {
                    headers: {
                        'Authorization': auth_header,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000, // 10 seconds timeout
                    validateStatus: function (status) {
                        return status < 500; // Accept all status codes less than 500
                    }
                });

                console.log(`Response status: ${response.status}`);
                console.log(`Response data structure:`, {
                    hasData: !!response.data,
                    hasDataData: !!(response.data && response.data.data),
                    hasGames: !!(response.data && response.data.data && response.data.data.games),
                    isGamesArray: !!(response.data && response.data.data && response.data.data.games && Array.isArray(response.data.data.games)),
                    gamesLength: response.data?.data?.games?.length || 0
                });

                // ตรวจสอบว่ามีข้อมูลเกมหรือไม่ (แก้ไข path ให้ถูกต้อง)
                if (response.data && response.data.data && response.data.data.games && Array.isArray(response.data.data.games)) {
                    try {
                        // เตรียมข้อมูลสำหรับบันทึกตาม schema ใหม่ (แก้ไข path ให้ถูกต้อง)
                        const gamesArray = response.data.data.games.map(gameData => ({
                            name: gameData.gameName || gameData.name || '',
                            category: gameData.category || 'EGAMES',
                            type: gameData.gameType || gameData.type || 'SLOT',
                            code: gameData.gameId || gameData.id || gameData.code || '',
                            img: gameData.thumbnail || gameData.image || gameData.img || '',
                            rank: gameData.rank || gameData.popularity || 1
                        }));

                        const gameRecord = {
                            productId: currentProductId,
                            data: {
                                games: gamesArray
                            }
                        };

                        // บันทึกหรืออัพเดทข้อมูลใน casino_categories ตาม schema ใหม่
                        await CasinoCategories.findOneAndUpdate(
                            { productId: currentProductId },
                            gameRecord,
                            {
                                upsert: true,
                                new: true,
                                setDefaultsOnInsert: true
                            }
                        );

                        console.log(`Saved ${gamesArray.length} games for productId: ${currentProductId}`);
                    } catch (saveError) {
                        console.error(`Error saving game data for ${currentProductId}:`, saveError.message);
                    }

                    gameResults.push({
                        productId: currentProductId,
                        status: 'success',
                        gamesCount: response.data.data.games.length
                    });
                } else {
                    console.log(`No games data for ${currentProductId}`);
                    console.log('Full response data:', JSON.stringify(response.data, null, 2));
                    gameResults.push({
                        productId: currentProductId,
                        status: 'no_data',
                        message: 'No games found',
                        responseData: response.data
                    });
                }

            } catch (apiError) {
                console.error(`Error fetching games for ${currentProductId}:`, apiError.message);
                if (apiError.response) {
                    console.error(`Response status: ${apiError.response.status}`);
                    console.error(`Response data:`, apiError.response.data);
                }
                gameResults.push({
                    productId: currentProductId,
                    status: 'error',
                    error: apiError.message,
                    statusCode: apiError.response?.status,
                    responseData: apiError.response?.data
                });
            }
        }

        res.json({
            success: true,
            count: productIds.length,
            data: productIds,
            gameResults: gameResults
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ====================================================
// API Endpoints สำหรับ Casino Categories
// ====================================================

// GET - ดูรายการเกมจาก casino_categories
app.get('/api/casino-categories', async (req, res) => {
    try {
        const { productId, category, gameType } = req.query;
        let filter = {};

        if (productId) filter.productId = productId;

        let aggregationPipeline = [
            { $match: filter }
        ];

        // ถ้ามี filter สำหรับ category หรือ gameType ให้ filter ใน data.games
        if (category || gameType) {
            let gameFilter = {};
            if (category) gameFilter['data.games.category'] = category;
            if (gameType) gameFilter['data.games.type'] = gameType;

            aggregationPipeline.push(
                { $unwind: '$data.games' },
                { $match: gameFilter },
                {
                    $group: {
                        _id: '$_id',
                        productId: { $first: '$productId' },
                        games: { $push: '$data.games' },
                        createdAt: { $first: '$createdAt' },
                        updatedAt: { $first: '$updatedAt' }
                    }
                },
                {
                    $project: {
                        productId: 1,
                        data: { games: '$games' },
                        createdAt: 1,
                        updatedAt: 1
                    }
                }
            );
        }

        aggregationPipeline.push({ $sort: { 'data.games.rank': 1 } });

        const games = await CasinoCategories.aggregate(aggregationPipeline);
        res.json({
            success: true,
            count: games.length,
            data: games
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET - ดูเกมเดี่ยวตาม ID
app.get('/api/casino-categories/:id', async (req, res) => {
    try {
        const game = await CasinoCategories.findById(req.params.id);
        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found'
            });
        }
        res.json({
            success: true,
            data: game
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET - ดูสถิติเกมตาม provider/productId
app.get('/api/casino-categories/stats/providers', async (req, res) => {
    try {
        const stats = await CasinoCategories.aggregate([
            { $unwind: '$data.games' },
            {
                $group: {
                    _id: '$productId',
                    totalGames: { $sum: 1 },
                    categories: { $addToSet: '$data.games.category' },
                    gameTypes: { $addToSet: '$data.games.type' },
                    avgRank: { $avg: '$data.games.rank' }
                }
            },
            { $sort: { totalGames: -1 } }
        ]);

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET - ดูเกมทั้งหมดแบบ flat list
app.get('/api/casino-categories/games', async (req, res) => {
    try {
        const { productId, category, type, limit } = req.query;

        let pipeline = [];

        // Match productId if specified
        if (productId) {
            pipeline.push({ $match: { productId: productId } });
        }

        // Unwind games array
        pipeline.push({ $unwind: '$data.games' });

        // Match category and type if specified
        let gameMatch = {};
        if (category) gameMatch['data.games.category'] = category;
        if (type) gameMatch['data.games.type'] = type;

        if (Object.keys(gameMatch).length > 0) {
            pipeline.push({ $match: gameMatch });
        }

        // Project the fields we want
        pipeline.push({
            $project: {
                productId: 1,
                name: '$data.games.name',
                category: '$data.games.category',
                type: '$data.games.type',
                code: '$data.games.code',
                img: '$data.games.img',
                rank: '$data.games.rank'
            }
        });

        // Sort by rank
        pipeline.push({ $sort: { rank: 1 } });

        // Limit results if specified
        if (limit) {
            pipeline.push({ $limit: parseInt(limit) });
        }

        const games = await CasinoCategories.aggregate(pipeline);

        res.json({
            success: true,
            count: games.length,
            data: games
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ====================================================
// Debug API Endpoints
// ====================================================

// ทดสอบ API ภายนอกแบบง่ายๆ
app.get('/debug/test-api/:productId', async (req, res) => {
    try {
        const productId = req.params.productId;
        const url = `${api_url}/games?productId=${productId}`;

        console.log(`\n=== DEBUG: Testing API for ${productId} ===`);
        console.log(`URL: ${url}`);
        console.log(`Auth: ${auth_header.substring(0, 20)}...`);

        const startTime = Date.now();
        const response = await axios.get(url, {
            headers: {
                'Authorization': auth_header,
                'Content-Type': 'application/json'
            },
            timeout: 15000
        });
        const endTime = Date.now();

        console.log(`Response time: ${endTime - startTime}ms`);
        console.log(`Status: ${response.status}`);
        console.log(`Data keys:`, Object.keys(response.data || {}));

        res.json({
            success: true,
            productId,
            responseTime: `${endTime - startTime}ms`,
            status: response.status,
            dataStructure: {
                hasGames: !!(response.data && response.data.data && response.data.data.games),
                gamesCount: response.data?.data?.games?.length || 0,
                dataKeys: Object.keys(response.data || {}),
                innerDataKeys: Object.keys(response.data?.data || {})
            },
            sampleData: response.data
        });

    } catch (error) {
        console.error(`DEBUG API Error for ${req.params.productId}:`, error.message);
        res.status(500).json({
            success: false,
            productId: req.params.productId,
            error: error.message,
            statusCode: error.response?.status,
            responseData: error.response?.data
        });
    }
});


// เริ่มเซิร์ฟเวอร์
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});