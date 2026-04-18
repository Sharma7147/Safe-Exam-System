import React, { createContext, useState, useEffect } from 'react';
import { getLocalStorageItem, setLocalStorageItem, removeLocalStorageItem } from '../utils/helpers';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from localStorage
  useEffect(() => {
    const savedUser = getLocalStorageItem('user');
    const savedToken = localStorage.getItem('access_token');

    if (savedUser && savedToken) {
      setUser(savedUser);
      setToken(savedToken);
    }
    setLoading(false);
  }, []);

  const login = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);
    setLocalStorageItem('user', userData);
    localStorage.setItem('access_token', accessToken);
  };

  const signup = (userData, accessToken) => {
    login(userData, accessToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    removeLocalStorageItem('user');
    localStorage.removeItem('access_token');
  };

  const isAuthenticated = !!token && !!user;
  const isExaminer = user?.role === 'examiner';
  const isStudent = user?.role === 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        isAuthenticated,
        isExaminer,
        isStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
