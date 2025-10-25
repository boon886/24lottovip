/*
  Fix lottos data consistency:
  - Normalize name to array of { th, en }
  - Set openTime = "04:00"
  - Set closeTime = timeclose
  - Keep other fields unchanged
  - Backup original file before writing
*/

const fs = require('fs');
const path = require('path');

const TARGET_PATH = path.resolve(process.cwd(), 'max_lotto-db', 'max_lotto.lottos.json');
const BACKUP_SUFFIX = `.backup.${new Date().toISOString().replace(/[:]/g, '-')}`;

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeName(name) {
    // Accept name as array of objects or single object with th/en or string
    if (Array.isArray(name)) {
        // Ensure each entry has th/en and is object
        return name.map((entry) => {
            if (typeof entry === 'string') {
                return { th: entry, en: entry };
            }
            if (isPlainObject(entry)) {
                const th = entry.th ?? (typeof entry.en === 'string' ? entry.en : '');
                const en = entry.en ?? th;
                return { th, en };
            }
            // Fallback
            return { th: String(entry ?? ''), en: String(entry ?? '') };
        });
    }

    if (isPlainObject(name)) {
        const th = name.th ?? (typeof name.en === 'string' ? name.en : '');
        const en = name.en ?? th;
        return [{ th, en }];
    }

    if (typeof name === 'string') {
        return [{ th: name, en: name }];
    }

    return [{ th: '', en: '' }];
}

function run() {
    if (!fs.existsSync(TARGET_PATH)) {
        console.error('Target file not found:', TARGET_PATH);
        process.exit(1);
    }

    const raw = fs.readFileSync(TARGET_PATH, 'utf8');
    let data;
    try {
        data = JSON.parse(raw);
    } catch (e) {
        console.error('Failed to parse JSON. Ensure the file is a valid JSON array.');
        throw e;
    }

    if (!Array.isArray(data)) {
        console.error('Unexpected JSON shape. Expected an array.');
        process.exit(1);
    }

    let changedCount = 0;
    let nameFixed = 0;
    let openTimeFixed = 0;
    let closeTimeFixed = 0;

    const fixed = data.map((doc) => {
        const next = { ...doc };

        // name normalization
        const normalizedName = normalizeName(next.name);
        const nameChanged = JSON.stringify(normalizedName) !== JSON.stringify(next.name);
        if (nameChanged) {
            next.name = normalizedName;
            nameFixed += 1;
        }

        // openTime -> "04:00"
        if (next.openTime !== '04:00') {
            next.openTime = '04:00';
            openTimeFixed += 1;
        }

        // closeTime = timeclose (as-is)
        const desiredCloseTime = typeof next.timeclose === 'string' ? next.timeclose : '';
        if (next.closeTime !== desiredCloseTime) {
            next.closeTime = desiredCloseTime;
            closeTimeFixed += 1;
        }

        if (nameChanged || next.openTime === '04:00' || next.closeTime === desiredCloseTime) {
            changedCount += 1;
        }

        return next;
    });

    // backup
    const backupPath = TARGET_PATH + BACKUP_SUFFIX;
    fs.writeFileSync(backupPath, raw, 'utf8');

    // write new
    fs.writeFileSync(TARGET_PATH, JSON.stringify(fixed, null, 2) + '\n', 'utf8');

    console.log('✅ Done fixing lottos');
    console.log('File:', TARGET_PATH);
    console.log('Backup:', backupPath);
    console.log('Total records:', data.length);
    console.log('Changed records:', changedCount);
    console.log(' - name normalized:', nameFixed);
    console.log(' - openTime set to 04:00:', openTimeFixed);
    console.log(' - closeTime set from timeclose:', closeTimeFixed);
}

run();


