import { useEffect, useState } from 'react';
import api from '../api/client.js';

// Same rule as the server (used only for the live estimate, not for the saved charge).
function computeCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}

// BookParcelPage: controlled form + live estimated charge derived during render.
function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/hubs')
      .then(({ data }) => { if (active) setHubs(data.hubs || []); })
      .catch(() => { if (active) setError('Unable to load hubs. Please try again.'); })
      .finally(() => { if (active) setHubsLoading(false); });
    return () => { active = false; };
  }, []);

  // Derived during render from the other state values (NOT a separate state variable).
  const weightNum = Number(weightKg);
  const estimate = weightKg !== '' && !Number.isNaN(weightNum) ? computeCharge(weightNum, serviceType) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/parcels', {
        originHubId,
        destinationCity,
        weightKg: weightNum,
        serviceType,
      });
      setTrackingId(data.parcel.trackingId);
      // reset the form
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
      setOriginHubId('');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page page-narrow">
      <h1>Book a Parcel</h1>

      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Origin Hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required disabled={hubsLoading}>
            <option value="">{hubsLoading ? 'Loading hubs…' : 'Select a hub'}</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} — {hub.city}{hub.isOperational ? '' : ' (closed)'}
              </option>
            ))}
          </select>
        </label>

        <label>
          Destination City
          <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>

        <label>
          Service Type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">standard</option>
            <option value="express">express</option>
          </select>
        </label>

        <p className="estimate">Estimated charge: ₹{estimate ?? '—'}</p>

        {error && <p className="error-text">{error}</p>}
        {trackingId && (
          <p className="success-text">Booked! Your tracking ID is <strong>{trackingId}</strong></p>
        )}

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Booking…' : 'Book Parcel'}
        </button>
      </form>
    </div>
  );
}

export default BookParcelPage;
