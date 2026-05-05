const http = require('http');
const https = require('https');
const chalk = require('chalk');
const cache = require('./cache');

function startServer(port, origin, ttl) {
    const client = origin.startsWith('https') ? https : http;

    http.createServer((req, res) => {
        if (req.method !== 'GET') {
            console.log(chalk.gray(`[BYPASS] ${req.method} ${req.url}`));
            return forwardToOrigin(req, res, client, origin, false);
        }

        const fullUrl = `${origin}${req.url}`;
        const cached = cache.get(fullUrl, ttl);

        if (cached) {
            console.log(chalk.green(`[HIT] ${req.url}`));
            res.writeHead(cached.status, { ...cached.headers, 'X-Cache': 'HIT' });
            return cached.bodyStream.pipe(res);
        }

        console.log(chalk.yellow(`[MISS] ${req.url}`));
        forwardToOrigin(req, res, client, origin, true);

    }).listen(port, () => {
        console.log(chalk.cyan.bold(`\n🚀 Caching Proxy Live`));
        console.log(chalk.cyan(`Port: ${port} | Origin: ${origin} | TTL: ${ttl}s\n`));
    });
}

function forwardToOrigin(req, res, client, origin, shouldCache) {
    const fullUrl = `${origin}${req.url}`;

    client.get(fullUrl, (originRes) => {
        res.writeHead(originRes.statusCode, {
            ...originRes.headers,
            'X-Cache': 'MISS'
        });

        if (shouldCache && originRes.statusCode === 200) {
            const cacheWriter = cache.saveMeta(fullUrl, originRes.statusCode, originRes.headers);
            // Split the stream: send to disk AND send to the user
            originRes.pipe(cacheWriter); 
            originRes.pipe(res);         
        } else {
            originRes.pipe(res);
        }
    }).on('error', (err) => {
        console.log(chalk.red(`[ERROR] ${err.message}`));
        res.writeHead(500);
        res.end(`Proxy Error: ${err.message}`);
    });
}

module.exports = { startServer };