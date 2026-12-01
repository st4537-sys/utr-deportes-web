import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export default function Inventario() {
  const [items, setItems] = useState([]);
  const [deportes, setDeportes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroDeporte, setFiltroDeporte] = useState('');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Vista de solicitud (dos columnas como en Figma)
  const [selectedItem, setSelectedItem] = useState(null);
  const [loanForm, setLoanForm] = useState({ cantidad: 1, canchaOActividad: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const cargarInventario = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filtroDeporte) params.append('deporte', filtroDeporte);
      if (soloDisponibles) params.append('disponible', 'true');
      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch(`/api/sports/items${query}`);
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiFetch('/api/sports/items/sports')
      .then((data) => setDeportes(Array.isArray(data) ? data : data.sports || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    cargarInventario();
  }, [filtroDeporte, soloDisponibles]);

  const itemsFiltrados = items.filter((item) => {
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      item.nombre?.toLowerCase().includes(q) ||
      item.codigo?.toLowerCase().includes(q) ||
      item.deporte?.toLowerCase().includes(q)
    );
  });

  const handleSelect = (item) => {
    setSelectedItem(item);
    setLoanForm({ cantidad: 1, canchaOActividad: '' });
    setFormError('');
  };

  const handleChange = (e) => {
    setLoanForm({ ...loanForm, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cantidadNum = Number(loanForm.cantidad);
    if (!cantidadNum || cantidadNum < 1 || cantidadNum > selectedItem.disponibles) {
      setFormError(`Solicita entre 1 y ${selectedItem.disponibles} unidades.`);
      return;
    }
    if (!loanForm.canchaOActividad.trim()) {
      setFormError('Indica la cancha o actividad donde usarás el material.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/sports/loans', {
        method: 'POST',
        body: {
          itemId: selectedItem.id,
          cantidad: cantidadNum,
          canchaOActividad: loanForm.canchaOActividad.trim(),
        },
      });
      setSelectedItem(null);
      cargarInventario();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedItem) {
    const totalUnidades = selectedItem.cantidadTotal ?? selectedItem.total ?? selectedItem.disponibles;

    return (
      <main className="workspace-container">
        <span className="breadcrumb-link" onClick={() => setSelectedItem(null)}>
          Inventario / Solicitar préstamo
        </span>
        <h1 className="page-title">Que empiece el juego.</h1>
        <p className="page-subtitle">
          Elige la cantidad y cuéntanos dónde lo utilizarás.
        </p>

        <div className="two-col-form-layout">
          <section className="form-white-card">
            <h2 className="form-item-heading">{selectedItem.nombre}</h2>
            <p className="form-item-submeta">
              {selectedItem.codigo} · {selectedItem.deporte} · Estado:{' '}
              {selectedItem.estadoFisico ? selectedItem.estadoFisico.charAt(0) + selectedItem.estadoFisico.slice(1).toLowerCase() : 'Bueno'}
            </p>

            <div className="stock-pill-banner">
              {selectedItem.disponibles} unidades disponibles
            </div>

            {formError && <div className="error-banner">{formError}</div>}

            <form onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label">Cantidad</label>
                <input
                  type="number"
                  name="cantidad"
                  min="1"
                  max={selectedItem.disponibles}
                  className="field-input"
                  value={loanForm.cantidad}
                  onChange={handleChange}
                />
                <p className="field-hint">
                  Solicita entre 1 y {selectedItem.disponibles} unidades.
                </p>
              </div>

              <div className="field-group">
                <label className="field-label">Cancha o actividad</label>
                <input
                  type="text"
                  name="canchaOActividad"
                  className="field-input"
                  placeholder="Ej. Cancha 2 - Torneo"
                  value={loanForm.canchaOActividad}
                  onChange={handleChange}
                />
                <p className="field-hint">Indica dónde usarás el material.</p>
              </div>

              <div className="form-actions-stack">
                <button type="submit" className="btn-cancha-primary" disabled={submitting}>
                  {submitting ? 'Confirmando...' : 'Confirmar préstamo'}
                </button>
                <button
                  type="button"
                  className="btn-cancha-soft"
                  onClick={() => setSelectedItem(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>

          <aside className="cream-tip-card">
            <h3 className="cream-tip-title">Juega y cuida.</h3>
            <p className="cream-tip-text">Tu préstamo quedará activo al confirmar.</p>
            <p className="cream-tip-text">
              Recoge el material en coordinación deportiva y devuélvelo al terminar tu actividad.
            </p>
            <div className="cream-tip-footer">UTR · COORDINACIÓN DEPORTIVA</div>
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main className="workspace-container">
      <h1 className="page-title">Todo listo para salir a la cancha.</h1>
      <p className="page-subtitle">Explora y solicita material deportivo de la UTR.</p>

      <div className="catalog-toolbar">
        <div className="search-box-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por nombre o código..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="chips-group">
          <button
            type="button"
            className={`chip-btn ${filtroDeporte === '' ? 'active' : ''}`}
            onClick={() => setFiltroDeporte('')}
          >
            Todos
          </button>
          {deportes.map((dep, idx) => (
            <button
              key={idx}
              type="button"
              className={`chip-btn ${filtroDeporte === dep ? 'active' : ''}`}
              onClick={() => setFiltroDeporte(dep)}
            >
              {dep}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`toggle-available-btn ${soloDisponibles ? 'active' : ''}`}
          onClick={() => setSoloDisponibles((prev) => !prev)}
        >
          Solo disponibles
        </button>
      </div>

      <p className="meta-counter">
        {itemsFiltrados.length} artículos · Selecciona el material que necesitas
      </p>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="page-subtitle">Cargando inventario...</p>
      ) : (
        <div className="inventory-grid">
          {itemsFiltrados.map((item) => {
            const total = item.cantidadTotal ?? item.total;
            const stockText = total
              ? `${item.disponibles} de ${total} disponibles`
              : `${item.disponibles} disponibles`;
            const estadoLower = item.estadoFisico
              ? item.estadoFisico.toLowerCase()
              : 'bueno';

            return (
              <article key={item.id} className="sport-card">
                <div>
                  <div className="sport-card-top">
                    <span className="sport-category">{item.deporte?.toUpperCase()}</span>
                    <span className="sport-code">{item.codigo}</span>
                  </div>
                  <h3 className="sport-name">{item.nombre}</h3>
                  <p className="sport-condition">Estado físico: {estadoLower}</p>
                </div>

                <div className="sport-card-bottom">
                  <span className="stock-label">{stockText}</span>
                  {item.disponibles > 0 ? (
                    <button
                      type="button"
                      className="btn-solicitar"
                      onClick={() => handleSelect(item)}
                    >
                      Solicitar
                    </button>
                  ) : (
                    <button type="button" className="btn-sin-stock" disabled>
                      Sin stock
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}