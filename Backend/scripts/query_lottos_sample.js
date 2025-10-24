// Query 3-5 sample lottos from production DB with minimal fields
// Outputs JSON and basic validations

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

        // Pull 5 docs deterministically by createdAt desc if present; fallback to default
        const cursor = collection
            .find({}, { projection: { name: 1, interval: 1, status: 1, timeclose: 1 } })
            .sort({ createdAt: -1 })
            .limit(5);

        const docs = await cursor.toArray();

        const allowedIntervals = new Set(['daily', 'daily+1', 'm116', 'w12345', 'w135', 'w12347', 'w367', 'w12347']);
        const issues = [];

        function isNameValid(name) {
            if (!Array.isArray(name)) return false;
            if (name.length === 0) return false;
            const first = name[0];
            return first && typeof first.th === 'string' && typeof first.en === 'string';
        }

        function isTimeHHMM(s) {
            return typeof s === 'string' && /^\d{2}:\d{2}$/.test(s);
        }

        docs.forEach((d) => {
            const problems = [];
            if (!isNameValid(d.name)) problems.push('name_not_array_of_th_en');
            if (!d.interval || !allowedIntervals.has(String(d.interval).trim())) problems.push('interval_invalid_or_unsupported');
            if (!d.status || (d.status !== 'active' && d.status !== undefined)) problems.push('status_not_active_or_missing');
            if (!isTimeHHMM(d.timeclose || '')) problems.push('timeclose_invalid');
            if (problems.length) {
                issues.push({ _id: d._id, problems });
            }
        });

        console.log(JSON.stringify({ sample: docs, issues }, null, 2));
    } catch (err) {
        console.error('ERROR:', err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect().catch(() => { });
    }
}

main();


