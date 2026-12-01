import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    const centerLabel =
      pathname === '/register'
        ? 'REGISTRO / NUEVO USUARIO'
        : 'ACCESO / USUARIO Y ADMIN';

    return (
      <header className="cancha-header">
        <Link to="/login" className="brand-logo">
          cancha
        </Link>
        <span className="header-center-tag">{centerLabel}</span>
        <span className="header-right">Universidad Tecnológica El Retoño</span>
      </header>
    );
  }

  const isAdmin = user.rol === 'ADMIN';

  return (
    <header className="cancha-header">
      <Link to={isAdmin ? '/admin' : '/inventario'} className="brand-logo">
        cancha
      </Link>

      <nav className="header-nav">
        {isAdmin ? (
          <>
            <Link
              to="/admin"
              className={`nav-pill ${pathname.startsWith('/admin') && !pathname.includes('recepcion') && !pathname.includes('usuarios') ? 'active' : ''}`}
            >
              Material
            </Link>
            <Link
              to="/admin/recepcion"
              className={`nav-pill ${pathname.includes('recepcion') ? 'active' : ''}`}
            >
              Recepción
            </Link>
            <Link
              to="/admin/usuarios"
              className={`nav-pill ${pathname.includes('usuarios') ? 'active' : ''}`}
            >
              Usuarios
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/inventario"
              className={`nav-pill ${pathname.startsWith('/inventario') ? 'active' : ''}`}
            >
              Inventario
            </Link>
            <Link
              to="/mis-prestamos"
              className={`nav-pill ${pathname.startsWith('/mis-prestamos') ? 'active' : ''}`}
            >
              Mis préstamos
            </Link>
          </>
        )}
      </nav>

      <div className="header-right">
        <span>
          {isAdmin ? 'ADMIN / Coordinación deportiva' : `USUARIO / ${user.nombre || 'Estudiante'}`}
        </span>
        <span>·</span>
        <button onClick={handleLogout} className="btn-link-logout">
          Salir
        </button>
      </div>
    </header>
  );
}