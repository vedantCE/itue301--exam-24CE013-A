// Validates the POST /parcels body before any database call.
// Returns 400 if destinationCity is empty, weightKg is not a number, or serviceType is not allowed.
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!destinationCity || String(destinationCity).trim() === '') {
    errors.push('destinationCity must not be empty');
  }

  const weight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || Number.isNaN(weight) || !Number.isFinite(weight)) {
    errors.push('weightKg must be a number');
  }

  if (!['standard', 'express'].includes(serviceType)) {
    errors.push("serviceType must be either 'standard' or 'express'");
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(', ') });
  }

  next();
}

module.exports = validateParcel;
