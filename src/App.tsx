import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { FamilyProvider } from './contexts/FamilyContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ParentView from './pages/ParentView';
import ChildView from './pages/ChildView';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  return <>{children}</>;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <FamilyProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/parent" element={
                <ProtectedRoute>
                  <ParentView />
                </ProtectedRoute>
              } />
              <Route path="/kid/:kidId" element={
                <ProtectedRoute>
                  <ChildView />
                </ProtectedRoute>
              } />
            </Routes>
          </Router>
        </FamilyProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
