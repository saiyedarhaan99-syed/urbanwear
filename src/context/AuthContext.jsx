import React, { createContext, useContext, useEffect, useState } from 'react';
import { useConvex } from 'convex/react';
import { api } from '../../convex/_generated/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const convex = useConvex();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('uw_session_token') || null);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-validate session token on load/change
  useEffect(() => {
    const checkSession = async () => {
      setIsLoading(true);
      if (token) {
        try {
          const fetchedUser = await convex.query(api.users.getCurrentUser, { token });
          if (fetchedUser) {
            setUser(fetchedUser);
          } else {
            // Token expired or not found
            localStorage.removeItem('uw_session_token');
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.error('Session validation error:', error);
          localStorage.removeItem('uw_session_token');
          setToken(null);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };

    checkSession();
  }, [token, convex]);

  const login = (sessionToken, userData) => {
    localStorage.setItem('uw_session_token', sessionToken);
    setToken(sessionToken);
    setUser(userData);
  };

  const logout = async () => {
    if (token) {
      try {
        await convex.mutation(api.users.logoutUser, { token });
      } catch (err) {
        console.error('Logout error on backend:', err);
      }
    }
    localStorage.removeItem('uw_session_token');
    setToken(null);
    setUser(null);
  };

  const updateUserData = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, updateUserData }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
