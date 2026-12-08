import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// NavBar uses Link for client-side navigation (no full-page reload).
function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">SwiftParcel</Link>
      </div>
      <div className="navbar-links">
        {token ? (
          <>
            {role !== 'agent' && (
              <>
                <NavLink to="/book">Book Parcel</NavLink>
                <NavLink to="/my-parcels">My Parcels</NavLink>
              </>
            )}
            {role === 'agent' && <NavLink to="/agent">Agent Panel</NavLink>}
            <span className="navbar-user">{customer?.name} ({role})</span>
            <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <NavLink to="/">Login</NavLink>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
