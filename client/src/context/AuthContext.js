import React, { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('blog_token') || null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('blog_token');
      const storedUser = localStorage.getItem('blog_user');

      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
          // Verify with server profile to ensure token is still valid
          const profileRes = await authService.getProfile();
          if (profileRes.success) {
            setUser(profileRes.data);
            localStorage.setItem('blog_user', JSON.stringify(profileRes.data));
          }
        } catch (error) {
          console.error('Session expired or invalid:', error.message);
          // Token is invalid/expired
          localStorage.removeItem('blog_token');
          localStorage.removeItem('blog_user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    const response = await authService.login({ email, password });
    if (response.success) {
      setUser(response.data);
      setToken(response.token);
      localStorage.setItem('blog_token', response.token);
      localStorage.setItem('blog_user', JSON.stringify(response.data));
    }
    return response;
  };

  const register = async (userData) => {
    const response = await authService.register(userData);
    if (response.success) {
      setUser(response.data);
      setToken(response.token);
      localStorage.setItem('blog_token', response.token);
      localStorage.setItem('blog_user', JSON.stringify(response.data));
    }
    return response;
  };

  const logout = async () => {
    await authService.logout();
    localStorage.removeItem('blog_token');
    localStorage.removeItem('blog_user');
    setUser(null);
    setToken(null);
  };

  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
    localStorage.setItem('blog_user', JSON.stringify(updatedUserData));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
