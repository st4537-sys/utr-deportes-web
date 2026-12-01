import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

const EMPTY_FORM = {
  codigo: '',
  deporte: 'Fútbol',
  nombre: '',
  estadoFisico: 'NUEVO',
  cantidadTotal: '',
};

export default function AdminMaterial() {
  const [items, setItems] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroDeporte, setFiltroDeporte] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 'list' | 'create' | 'edit'
  const [mode, setMode] = useState('list');
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const cargarMaterial = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/sports/items');
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarMaterial();
  }, []);

  const deportesUnicos = [
    ...new Set(items.map((i) => i.deporte).filter(Boolean)),
  ];

  const tiposCount = items.length;
  const disponiblesCount = items.reduce((acc, i) => acc + Number(i.disponibles || 0), 0);
  const totalUnidadesCount = items.reduce(
    (acc, i) => acc + Number(i.cantidadTotal ?? i.total ?? i.disponibles ?? 0),
    0
  );
  const prestadasCount = Math.max(0, totalUnidadesCount - disponiblesCount);

  const itemsFiltrados = items.filter((item) => {
    const matchesSport = !filtroDeporte || item.deporte === filtroDeporte;
    if (!matchesSport) return false;
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      String(item.nombre || '').toLowerCase().includes(q) ||
      String(item.codigo || '').toLowerCase().includes(q) ||
      String(item.deporte || '').toLowerCase().includes(q)
    );
  });

  const abrirNuevo = () => {
    setForm(EMPTY_FORM);
    setEditingItem(null);
    setFormError('');
    setMode('create');
  };

  const abrirEditar = (item) => {
    setEditingItem(item);
    setForm({
      codigo: item.codigo || '',
      deporte: item.deporte || 'Fútbol',
      nombre: item.nombre || '',
      estadoFisico: (item.estadoFisico || 'BUENO').toUpperCase(),
      cantidadTotal: String(item.cantidadTotal ?? item.total ?? item.disponibles ?? ''),
    });
    setFormError('');
    setMode('edit');
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const totalNum = Number(form.cantidadTotal);
    if (!form.codigo.trim() || !form.nombre.trim() || !form.deporte.trim()) {
      setFormError('Completa el código, deporte y nombre del artículo.');
      return;
    }
    if (!Number.isInteger(totalNum) || totalNum < 1) {
      setFormError('La cantidad total debe ser un número entero mayor a 0.');
      return;
    }

    setSaving(true);
    try {
      if (mode === 'create') {
        await apiFetch('/api/sports/items', {
          method: 'POST',
          body: {
            codigo: form.codigo.trim(),
            deporte: form.deporte.trim(),
            nombre: form.nombre.trim(),
            estadoFisico: form.estadoFisico,
            cantidadTotal: totalNum,
          },
        });
      } else if (mode === 'edit' && editingItem) {
        await apiFetch(`/api/sports/items/${editingItem.id}`, {
          method: 'PATCH',
          body: {
            codigo: form.codigo.trim(),
            deporte: form.deporte.trim(),
            nombre: form.nombre.trim(),
            estadoFisico: form.estadoFisico,
            cantidadTotal: totalNum,
          },
        });
      }

      setMode('list');
      setEditingItem(null);
      await cargarMaterial();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const pad = (n) => String(n).padStart(2, '0');

  if (mode === 'create' || mode === 'edit') {
    const isEdit = mode === 'edit';

    return (
      <main className="workspace-container">
        <span className="breadcrumb-link" onClick={() => setMode('list')}>
          Material / {isEdit ? 'Editar artículo' : 'Nuevo artículo'}
        </span>
        <h1 className="page-title">
          {isEdit ? 'Editar material deportivo' : 'Nuevo material deportivo'}
        </h1>
        <p className="page-subtitle">
          {isEdit
            ? 'Actualiza la condición y las existencias del artículo.'
            : 'Agrega el artículo al inventario de la universidad.'}
        </p>

        <div className="two-col-form-layout">
          <section className="form-white-card">
            {formError && <div className="error-banner">{formError}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-two-col-row">
                <div className="field-group">
                  <label className="field-label">Código</label>
                  <input
                    type="text"
                    name="codigo"
                    className="field-input"
                    placeholder="DEP-07"
                    value={form.codigo}
                    onChange={handleChange}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Deporte</label>
                  <select
                    name="deporte"
                    className="field-select"
                    value={form.deporte}
                    onChange={handleChange}
                  >
                    <option value="Fútbol">Fútbol</option>
                    <option value="Básquetbol">Básquetbol</option>
                    <option value="Voleibol">Voleibol</option>
                    {deportesUnicos
                      .filter((d) => !['Fútbol', 'Básquetbol', 'Voleibol'].includes(d))
                      .map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Nombre del artículo</label>
                <input
                  type="text"
                  name="nombre"
                  className="field-input"
                  placeholder="Balón de entrenamiento"
                  value={form.nombre}
                  onChange={handleChange}
                />
              </div>

              <div className="form-two-col-row">
                <div className="field-group">
                  <label className="field-label">Estado físico</label>
                  <select
                    name="estadoFisico"
                    className="field-select"
                    value={form.estadoFisico}
                    onChange={handleChange}
                  >
                    <option value="NUEVO">NUEVO</option>
                    <option value="BUENO">BUENO</option>
                    <option value="DESGASTADO">DESGASTADO</option>
                  </select>
                  <p className="field-hint">Nuevo, bueno o desgastado.</p>
                </div>

                <div className="field-group">
                  <label className="field-label">Cantidad total</label>
                  <input
                    type="number"
                    name="cantidadTotal"
                    min="1"
                    className="field-input"
                    placeholder="10"
                    value={form.cantidadTotal}
                    onChange={handleChange}
                  />
                  <p className="field-hint">Solo números enteros.</p>
                </div>
              </div>

              <div className="form-actions-stack">
                <button type="submit" className="btn-cancha-primary" disabled={saving}>
                  {saving
                    ? 'Guardando...'
                    : isEdit
                    ? 'Guardar cambios'
                    : 'Guardar material'}
                </button>
                <button
                  type="button"
                  className="btn-cancha-soft"
                  onClick={() => setMode('list')}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>

          <aside className="cream-tip-card">
            <h3 className="cream-tip-title">Un inventario al día.</h3>
            <p className="cream-tip-text">El código identifica cada tipo de material.</p>
            <p className="cream-tip-text">
              La cantidad disponible se actualiza con cada préstamo y devolución.
            </p>
            <div className="cream-tip-footer">UTR · COORDINACIÓN DEPORTIVA</div>
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main className="workspace-container">
      <div className="workspace-top-row">
        <div>
          <h1 className="page-title">Material deportivo</h1>
          <p className="page-subtitle">Organiza el equipo que mueve a la universidad.</p>
        </div>
        <button
          type="button"
          className="btn-cancha-primary inline-btn"
          onClick={abrirNuevo}
        >
          + Nuevo material
        </button>
      </div>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-number">{pad(tiposCount)}</div>
          <div className="metric-label">Tipos de material</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{pad(disponiblesCount)}</div>
          <div className="metric-label">Unidades disponibles</div>
        </div>
        <div className="metric-card">
          <div className="metric-number">{pad(prestadasCount)}</div>
          <div className="metric-label">Unidades prestadas</div>
        </div>
      </section>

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
        <select
          className="field-select"
          style={{
            width: 'auto',
            minWidth: '175px',
            background: '#efecfb',
            color: '#493db3',
            fontWeight: 600,
          }}
          value={filtroDeporte}
          onChange={(e) => setFiltroDeporte(e.target.value)}
        >
          <option value="">Todos los deportes</option>
          {deportesUnicos.map((dep) => (
            <option key={dep} value={dep}>
              {dep}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="page-subtitle">Cargando material deportivo...</p>
      ) : (
        <>
          <div className="table-card">
            <table className="cancha-table">
              <thead>
                <tr>
                  <th>CÓDIGO</th>
                  <th>ARTÍCULO</th>
                  <th>DEPORTE</th>
                  <th>ESTADO FÍSICO</th>
                  <th>DISPONIBLES</th>
                  <th>TOTAL</th>
                  <th>ACCIÓN</th>
                </tr>
              </thead>
              <tbody>
                {itemsFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: '#6b6b7b' }}>
                      No se encontraron artículos.
                    </td>
                  </tr>
                ) : (
                  itemsFiltrados.map((item) => {
                    const total = item.cantidadTotal ?? item.total ?? item.disponibles ?? 0;
                    return (
                      <tr key={item.id}>
                        <td><strong>{item.codigo}</strong></td>
                        <td>{item.nombre}</td>
                        <td>{item.deporte}</td>
                        <td>
                          <span className="status-pill-activo">
                            {(item.estadoFisico || 'BUENO').toUpperCase()}
                          </span>
                        </td>
                        <td>{item.disponibles}</td>
                        <td>{total}</td>
                        <td>
                          <button
                            type="button"
                            className="btn-table-action"
                            onClick={() => abrirEditar(item)}
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <p className="meta-counter" style={{ marginTop: '1rem' }}>
            Mostrando {itemsFiltrados.length} de {items.length} artículos
          </p>
        </>
      )}
    </main>
  );
}