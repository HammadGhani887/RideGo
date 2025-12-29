import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from './context/AdminContext';
import Layout from './components/Layout';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import DriversScreen from './screens/DriversScreen';
import VehiclesScreen from './screens/VehiclesScreen';
import PricingScreen from './screens/PricingScreen';
import RidesScreen from './screens/RidesScreen';
import MonitoringScreen from './screens/MonitoringScreen';
import NotificationsScreen from './screens/NotificationsScreen';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAdmin();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function AppRoutes() {
  const { isAuthenticated } = useAdmin();
  
  return (
    <Routes>
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginScreen />} 
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardScreen />} />
        <Route path="drivers" element={<DriversScreen />} />
        <Route path="vehicles" element={<VehiclesScreen />} />
        <Route path="pricing" element={<PricingScreen />} />
        <Route path="rides" element={<RidesScreen />} />
        <Route path="monitoring" element={<MonitoringScreen />} />
        <Route path="notifications" element={<NotificationsScreen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AdminProvider>
        <AppRoutes />
      </AdminProvider>
    </BrowserRouter>
  );
}

export default App;
