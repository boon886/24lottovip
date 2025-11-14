/**
 * แปลงสตริงอีโมจิรูปแบบต่าง ๆ ให้เป็นตัวอักษรยูนิโค้ดจริง
 * @param {string} raw - สตริงอีโมจิในรูปแบบต่างๆ
 * @returns {string|null} - อีโมจิในรูปแบบยูนิโค้ด หรือ null ถ้าไม่สามารถแปลงได้
 */
function normalizeEmoji(raw) {
    if (!raw || typeof raw !== 'string') return null;

    // กรณีมี HTML entity เช่น &#x1F1EF;&#x1F1F5;
    if (raw.includes('&#x')) {
        const matches = raw.match(/&#x([0-9A-Fa-f]+);/g);
        if (matches) {
            const codePoints = matches.map(m => parseInt(m.replace(/&#x|;/g, ''), 16));
            try { return String.fromCodePoint(...codePoints); } catch (_) { /* noop */ }
        }
    }

    // กรณีรูปแบบ U+XXXX หรือ U+XXXX U+YYYY
    if (/U\+[0-9A-Fa-f]+/.test(raw)) {
        const parts = raw.split(/\s+/).map(p => p.replace(/^U\+/i, ''));
        const codePoints = parts.map(h => parseInt(h, 16)).filter(n => !Number.isNaN(n));
        try { return String.fromCodePoint(...codePoints); } catch (_) { /* noop */ }
    }

    // กรณีเป็นโค้ดเฮกซ์คั่นด้วยขีด เช่น 1F1EF-1F1F5
    if (/^[0-9A-Fa-f]{4,}(?:-[0-9A-Fa-f]{4,})+$/.test(raw)) {
        const codePoints = raw.split('-').map(h => parseInt(h, 16));
        try { return String.fromCodePoint(...codePoints); } catch (_) { /* noop */ }
    }

    // กรณีมี \uXXXX หรือ \u{XXXX}
    try {
        // แทนที่รูปแบบ \u{XXXX} เป็นโค้ดจริง
        const replaced = raw
            .replace(/\\u\{([0-9A-Fa-f]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
            .replace(/\\u([0-9A-Fa-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
        return replaced;
    } catch (_) { /* noop */ }

    // ถ้าเป็นอีโมจิอยู่แล้ว ให้คืนค่าเดิม
    return raw;
}

module.exports = {
    normalizeEmoji
};

