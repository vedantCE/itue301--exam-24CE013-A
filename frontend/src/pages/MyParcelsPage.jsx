import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

// MyParcelsPage: fetches the customer's parcels, supports a client-side status filter,
// and cancels a parcel by updating it in state from the response.
function MyParcelsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const handleUnauthorized = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api.get('/parcels/my')
      .then(({ data }) => { if (active) setParcels(data.parcels || []); })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) {
          handleUnauthorized();
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cancel: find the parcel by trackingId, call the API, update that parcel in state.
  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;
    try {
      const { data } = await api.patch(`/parcels/${target._id}/cancel`);
      setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
      } else {
        alert(err.response?.data?.message || 'Unable to cancel the parcel.');
      }
    }
  };

  // Derived at render time; the full array stays in state (no new API request).
  const visibleParcels = filter === 'All'
    ? parcels
    : parcels.filter((p) => p.status === filter);

  return (
    <div className="page">
      <div className="page-head">
        <h1>My Parcels</h1>
        <label className="filter">
          Status:
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="muted">Loading your parcels…</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && visibleParcels.length === 0 && (
        <p className="muted">No parcels to show.</p>
      )}

      <div className="parcel-grid">
        {visibleParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}

export default MyParcelsPage;
