import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('warrantyvault_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then((response) => setUser(response.data.user))
      .catch(() => {
        localStorage.removeItem('warrantyvault_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function saveSession(token, nextUser) {
    localStorage.setItem('warrantyvault_token', token);
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem('warrantyvault_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
