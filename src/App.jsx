import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Inventario from './pages/Inventario';
import MisPrestamos from './pages/MisPrestamos';
import AdminMaterial from './pages/AdminMaterial';
import AdminRecepcion from './pages/AdminRecepcion';
import AdminUsuarios from './pages/AdminUsuarios';
import AccesoRestringido from './pages/AccesoRestringido';

function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loadingSession } = useAuth();

  if (loadingSession) {
    return <p className="workspace-container page-subtitle">Verificando sesión...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (requireAdmin && user.rol !== 'ADMIN') {
    return <Navigate to="/acceso-restringido" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/acceso-restringido" element={<AccesoRestringido />} />

          <Route
            path="/inventario"
            element={
              <ProtectedRoute>
                <Inventario />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-prestamos"
            element={
              <ProtectedRoute>
                <MisPrestamos />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminMaterial />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/recepcion"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminRecepcion />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminUsuarios />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/inventario" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}