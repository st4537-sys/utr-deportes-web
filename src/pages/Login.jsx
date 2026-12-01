import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HERO_SPORTS_IMG =
  'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password.trim()) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(form.email.trim(), form.password);
      navigate(loggedUser?.rol === 'ADMIN' ? '/admin' : '/inventario');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <aside className="auth-promo-card">
        <span className="auth-promo-kicker">VIDA UNIVERSITARIA EN MOVIMIENTO</span>
        <h1 className="auth-promo-title">Tu siguiente partido empieza aquí.</h1>
        <p className="auth-promo-desc">
          Encuentra el material, solicita tu préstamo y disfruta la cancha.
        </p>
        <img
          src={HERO_SPORTS_IMG}
          alt="Balones deportivos en cancha"
          className="auth-promo-image"
        />
        <span className="auth-promo-footer">UTR / COORDINACIÓN DEPORTIVA</span>
      </aside>

      <section className="auth-form-panel">
        <h2 className="page-title">Qué gusto verte.</h2>
        <p className="page-subtitle">Inicia sesión para solicitar material deportivo.</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Correo electrónico</label>
            <input
              type="email"
              name="email"
              className="field-input"
              placeholder="nombre@utr.edu.mx"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Contraseña</label>
            <input
              type="password"
              name="password"
              className="field-input"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn-cancha-primary" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth-switch-text">
          ¿Primera vez aquí? <Link to="/register">Crea una cuenta</Link>
        </p>
      </section>
    </div>
  );
}