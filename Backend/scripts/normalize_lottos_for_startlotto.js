/**
 * Normalize lottos collection to satisfy startLotto conditions
 * Usage:
 *   MONGODB_URI="mongodb://user:pass@host:27017" DB_NAME=mglotto node Backend/scripts/normalize_lottos_for_startlotto.js
 */

const mongoose = require('mongoose');

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'mglotto';

async function connectDB() {
    await mongoose.connect(mongoUri, { dbName });
    console.log(`✅ Connected to MongoDB: ${mongoUri}/${dbName}`);
}

async function normalize() {
    const db = mongoose.connection.db;
    const lottos = db.collection('lottos');

    // 1) status: "active" for enabled=true (หรือไม่มี status)
    const r1 = await lottos.updateMany(
        { enabled: true, $or: [{ status: { $exists: false } }, { status: { $ne: 'active' } }] },
        { $set: { status: 'active' } }
    );
    console.log(`🟢 Set status='active' for enabled=true: matched=${r1.matchedCount}, modified=${r1.modifiedCount}`);

    // 2) interval: แก้ dialy -> daily
    const r2 = await lottos.updateMany(
        { interval: /dialy/i },
        { $set: { interval: 'daily' } }
    );
    console.log(`🟡 Fix interval 'dialy'->'daily': matched=${r2.matchedCount}, modified=${r2.modifiedCount}`);

    // 3) ตรวจว่ารูปแบบ interval รองรับ (daily, daily+1, w..., m116)
    // (ข้ามการแก้ไขอัตโนมัติ เพียงแต่ log รายการที่ไม่รองรับให้ตรวจเอง)
    const unsupported = await lottos.find({
        interval: { $exists: true },
        $and: [
            { interval: { $not: /^daily(\\+1)?$/ } },
            { interval: { $not: /^w[1-7]+(\+1)?$/ } },
            { interval: { $ne: 'm116' } }
        ]
    }, { projection: { name: 1, interval: 1 } }).toArray();
    if (unsupported.length > 0) {
        console.log(`⚠️ Unsupported interval found: ${unsupported.length}`);
        unsupported.slice(0, 20).forEach((d, i) => console.log(`${i + 1}.`, d));
    } else {
        console.log('✅ No unsupported interval found');
    }

    // 4) timeclose: ensure exists and valid HH:mm
    const r4a = await lottos.updateMany(
        { timeclose: { $exists: false } },
        { $set: { timeclose: '23:59' } }
    );
    console.log(`🔵 Set default timeclose where missing: matched=${r4a.matchedCount}, modified=${r4a.modifiedCount}`);

    // แก้กรณีรูปแบบไม่ตรง ^HH:mm$
    const invalid = await lottos.find({
        timeclose: { $exists: true, $not: /^[0-2]\d:[0-5]\d$/ }
    }, { projection: { name: 1, timeclose: 1 } }).toArray();
    if (invalid.length > 0) {
        console.log(`🟠 Invalid timeclose format found: ${invalid.length}`);
        // ปรับเป็น 23:59 โดยอัตโนมัติ
        const ids = invalid.map(d => d._id);
        const r4b = await lottos.updateMany(
            { _id: { $in: ids } },
            { $set: { timeclose: '23:59' } }
        );
        console.log(`🟠 Fixed invalid timeclose -> '23:59': modified=${r4b.modifiedCount}`);
    } else {
        console.log('✅ All timeclose are valid');
    }

    // 5) ชื่อหวยให้เป็น array [{th,en}] เสมอ
    const cursor = lottos.find({ name: { $type: 3 } }, { projection: { name: 1 } });
    let converted = 0;
    while (await cursor.hasNext()) {
        const doc = await cursor.next();
        const nameObj = doc.name || {};
        const th = nameObj.th || (Array.isArray(nameObj) ? nameObj[0]?.th : undefined) || 'ไม่ระบุชื่อ';
        const en = nameObj.en || th;
        await lottos.updateOne({ _id: doc._id }, { $set: { name: [{ th, en }] } });
        converted++;
    }
    console.log(`🟣 Converted name object -> array format: ${converted}`);

    // 6) รายงานสรุป
    const activeCount = await lottos.countDocuments({ status: 'active' });
    const dailyCount = await lottos.countDocuments({ interval: 'daily' });
    const weeklyCount = await lottos.countDocuments({ interval: { $regex: /^w[1-7]+(\+1)?$/ } });
    const m116Count = await lottos.countDocuments({ interval: 'm116' });

    console.log(`\n📊 Summary after normalize`);
    console.log(`   active: ${activeCount}`);
    console.log(`   daily: ${dailyCount}`);
    console.log(`   weekly(w..): ${weeklyCount}`);
    console.log(`   m116: ${m116Count}`);
}

(async () => {
    try {
        await connectDB();
        await normalize();
    } catch (e) {
        console.error('❌ Normalize failed:', e);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected');
    }
})();
