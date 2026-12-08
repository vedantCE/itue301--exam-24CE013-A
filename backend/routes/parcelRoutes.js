const express = require('express');
const router = express.Router();
const {
  bookParcel,
  myParcels,
  allParcels,
  cancelParcel,
  updateStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

// Customer: book a parcel
router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);

// Customer: list own parcels
router.get('/my', authGuard, authorize('customer'), myParcels);

// Owner: cancel own parcel
router.patch('/:id/cancel', authGuard, authorize('customer'), cancelParcel);

// Agent: list all parcels
router.get('/', authGuard, authorize('agent'), allParcels);

// Agent: move parcel to the next status
router.patch('/:id/status', authGuard, authorize('agent'), updateStatus);

module.exports = router;
