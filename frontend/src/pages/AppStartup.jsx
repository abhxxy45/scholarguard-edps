import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StartupAnimation from '../components/common/StartupAnimation';
import Login from './Login';

export default function AppStartup() {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [animationFinished, setAnimationFinished] = useState(false);

  // If user is authenticated and animation has finished, navigate to role dashboard
  if (animationFinished && isAuthenticated && user?.role) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'FACULTY') return <Navigate to="/faculty" replace />;
    if (user.role === 'STUDENT') return <Navigate to="/student" replace />;
  }

  // If animation is done and user is not authenticated, show the Login page
  if (animationFinished) {
    return <Login />;
  }

  // Otherwise, render the Startup Animation
  return (
    <StartupAnimation
      isReady={!authLoading}
      onComplete={() => setAnimationFinished(true)}
    />
  );
}
