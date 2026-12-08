// Generates a unique tracking id, e.g. SP + timestamp + 4 random digits -> SP17231000001234
function generateTrackingId() {
  const ts = Date.now();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SP${ts}${rand}`;
}

module.exports = { generateTrackingId };
