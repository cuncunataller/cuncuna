import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AdminLayout from './AdminLayout';
import CategoryPage from './CategoryPage';
import LogoPage from './LogoPage';
import TeamPage from './TeamPage';
import CompositionsPage from './CompositionsPage';
import ResourcesPage from './ResourcesPage';
import LocationsPage from './LocationsPage';

export default function AdminApp() {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="gallery" replace />} />
        <Route path="logo" element={<LogoPage />} />
        <Route path="hero" element={<Navigate to="/admin/gallery" replace />} />
        <Route path="process" element={<Navigate to="/admin/compositions" replace />} />
        <Route path="gallery" element={<CategoryPage key="gallery" category="gallery" />} />
        <Route path="compositions" element={<CompositionsPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="locations" element={<LocationsPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="group" element={<Navigate to="/admin/team" replace />} />
        <Route path="*" element={<Navigate to="gallery" replace />} />
      </Route>
    </Routes>
  );
}
