import React, { createContext, useState, useContext, useEffect } from 'react';
import axiosInstance from '../utils/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const { data } = await axiosInstance.get('/auth/me');
      setUser(data.user);
    } catch (error) {
      console.error('Fetch user error:', error);
      localStorage.removeItem('token');
      delete axiosInstance.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const { data } = await axiosInstance.post('/auth/login', {
        email,
        password,
      });
      localStorage.setItem('token', data.token);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      setUser(data.user);
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const { data } = await axiosInstance.post('/auth/admin/login', {
        email,
        password,
      });
      localStorage.setItem('token', data.token);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      setUser({ ...data.admin, role: 'admin' });
      return data;
    } catch (error) {
      console.error('Admin login error:', error);
      throw error;
    }
  };

  const register = async (fullName, email, password) => {
    try {
      const { data } = await axiosInstance.post('/auth/register', {
        fullName,
        email,
        password
      });
      
      if (!data || !data.token) {
        throw new Error('Invalid response from server');
      }

      // After successful registration, store token and set user
      localStorage.setItem('token', data.token);
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      setUser(data.user);
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      if (error.response?.data?.message) {
        throw { message: error.response.data.message };
      } else if (error.message) {
        throw { message: error.message };
      } else {
        throw { message: 'Failed to create account. Please try again.' };
      }
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('token');
      delete axiosInstance.defaults.headers.common['Authorization'];
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value = {
    user,
    login,
    adminLogin,
    register,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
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
