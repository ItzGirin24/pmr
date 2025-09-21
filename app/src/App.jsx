import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import LoadingScreen from './components/LoadingScreen';
import LoginPage from './pages/LoginPage';
import VotingPage from './pages/VotingPage';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';
import './App.css';

function AppContent() {
  const { currentUser, userRole, loading } = useAuth();

  // Debug logging
  console.log("AppContent - currentUser:", currentUser);
  console.log("AppContent - userRole:", userRole);
  console.log("AppContent - loading:", loading);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="app">
      <Routes>
        <Route
          path="/login"
          element={
            currentUser ? (
              <Navigate to={userRole === 'admin' ? '/admin' : '/'} replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <VotingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toast />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
