import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Redirects users without a token to "/".
// If a role is required and does not match, redirects to /my-parcels.
function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (role && userRole !== role) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}

export default ProtectedRoute;
