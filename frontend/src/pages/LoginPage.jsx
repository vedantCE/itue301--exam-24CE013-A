import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

// LoginPage: responsive landing showcase + login/registration card.
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
      }

      // Login (also used right after registration to get the token).
      const { data } = await api.post('/auth/login', {
        email: form.email,
        password: form.password,
      });

      login({ token: data.token, customer: data.customer });
      navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="landing-grid">
      <div className="landing-hero">
        <span className="hero-badge">SwiftParcel Courier Network</span>
        <h1 className="hero-title">
          Fast, trackable parcel delivery from hub to doorstep.
        </h1>
        <p className="hero-subtitle">
          Book shipments in seconds, get instant standard or express pricing, and follow every milestone in real time.
        </p>

        <div className="truck-stage" aria-hidden="true">
          <div className="truck-sky">
            <span className="cloud cloud-1" />
            <span className="cloud cloud-2" />
            <div className="route-pills">
              <span className="route-dot is-done">Booked</span>
              <span className="route-line" />
              <span className="route-dot is-active">In-Transit</span>
              <span className="route-line" />
              <span className="route-dot">Delivered</span>
            </div>
          </div>

          <div className="truck-mover">
            <div className="speed-lines">
              <span />
              <span />
              <span />
            </div>
            <svg
              className="truck-svg"
              viewBox="0 0 240 110"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Cargo box */}
              <rect x="14" y="20" width="136" height="62" rx="8" fill="#18181b" />
              <rect x="22" y="28" width="120" height="46" rx="4" fill="#27272a" />
              {/* Brand stripe */}
              <rect x="22" y="47" width="120" height="8" rx="4" fill="#f59e0b" />
              {/* Parcel icon on cargo */}
              <rect x="34" y="34" width="24" height="20" rx="3" fill="#fef3c7" />
              <path d="M46 34V54M34 42H58" stroke="#d97706" strokeWidth="2" />

              {/* Cab */}
              <path
                d="M152 36H188C194 36 199 39 202 44L216 64C218 67 219 71 219 75V82H152V36Z"
                fill="#18181b"
              />
              {/* Windshield */}
              <path
                d="M160 43H185C189 43 192 45 194 48L204 62H160V43Z"
                fill="#e0f2fe"
              />
              {/* Headlight */}
              <rect x="213" y="67" width="6" height="7" rx="2" fill="#fbbf24" />
              {/* Chassis */}
              <rect x="12" y="79" width="210" height="7" rx="3.5" fill="#3f3f46" />

              {/* Rear wheel */}
              <g className="wheel wheel-rear">
                <circle cx="56" cy="88" r="14" fill="#18181b" />
                <circle cx="56" cy="88" r="8" fill="#e4e4e7" />
                <circle cx="56" cy="88" r="3" fill="#52525b" />
                <line x1="56" y1="80" x2="56" y2="96" stroke="#71717a" strokeWidth="1.8" />
                <line x1="48" y1="88" x2="64" y2="88" stroke="#71717a" strokeWidth="1.8" />
              </g>

              {/* Front wheel */}
              <g className="wheel wheel-front">
                <circle cx="186" cy="88" r="14" fill="#18181b" />
                <circle cx="186" cy="88" r="8" fill="#e4e4e7" />
                <circle cx="186" cy="88" r="3" fill="#52525b" />
                <line x1="186" y1="80" x2="186" y2="96" stroke="#71717a" strokeWidth="1.8" />
                <line x1="178" y1="88" x2="194" y2="88" stroke="#71717a" strokeWidth="1.8" />
              </g>
            </svg>
          </div>

          <div className="truck-road">
            <div className="road-dashes" />
          </div>
        </div>

        <div className="hero-features">
          <div className="hero-feature">
            <strong>Instant Pricing</strong>
            <span>Live standard &amp; express estimates</span>
          </div>
          <div className="hero-feature">
            <strong>Live Tracking</strong>
            <span>Step-by-step delivery milestones</span>
          </div>
          <div className="hero-feature">
            <strong>Hub Network</strong>
            <span>Reliable city-to-city dispatch</span>
          </div>
        </div>
      </div>

      <div className="landing-auth">
        <div className="card auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          <div className="auth-head">
            <h2>{mode === 'login' ? 'Welcome back' : 'Create an account'}</h2>
            <p className="muted">
              {mode === 'login'
                ? 'Sign in to manage bookings or update deliveries.'
                : 'Register as a customer to start booking parcels.'}
            </p>
          </div>

          <form className="form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <label>
                  Name
                  <input
                    name="name"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={onChange}
                    required
                  />
                </label>
                <label>
                  Phone
                  <input
                    name="phone"
                    placeholder="Optional contact number"
                    value={form.phone}
                    onChange={onChange}
                  />
                </label>
              </>
            )}

            <label>
              Email
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={onChange}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={onChange}
                required
              />
            </label>

            {error && <p className="error-text">{error}</p>}

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register & Login'}
            </button>
          </form>

          <p className="muted auth-switch">
            {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button
              type="button"
              className="link-btn"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
