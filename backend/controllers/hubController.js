const Hub = require('../models/Hub');
const { cache, CACHE_KEYS } = require('../utils/cache');

// GET /api/v1/hubs  (public) - cached with node-cache, 60s TTL.
// Adds X-Cache: HIT (from cache) or MISS (from MongoDB).
async function listHubs(req, res, next) {
  try {
    const cached = cache.get(CACHE_KEYS.HUBS_ALL);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, source: 'cache', hubs: cached });
    }

    const hubs = await Hub.find().sort({ createdAt: 1 }).lean();
    cache.set(CACHE_KEYS.HUBS_ALL, hubs); // stores for 60 seconds
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, source: 'db', hubs });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/hubs/:id  (agent) - toggle isOperational + invalidate cache.
async function toggleHub(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate the cached hubs list so the next GET is a MISS showing the update.
    cache.del(CACHE_KEYS.HUBS_ALL);

    return res.status(200).json({ success: true, hub });
  } catch (err) {
    next(err);
  }
}

module.exports = { listHubs, toggleHub };
