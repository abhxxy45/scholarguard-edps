import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner size="fullscreen" message="Validating institutional security context..." />;
  }

  if (!isAuthenticated) {
    let redirectTarget = '/';
    if (location.pathname.startsWith('/student')) redirectTarget = '/login/student';
    else if (location.pathname.startsWith('/faculty')) redirectTarget = '/login/faculty';
    else if (location.pathname.startsWith('/admin')) redirectTarget = '/login/admin';
    return <Navigate to={redirectTarget} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
