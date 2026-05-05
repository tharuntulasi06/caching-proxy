const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CACHE_DIR = path.join(__dirname, '../.cache');

if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function getCachePath(url) {
    const hash = crypto.createHash('md5').update(url).digest('hex');
    return {
        meta: path.join(CACHE_DIR, `${hash}.json`),
        body: path.join(CACHE_DIR, `${hash}.bin`)
    };
}

module.exports = {
    get: (url, ttlSeconds) => {
        const paths = getCachePath(url);
        if (!fs.existsSync(paths.meta) || !fs.existsSync(paths.body)) return null;

        const meta = JSON.parse(fs.readFileSync(paths.meta, 'utf8'));
        const ageInSeconds = (Date.now() - meta.cachedAt) / 1000;

        // TTL Logic: If current time exceeds the stored time + TTL, it's a MISS
        if (ageInSeconds > ttlSeconds) return null; 

        return {
            ...meta,
            bodyStream: fs.createReadStream(paths.body)
        };
    },
    saveMeta: (url, status, headers) => {
        const paths = getCachePath(url);
        const meta = { status, headers, cachedAt: Date.now() };
        fs.writeFileSync(paths.meta, JSON.stringify(meta, null, 2));
        return fs.createWriteStream(paths.body); // Return stream for the body
    },
    clear: () => {
        if (fs.existsSync(CACHE_DIR)) {
            fs.readdirSync(CACHE_DIR).forEach(f => fs.unlinkSync(path.join(CACHE_DIR, f)));
        }
    }
};