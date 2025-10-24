// Set status = "active" for all documents in lottos (production)

const mongoose = require('mongoose');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017/mglotto?authSource=admin';

async function main() {
    try {
        await mongoose.connect(MONGO_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        const db = mongoose.connection.db;
        const collection = db.collection('lottos');

        const result = await collection.updateMany({}, { $set: { status: 'active' } });

        console.log(JSON.stringify({ matched: result.matchedCount, modified: result.modifiedCount }, null, 2));
    } catch (err) {
        console.error('ERROR:', err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect().catch(() => { });
    }
}

main();


