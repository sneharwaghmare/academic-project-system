import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';

// Auth Pages
import StudentLogin from './pages/auth/StudentLogin';
import ManagerLogin from './pages/auth/ManagerLogin';
import StudentRegister from './pages/auth/StudentRegister';
import ManagerRegister from './pages/auth/ManagerRegister';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Manager Pages
import ManagerDashboard from './pages/manager/ManagerDashboard';
import StudentList from './pages/manager/StudentList';
import ProjectApprovals from './pages/manager/ProjectApprovals';
import ProjectList from './pages/manager/ProjectList';
import ProjectDetail from './pages/manager/ProjectDetail';
import PaymentManagement from './pages/manager/PaymentManagement';
import DocumentManager from './pages/manager/DocumentManager';
import TemplateManager from './pages/manager/TemplateManager';
import ReportsPage from './pages/manager/ReportsPage';
import ActivityLogsPage from './pages/manager/ActivityLogsPage';
import ManagerProfile from './pages/manager/ManagerProfile';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import ProjectRegister from './pages/student/ProjectRegister';
import MyProjects from './pages/student/MyProjects';
import StudentProjectDetail from './pages/student/StudentProjectDetail';
import StudentPayments from './pages/student/StudentPayments';
import ProjectDocuments from './pages/student/ProjectDocuments';
import ResourceCenter from './pages/student/ResourceCenter';
import StudentProfile from './pages/student/StudentProfile';

function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    const redirectUrl = allowedRole === 'manager' ? '/manager/login' : '/student/login';
    return <Navigate to={redirectUrl} state={{ from: location }} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'manager' ? '/manager/dashboard' : '/student/dashboard'} replace />;
  }

  return children;
}

function MainLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Responsive Sidebar Navigation */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Pages (SRS Section 3) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Navigate to="/student/login" replace />} />
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/manager/login" element={<ManagerLogin />} />
            <Route path="/register" element={<Navigate to="/student/register" replace />} />
            <Route path="/student/register" element={<StudentRegister />} />
            <Route path="/manager/register" element={<ManagerRegister />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Manager Protected Routes (SRS 2.1 & 3.9) */}
            <Route
              path="/manager/*"
              element={
                <ProtectedRoute allowedRole="manager">
                  <MainLayout>
                    <Routes>
                      <Route path="dashboard" element={<ManagerDashboard />} />
                      <Route path="students" element={<StudentList />} />
                      <Route path="approvals" element={<ProjectApprovals />} />
                      <Route path="projects" element={<ProjectList />} />
                      <Route path="projects/:id" element={<ProjectDetail />} />
                      <Route path="payments" element={<PaymentManagement />} />
                      <Route path="documents" element={<DocumentManager />} />
                      <Route path="templates" element={<TemplateManager />} />
                      <Route path="reports" element={<ReportsPage />} />
                      <Route path="activity-logs" element={<ActivityLogsPage />} />
                      <Route path="profile" element={<ManagerProfile />} />
                      <Route path="*" element={<Navigate to="/manager/dashboard" replace />} />
                    </Routes>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Student Protected Routes (SRS 2.2 & 3.9) */}
            <Route
              path="/student/*"
              element={
                <ProtectedRoute allowedRole="student">
                  <MainLayout>
                    <Routes>
                      <Route path="dashboard" element={<StudentDashboard />} />
                      <Route path="register-project" element={<ProjectRegister />} />
                      <Route path="my-projects" element={<MyProjects />} />
                      <Route path="projects/:id" element={<StudentProjectDetail />} />
                      <Route path="payments" element={<StudentPayments />} />
                      <Route path="documents" element={<ProjectDocuments />} />
                      <Route path="resources" element={<ResourceCenter />} />
                      <Route path="profile" element={<StudentProfile />} />
                      <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
                    </Routes>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
