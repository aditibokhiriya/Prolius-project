import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    // Redirect unauthenticated users to the login page
    return <Navigate to="/login" replace />;
  }

  // If authenticated, render the child components (the protected route)
  return children;
};

export default ProtectedRoute;
