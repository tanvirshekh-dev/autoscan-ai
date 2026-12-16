import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import HowItWorksPage from './pages/HowItWorksPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardOverviewPage from './pages/DashboardOverviewPage';
import VehiclesPage from './pages/VehiclesPage';
import NewInspectionPage from './pages/NewInspectionPage';
import InspectionProcessingPage from './pages/InspectionProcessingPage';
import InspectionResultPage from './pages/InspectionResultPage';
import InspectionReportPreviewPage from './pages/InspectionReportPreviewPage';
import InspectionHistoryPage from './pages/InspectionHistoryPage';
import RepairEstimatesPage from './pages/RepairEstimatesPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Marketing & Auth Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected User Dashboard Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/vehicles"
              element={
                <ProtectedRoute>
                  <VehiclesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/inspections/new"
              element={
                <ProtectedRoute>
                  <NewInspectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/inspections/:id/processing"
              element={
                <ProtectedRoute>
                  <InspectionProcessingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/inspections/:id"
              element={
                <ProtectedRoute>
                  <InspectionResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/inspections/:id/report"
              element={
                <ProtectedRoute>
                  <InspectionReportPreviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/history"
              element={
                <ProtectedRoute>
                  <InspectionHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/reports"
              element={
                <ProtectedRoute>
                  <InspectionHistoryPage reportsOnly />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/estimates"
              element={
                <ProtectedRoute>
                  <RepairEstimatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/profile"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage tab="profile" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/settings"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage tab="settings" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/plans"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage tab="plans" />
                </ProtectedRoute>
              }
            />

            {/* Role-Protected Admin Console */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
