const NodeCache = require('node-cache');

// Single shared in-memory cache instance.
// stdTTL = 60 seconds as required by Task 5(a).
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

// Single well-known key so invalidation is one cache.del().
const CACHE_KEYS = {
  HUBS_ALL: 'hubs:all',
};

module.exports = { cache, CACHE_KEYS };
