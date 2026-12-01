import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminUsuarios() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const cargarUsuarios = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/users');
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleToggleRole = async (targetUser) => {
    setActionMsg('');
    setError('');
    const nuevoRol = targetUser.rol === 'ADMIN' ? 'USER' : 'ADMIN';

    try {
      await apiFetch(`/api/users/${targetUser.id}/role`, {
        method: 'PATCH',
        body: { rol: nuevoRol },
      });
      setActionMsg(`Rol de ${targetUser.nombre} actualizado a ${nuevoRol}.`);
      await cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleStatus = async (targetUser) => {
    setActionMsg('');
    setError('');
    const estaActivo = targetUser.activo !== false && targetUser.estatus !== 'INACTIVO';

    try {
      await apiFetch(`/api/users/${targetUser.id}/status`, {
        method: 'PATCH',
        body: { activo: !estaActivo },
      });
      setActionMsg(`Estado de ${targetUser.nombre} actualizado.`);
      await cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtrados = users.filter((u) => {
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      String(u.nombre || '').toLowerCase().includes(q) ||
      String(u.email || '').toLowerCase().includes(q) ||
      String(u.matricula || '').toLowerCase().includes(q)
    );
  });

  const adminsCount = users.filter((u) => u.rol === 'ADMIN').length;
  const studentsCount = users.filter((u) => u.rol !== 'ADMIN').length;

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <main className="workspace-container">
      <h1 className="page-title">Usuarios y roles</h1>
      <p className="page-subtitle">
        Administra los permisos de coordinación y estudiantes del equipo.
      </p>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-number">{pad(users.length)}</div>
          <div className="metric-label">Usuarios registrados</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{pad(adminsCount)}</div>
          <div className="metric-label">Coordinación (ADMIN)</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{pad(studentsCount)}</div>
          <div className="metric-label">Estudiantes (USER)</div>
        </div>
      </section>

      <div className="catalog-toolbar">
        <div className="search-box-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por nombre, matrícula o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {actionMsg && <div className="stock-pill-banner">{actionMsg}</div>}

      {loading ? (
        <p className="page-subtitle">Cargando usuarios...</p>
      ) : (
        <div className="table-card">
          <table className="cancha-table">
            <thead>
              <tr>
                <th>NOMBRE</th>
                <th>MATRÍCULA</th>
                <th>CORREO</th>
                <th>ROL</th>
                <th>ESTADO</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#6b6b7b' }}>
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                filtrados.map((u) => {
                  const isSelf = currentUser && (currentUser.id === u.id || currentUser.email === u.email);
                  const isActive = u.activo !== false && u.estatus !== 'INACTIVO';

                  return (
                    <tr key={u.id}>
                      <td><strong>{u.nombre}</strong></td>
                      <td>{u.matricula || '—'}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={u.rol === 'ADMIN' ? 'badge-role-admin' : 'badge-role-user'}>
                          {u.rol}
                        </span>
                      </td>
                      <td>
                        <span className={isActive ? 'status-pill-activo' : 'status-pill-finalizado'}>
                          {isActive ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn-table-action"
                          disabled={isSelf && u.rol === 'ADMIN'}
                          onClick={() => handleToggleRole(u)}
                        >
                          {u.rol === 'ADMIN' ? 'Hacer USER' : 'Hacer ADMIN'}
                        </button>
                        <button
                          type="button"
                          className="btn-table-action"
                          disabled={isSelf}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {isActive ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}