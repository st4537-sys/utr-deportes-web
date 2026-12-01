import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';

export default function MisPrestamos() {
  const [loans, setLoans] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstatus, setFiltroEstatus] = useState('TODOS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await apiFetch('/api/sports/loans');
        setLoans(Array.isArray(data) ? data : data.loans || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const activosCount = loans.filter((l) => l.estatus === 'ACTIVO').length;
  const finalizadosCount = loans.filter((l) => l.estatus === 'FINALIZADO').length;
  const unidadesActivas = loans
    .filter((l) => l.estatus === 'ACTIVO')
    .reduce((acc, l) => acc + Number(l.cantidad || 0), 0);

  const prestamosFiltrados = loans.filter((l) => {
    const matchesStatus = filtroEstatus === 'TODOS' || l.estatus === filtroEstatus;
    if (!matchesStatus) return false;
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      String(l.item || '').toLowerCase().includes(q) ||
      String(l.canchaOActividad || '').toLowerCase().includes(q) ||
      String(l.loanId || l.id || '').toLowerCase().includes(q)
    );
  });

  const formatPad = (num) => String(num).padStart(2, '0');

  return (
    <main className="workspace-container">
      <div className="workspace-top-row">
        <div>
          <h1 className="page-title">Mis préstamos</h1>
          <p className="page-subtitle">Tu actividad dentro y fuera de la cancha.</p>
        </div>
        <Link to="/inventario" className="btn-cancha-primary inline-btn" style={{ textDecoration: 'none' }}>
          Explorar inventario
        </Link>
      </div>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-number">{formatPad(activosCount)}</div>
          <div className="metric-label">Préstamos activos</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{formatPad(unidadesActivas)}</div>
          <div className="metric-label">Unidades en tu poder</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{formatPad(finalizadosCount)}</div>
          <div className="metric-label">Préstamo finalizado</div>
        </div>
      </section>

      <div className="catalog-toolbar">
        <div className="search-box-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar préstamo o material..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          className="field-select"
          style={{ width: 'auto', minWidth: '175px', background: '#efecfb', color: '#493db3', fontWeight: 600 }}
          value={filtroEstatus}
          onChange={(e) => setFiltroEstatus(e.target.value)}
        >
          <option value="TODOS">Todos los préstamos</option>
          <option value="ACTIVO">Activos</option>
          <option value="FINALIZADO">Finalizados</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="page-subtitle">Cargando historial...</p>
      ) : (
        <>
          <div className="table-card">
            <table className="cancha-table">
              <thead>
                <tr>
                  <th>MATERIAL</th>
                  <th>SALIDA</th>
                  <th>CANTIDAD</th>
                  <th>CANCHA / ACTIVIDAD</th>
                  <th>ESTATUS</th>
                  <th>PRÉSTAMO</th>
                </tr>
              </thead>
              <tbody>
                {prestamosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: '#6b6b7b' }}>
                      No hay préstamos para mostrar.
                    </td>
                  </tr>
                ) : (
                  prestamosFiltrados.map((loan) => {
                    const folio = loan.loanId ?? loan.id;
                    const salidaTexto = loan.horaSalida
                      ? new Date(loan.horaSalida).toLocaleString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—';

                    return (
                      <tr key={folio}>
                        <td><strong>{loan.item}</strong></td>
                        <td>{salidaTexto}</td>
                        <td>{loan.cantidad} {Number(loan.cantidad) === 1 ? 'unidad' : 'unidades'}</td>
                        <td>{loan.canchaOActividad || 'Cancha universitaria'}</td>
                        <td>
                          <span className={loan.estatus === 'ACTIVO' ? 'status-pill-activo' : 'status-pill-finalizado'}>
                            {loan.estatus}
                          </span>
                        </td>
                        <td>#{String(folio).padStart(4, '0')}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <p className="field-hint" style={{ marginTop: '1.25rem' }}>
            Para devolver tu material, acude a coordinación deportiva.
          </p>
          <p className="meta-counter" style={{ marginTop: '0.35rem' }}>
            Mostrando {prestamosFiltrados.length} de {loans.length} préstamos
          </p>
        </>
      )}
    </main>
  );
}