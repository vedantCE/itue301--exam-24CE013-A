const { EventEmitter } = require('events');

// Custom event emitter for asynchronous background work (Task 5c).
class ParcelEventEmitter extends EventEmitter {}

// Single shared instance exported across the app.
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
