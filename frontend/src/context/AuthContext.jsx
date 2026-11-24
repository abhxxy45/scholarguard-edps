import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('edps_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('edps_token') || null);
  const [loading, setLoading] = useState(true);

  // Theme state: 'light' by default per specification
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('edps_theme') || 'light';
  });

  // Apply theme to HTML document element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('edps_theme', theme);
  }, [theme]);

  const setTheme = (newTheme) => {
    const target = newTheme === 'dark' ? 'dark' : 'light';
    setThemeState(target);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    // Check current token validity on startup
    if (token) {
      apiClient.get('/auth/me')
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('edps_user', JSON.stringify(res.data));
        })
        .catch(() => {
          // Token is expired or invalid
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleAuthSuccess = (data) => {
    setToken(data.token);
    setUser(data);
    localStorage.setItem('edps_token', data.token);
    localStorage.setItem('edps_user', JSON.stringify(data));
  };

  const parseAuthError = (error, defaultMsg) => {
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return 'Cannot connect to backend server. Please verify Spring Boot API is running on port 8081.';
    }
    const status = error.response?.status;
    if (status === 502 || status === 503 || status === 504 || (status === 500 && !error.response?.data?.message)) {
      return 'Backend API is currently starting up (Port 8081). Please wait a few seconds and try again.';
    }
    return error.response?.data?.message || defaultMsg;
  };

  // 1. Generic Login (backward compatibility)
  const login = async (usernameOrEmail, password) => {
    try {
      const response = await apiClient.post('/auth/login', {
        usernameOrEmail: usernameOrEmail ? usernameOrEmail.trim() : '',
        password,
      });
      handleAuthSuccess(response.data);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: parseAuthError(error, 'Invalid credentials.') };
    }
  };

  // 2. Dedicated Student Login (Full Name + Roll Number)
  const loginStudent = async (fullName, rollNumber) => {
    try {
      const response = await apiClient.post('/auth/student/login', {
        fullName: fullName ? fullName.trim() : '',
        rollNumber: rollNumber ? rollNumber.trim() : '',
      });
      handleAuthSuccess(response.data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: parseAuthError(error, 'Student authentication failed. Please verify your Full Name and Roll Number.')
      };
    }
  };

  // 3. Dedicated Faculty Login (Full Name + Faculty ID Number)
  const loginFaculty = async (fullName, facultyId) => {
    try {
      const response = await apiClient.post('/auth/faculty/login', {
        fullName: fullName ? fullName.trim() : '',
        facultyId: facultyId ? facultyId.trim() : '',
      });
      handleAuthSuccess(response.data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: parseAuthError(error, 'Faculty authentication failed. Please verify your Full Name and Faculty ID.')
      };
    }
  };

  // 4. Dedicated Admin Login (Login ID + Password)
  const loginAdmin = async (usernameOrEmail, password) => {
    try {
      const response = await apiClient.post('/auth/admin/login', {
        usernameOrEmail: usernameOrEmail ? usernameOrEmail.trim() : '',
        password,
      });
      handleAuthSuccess(response.data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: parseAuthError(error, 'Administrative authentication failed. Please verify your Login ID and Password.')
      };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await apiClient.post('/auth/logout');
      }
    } catch (e) {
      console.warn('Logout API failed or server unreachable:', e.message);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('edps_token');
      localStorage.removeItem('edps_user');
    }
  };

  const hasRole = (requiredRole) => {
    if (!user || !user.role) return false;
    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(user.role);
    }
    return user.role === requiredRole;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        role: user?.role || null,
        loading,
        theme,
        setTheme,
        toggleTheme,
        login,
        loginStudent,
        loginFaculty,
        loginAdmin,
        logout,
        hasRole,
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

export default AuthContext;
