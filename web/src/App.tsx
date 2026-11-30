import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { AuthProvider, ProtectedRoute } from './context';
import { AdminPage } from './pages/AdminPage';
import { DatasetsPage } from './pages/DatasetsPage';
import { IncidentDetailsPage } from './pages/IncidentDetailsPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { LoginPage } from './pages/LoginPage';
import { MyIncidentsPage } from './pages/MyIncidentsPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportIncidentPage } from './pages/ReportIncidentPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<DatasetsPage />} />
            <Route path="/datasets" element={<DatasetsPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/incidents/:id" element={<IncidentDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/report"
              element={
                <ProtectedRoute>
                  <ReportIncidentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-incidents"
              element={
                <ProtectedRoute>
                  <MyIncidentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
