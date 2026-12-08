// Presentational component: receives data + onCancel callback, never calls the API itself.
const STATUS_COLORS = {
  booked: '#2563eb',              // blue
  'in-transit': '#ea580c',        // orange
  'out-for-delivery': '#7c3aed',  // purple
  delivered: '#16a34a',           // green
  cancelled: '#6b7280',           // grey
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';
  const isExpress = serviceType === 'express';

  return (
    <div className="parcel-card">
      <div className="parcel-card-head">
        <span className="tracking-id">{trackingId}</span>
        <div className="parcel-tags">
          {isExpress && <span className="tag-express">EXPRESS</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-row">
          <span className="label">Destination</span>
          <span className="value">{destinationCity}</span>
        </div>
        <div className="parcel-row">
          <span className="label">Weight</span>
          <span className="value">{weightKg} kg</span>
        </div>
        <div className="parcel-row">
          <span className="label">Service</span>
          <span className="value">{serviceType}</span>
        </div>
        <div className="parcel-row">
          <span className="label">Charge</span>
          <span className="value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <button className="btn btn-danger" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
