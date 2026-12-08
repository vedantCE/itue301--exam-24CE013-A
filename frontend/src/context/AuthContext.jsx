import { createContext, useContext, useState } from 'react';

// Global auth state: { customer, token, role } + login() / logout()
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sp_token') || null);
  const [customer, setCustomer] = useState(() => {
    const raw = localStorage.getItem('sp_customer');
    return raw ? JSON.parse(raw) : null;
  });

  const role = customer ? customer.role : null;

  // Called after a successful login/register response.
  const login = ({ token: newToken, customer: newCustomer }) => {
    setToken(newToken);
    setCustomer(newCustomer);
    localStorage.setItem('sp_token', newToken);
    localStorage.setItem('sp_customer', JSON.stringify(newCustomer));
  };

  const logout = () => {
    setToken(null);
    setCustomer(null);
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_customer');
  };

  const value = { customer, token, role, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}
