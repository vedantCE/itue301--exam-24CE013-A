import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_FILTERS = ['All', ...STATUS_FLOW, 'cancelled'];

const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

function getNextStatus(currentStatus) {
  const idx = STATUS_FLOW.indexOf(currentStatus);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

// AgentPanel: lazy-loaded, agent-only. Lists all parcels and moves them forward in status.
function AgentPanel() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  const handleUnauthorized = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api.get('/parcels')
      .then(({ data }) => {
        if (active) setParcels(data.parcels || []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) {
          handleUnauthorized();
        } else {
          setError(err.response?.data?.message || 'Unable to load parcels. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setUpdatingId(parcel._id);
    setError('');
    try {
      const { data } = await api.patch(`/parcels/${parcel._id}/status`, { status: nextStatus });
      setParcels((prev) =>
        prev.map((p) =>
          p._id === data.parcel._id
            ? { ...p, ...data.parcel, originHubId: p.originHubId, customerId: p.customerId }
            : p
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
      } else {
        setError(err.response?.data?.message || 'Unable to update parcel status.');
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleParcels = filter === 'All'
    ? parcels
    : parcels.filter((p) => p.status === filter);

  const summaryItems = [
    { key: 'All', label: 'All Parcels', count: parcels.length },
    ...STATUS_FLOW.map((status) => ({
      key: status,
      label: status,
      count: parcels.filter((p) => p.status === status).length,
    })),
  ];

  return (
    <div className="page">
      <div className="page-head">
        <h1>Agent Panel</h1>
        <label className="filter">
          Status:
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {!loading && (
        <div className="stats-grid">
          {summaryItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`stat-card ${filter === item.key ? 'is-active' : ''}`}
              onClick={() => setFilter(item.key)}
            >
              <span className="stat-label">{item.label}</span>
              <span className="stat-value">{item.count}</span>
            </button>
          ))}
        </div>
      )}

      {loading && <p className="muted">Loading parcels…</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && visibleParcels.length === 0 && (
        <p className="muted">No parcels to show.</p>
      )}

      <div className="parcel-grid">
        {visibleParcels.map((parcel) => {
          const nextStatus = getNextStatus(parcel.status);
          const badgeColor = STATUS_COLORS[parcel.status] || '#6b7280';

          return (
            <div key={parcel._id} className="parcel-card">
              <div className="parcel-card-head">
                <span className="tracking-id">{parcel.trackingId}</span>
                <div className="parcel-tags">
                  {parcel.serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
                  <span className="status-pill" style={{ backgroundColor: badgeColor }}>
                    {parcel.status}
                  </span>
                </div>
              </div>

              <div className="parcel-card-body">
                {parcel.customerId?.name && (
                  <div className="parcel-row">
                    <span className="label">Customer</span>
                    <span className="value">{parcel.customerId.name}</span>
                  </div>
                )}
                {parcel.originHubId?.city && (
                  <div className="parcel-row">
                    <span className="label">Origin</span>
                    <span className="value">{parcel.originHubId.city}</span>
                  </div>
                )}
                <div className="parcel-row">
                  <span className="label">Destination</span>
                  <span className="value">{parcel.destinationCity}</span>
                </div>
                <div className="parcel-row">
                  <span className="label">Weight</span>
                  <span className="value">{parcel.weightKg} kg</span>
                </div>
                <div className="parcel-row">
                  <span className="label">Charge</span>
                  <span className="value">₹{parcel.charge}</span>
                </div>
              </div>

              {nextStatus && (
                <button
                  className="btn btn-primary"
                  disabled={updatingId === parcel._id}
                  onClick={() => handleAdvanceStatus(parcel)}
                >
                  {updatingId === parcel._id ? 'Updating…' : `Mark ${nextStatus}`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AgentPanel;
