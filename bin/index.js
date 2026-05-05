#!/usr/bin/env node
const { program } = require('commander');
const { startServer } = require('../lib/server');
const cache = require('../lib/cache');

program
    .name('caching-proxy')
    .option('-p, --port <number>', 'Port to run on', 3000)
    .option('-o, --origin <url>', 'Origin server URL')
    .option('-t, --ttl <seconds>', 'Cache TTL in seconds', 60)
    .option('--clear-cache', 'Clear cache and exit');

program.parse(process.argv);
const options = program.opts();

if (options.clearCache) {
    cache.clear();
    console.log('Cache cleared.');
    process.exit(0);
}

if (!options.origin) {
    console.error('Error: --origin is required');
    process.exit(1);
}

startServer(Number(options.port), options.origin, Number(options.ttl));