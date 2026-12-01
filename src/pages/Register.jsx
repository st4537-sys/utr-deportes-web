import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HERO_SPORTS_IMG =
  'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80';

export default function Register() {
  const [form, setForm] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.nombre || !form.matricula || !form.email || !form.password || !form.confirmPassword) {
      setError('Completa todos los campos del formulario.');
      return;
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await register({
        nombre: form.nombre.trim(),
        matricula: form.matricula.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/login');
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
        <h2 className="page-title">Crea tu cuenta</h2>
        <p className="page-subtitle">Regístrate con tus datos universitarios.</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Nombre completo</label>
            <input
              type="text"
              name="nombre"
              className="field-input"
              placeholder="Carlos Ruiz Martínez"
              value={form.nombre}
              onChange={handleChange}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Matrícula</label>
            <input
              type="text"
              name="matricula"
              className="field-input"
              placeholder="Ej. 20260001"
              value={form.matricula}
              onChange={handleChange}
            />
          </div>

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

          <div className="field-group">
            <label className="field-label">Confirmar contraseña</label>
            <input
              type="password"
              name="confirmPassword"
              className="field-input"
              placeholder="Repite tu contraseña"
              value={form.confirmPassword}
              onChange={handleChange}
            />
            <p className="field-hint">
              Usa al menos 8 caracteres. Tu cuenta será de estudiante.
            </p>
          </div>

          <button type="submit" className="btn-cancha-primary" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-switch-text">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </section>
    </div>
  );
}