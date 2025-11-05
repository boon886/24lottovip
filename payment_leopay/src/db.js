const { MongoClient } = require('mongodb');

let client;
let db;

async function connectMongo() {
    if (db) return db;

    const mongoUrl = process.env.MONGO_URL;
    const mongoDb = process.env.MONGO_DB;

    if (!mongoUrl || !mongoDb) {
        throw new Error('Missing MONGO_URL or MONGO_DB in environment');
    }

    client = new MongoClient(mongoUrl, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
    });

    await client.connect();
    db = client.db(mongoDb);
    return db;
}

function getDb() {
    if (!db) throw new Error('MongoDB is not connected yet. Call connectMongo() first.');
    return db;
}

async function ping() {
    const database = getDb();
    return database.command({ ping: 1 });
}

async function disconnectMongo() {
    if (client) {
        await client.close();
        client = undefined;
        db = undefined;
    }
}

module.exports = {
    connectMongo,
    getDb,
    ping,
    disconnectMongo,
};


