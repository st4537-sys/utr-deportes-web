import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export default function AdminRecepcion() {
  const [loans, setLoans] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [soloActivos, setSoloActivos] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedLoan, setSelectedLoan] = useState(null);
  const [returnForm, setReturnForm] = useState({
    estadoDevolucion: 'BUENO',
    notas: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const cargarPrestamos = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/sports/loans');
      setLoans(Array.isArray(data) ? data : data.loans || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPrestamos();
  }, []);

  const prestamosFiltrados = loans.filter((l) => {
    if (soloActivos && l.estatus !== 'ACTIVO') return false;
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    const usuarioTexto =
      typeof l.usuario === 'object'
        ? `${l.usuario?.nombre || ''} ${l.usuario?.matricula || ''}`
        : `${l.usuario || ''} ${l.estudiante || ''} ${l.matricula || ''}`;
    return (
      String(l.item || '').toLowerCase().includes(q) ||
      usuarioTexto.toLowerCase().includes(q) ||
      String(l.canchaOActividad || '').toLowerCase().includes(q)
    );
  });

  const unidadesEnLista = prestamosFiltrados.reduce(
    (acc, l) => acc + Number(l.cantidad || 0),
    0
  );

  const hoyTexto = new Date().toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  });

  const abrirRecepcion = (loan) => {
    setSelectedLoan(loan);
    setReturnForm({
      estadoDevolucion: 'BUENO',
      notas: 'Material completo y sin daños visibles.',
    });
    setFormError('');
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    const loanId = selectedLoan.loanId ?? selectedLoan.id;

    try {
      await apiFetch(`/api/sports/loans/${loanId}/return`, {
        method: 'PATCH',
        body: {
          estadoDevolucion: returnForm.estadoDevolucion,
          notas: returnForm.notas.trim(),
        },
      });
      setSelectedLoan(null);
      await cargarPrestamos();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const pad = (n) => String(n).padStart(2, '0');

  if (selectedLoan) {
    const folio = selectedLoan.loanId ?? selectedLoan.id;
    const estudianteNombre =
      typeof selectedLoan.usuario === 'object'
        ? selectedLoan.usuario?.nombre
        : selectedLoan.usuario || selectedLoan.estudiante || 'Estudiante UTR';
    const matricula =
      typeof selectedLoan.usuario === 'object'
        ? selectedLoan.usuario?.matricula
        : selectedLoan.matricula || '';

    return (
      <main className="workspace-container">
        <span className="breadcrumb-link" onClick={() => setSelectedLoan(null)}>
          Recepción / Registrar devolución
        </span>
        <h1 className="page-title">Recibir material</h1>
        <p className="page-subtitle">
          Revisa el estado del equipo antes de finalizar el préstamo.
        </p>

        <div className="two-col-form-layout">
          <section className="form-white-card">
            <div className="summary-callout-box">
              <div className="summary-callout-kicker">
                PRÉSTAMO #{String(folio).padStart(4, '0')}
              </div>
              <h2 className="summary-callout-title">
                {selectedLoan.cantidad} × {selectedLoan.item}
              </h2>
              <p className="summary-callout-sub">
                {estudianteNombre} {matricula ? `· ${matricula}` : ''}
              </p>
              <p className="summary-callout-sub" style={{ marginTop: '0.2rem' }}>
                {selectedLoan.canchaOActividad || 'Cancha universitaria'}
              </p>
            </div>

            {formError && <div className="error-banner">{formError}</div>}

            <form onSubmit={handleReturnSubmit}>
              <div className="field-group">
                <label className="field-label">Estado de devolución</label>
                <select
                  className="field-select"
                  value={returnForm.estadoDevolucion}
                  onChange={(e) =>
                    setReturnForm({ ...returnForm, estadoDevolucion: e.target.value })
                  }
                >
                  <option value="BUENO">BUENO</option>
                  <option value="DANADO">DANADO</option>
                </select>
                <p className="field-hint">Opciones: bueno o dañado.</p>
              </div>

              <div className="field-group">
                <label className="field-label">Notas de recepción</label>
                <input
                  type="text"
                  className="field-input"
                  value={returnForm.notas}
                  onChange={(e) =>
                    setReturnForm({ ...returnForm, notas: e.target.value })
                  }
                />
              </div>

              <div className="form-actions-stack">
                <button type="submit" className="btn-cancha-primary" disabled={submitting}>
                  {submitting ? 'Registrando...' : 'Recibir y finalizar préstamo'}
                </button>
                <button
                  type="button"
                  className="btn-cancha-soft"
                  onClick={() => setSelectedLoan(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>

          <aside className="cream-tip-card">
            <h3 className="cream-tip-title">Revisa antes de recibir.</h3>
            <p className="cream-tip-text">
              Al confirmar, el préstamo cambiará a FINALIZADO.
            </p>
            <p className="cream-tip-text">
              Si el material está dañado, registra los detalles en las notas.
            </p>
            <div className="cream-tip-footer">UTR · COORDINACIÓN DEPORTIVA</div>
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main className="workspace-container">
      <h1 className="page-title">Recepción de material</h1>
      <p className="page-subtitle">
        Consulta los préstamos activos y registra su devolución.
      </p>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-number">{pad(prestamosFiltrados.length)}</div>
          <div className="metric-label">Préstamos recientes</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{pad(unidadesEnLista)}</div>
          <div className="metric-label">Unidades en esta lista</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{hoyTexto}</div>
          <div className="metric-label">Hoy · 2026</div>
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
          style={{
            width: 'auto',
            minWidth: '165px',
            background: '#efecfb',
            color: '#493db3',
            fontWeight: 600,
          }}
          value={soloActivos ? 'ACTIVOS' : 'TODOS'}
          onChange={(e) => setSoloActivos(e.target.value === 'ACTIVOS')}
        >
          <option value="ACTIVOS">Solo activos</option>
          <option value="TODOS">Todos los préstamos</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="page-subtitle">Cargando préstamos...</p>
      ) : (
        <>
          <div className="table-card">
            <table className="cancha-table">
              <thead>
                <tr>
                  <th>MATERIAL</th>
                  <th>ESTUDIANTE</th>
                  <th>CANT.</th>
                  <th>SALIDA</th>
                  <th>ACTIVIDAD</th>
                  <th>ACCIÓN</th>
                </tr>
              </thead>
              <tbody>
                {prestamosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: '#6b6b7b' }}>
                      No hay préstamos en esta vista.
                    </td>
                  </tr>
                ) : (
                  prestamosFiltrados.map((loan) => {
                    const id = loan.loanId ?? loan.id;
                    const estudiante =
                      typeof loan.usuario === 'object'
                        ? `${loan.usuario?.nombre || ''} ${loan.usuario?.matricula ? `· ${loan.usuario.matricula}` : ''}`
                        : loan.usuario || loan.estudiante || 'Estudiante';
                    const salida = loan.horaSalida
                      ? new Date(loan.horaSalida).toLocaleString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—';

                    return (
                      <tr key={id}>
                        <td><strong>{loan.item}</strong></td>
                        <td>{estudiante}</td>
                        <td>{loan.cantidad}</td>
                        <td>{salida}</td>
                        <td>{loan.canchaOActividad || 'Cancha universitaria'}</td>
                        <td>
                          {loan.estatus === 'ACTIVO' ? (
                            <button
                              type="button"
                              className="btn-table-action"
                              onClick={() => abrirRecepcion(loan)}
                            >
                              Recibir material
                            </button>
                          ) : (
                            <span className="status-pill-finalizado">FINALIZADO</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <p className="field-hint" style={{ marginTop: '1.25rem' }}>
            Solo se muestran préstamos activos al filtrar por activos. Recibir el material finaliza el préstamo.
          </p>
        </>
      )}
    </main>
  );
}