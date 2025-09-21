import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
    // Store the login timestamp for token expiration check
    localStorage.setItem('tokenTimestamp', Date.now().toString());
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenTimestamp');
  };

  // Check if token is expired (10 minutes)
  const isTokenExpired = () => {
    const tokenTimestamp = localStorage.getItem('tokenTimestamp');
    if (!tokenTimestamp) return true;
    
    const tokenTime = parseInt(tokenTimestamp, 10);
    const currentTime = Date.now();
    const tokenAgeMinutes = (currentTime - tokenTime) / (1000 * 60);
    
    // Token expires after 10 minutes (as set in SIMPLE_JWT settings)
    return tokenAgeMinutes >= 10;
  };

  // Load from localStorage on mount and check token expiration
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      // Check if token is expired
      if (isTokenExpired()) {
        console.log('Token expired, logging out');
        logout();
      } else {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    }
    setLoading(false);
  }, []);
  
  // Set up interval to check token expiration
  useEffect(() => {
    const checkTokenInterval = setInterval(() => {
      if (token && isTokenExpired()) {
        console.log('Token expired during session, logging out');
        logout();
      }
    }, 60000); // Check every minute
    
    return () => clearInterval(checkTokenInterval);
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
