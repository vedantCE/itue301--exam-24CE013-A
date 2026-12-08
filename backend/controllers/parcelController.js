const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const { computeCharge } = require('../utils/charge');
const { generateTrackingId } = require('../utils/trackingId');
const parcelEvents = require('../events/parcelEvents');

// Allowed forward-only status flow
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels  (customer) - book a parcel.
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

    // (a) origin hub must exist and be operational
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist' });
    }
    if (!hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub is not operational' });
    }

    // (b) charge computed on the server, ignoring any client-sent charge
    // (c) unique trackingId
    const charge = computeCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    // (c / Task 5c) fire-and-forget event; response is NOT awaited on this.
    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown',
    });

    // (d) save and return 201
    return res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/parcels/my  (customer widely) - logged-in customer's parcels.
async function myParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    return res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/parcels/:id/cancel  (owner only) - allowed only when status is booked.
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    // 403 if the requester is not the owner
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only a booked parcel can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    return res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/parcels  (agent) - all parcels, newest first.
async function allParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({})
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');
    return res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/parcels/:id/status  (agent) - forward-only status change.
async function updateStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(status);

    // accept a move only when the new index equals the current index + 1
    if (nextIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'`,
      });
    }

    parcel.status = status;
    await parcel.save();
    return res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
}

module.exports = { bookParcel, myParcels, allParcels, cancelParcel, updateStatus, FLOW };
