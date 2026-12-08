const parcelEvents = require('../events/parcelEvents');

// Simulated async work: pretend an SMS gateway takes 2 seconds.
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Handles the parcel-booked event asynchronously.
// Registered once at server start (see server.js). Must never crash the server.
parcelEvents.on('parcel-booked', async (payload) => {
  const { trackingId, destinationCity, customerEmail } = payload || {};
  try {
    console.log(`[NOTIFY] start  tracking=${trackingId} to=${destinationCity} email=${customerEmail} at=${new Date().toISOString()}`);
    await delay(2000);
    console.log(`[NOTIFY] done   tracking=${trackingId} (SMS simulated) at=${new Date().toISOString()}`);
  } catch (err) {
    // Errors in the listener are caught and logged, never crash the server.
    console.error('[NOTIFY] error', err.message);
  }
});

module.exports = parcelEvents;
