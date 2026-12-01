import { Link } from 'react-router-dom';

export default function AccesoRestringido() {
  return (
    <main className="workspace-container">
      <div className="restricted-kicker">PERMISOS DE ACCESO</div>
      <h1 className="page-title">Este espacio es de coordinación.</h1>

      <section className="restricted-card">
        <div className="restricted-code">403</div>
        <h2 className="restricted-title">No tienes acceso a esta sección.</h2>
        <p className="restricted-desc">
          Tu cuenta de estudiante permite consultar el inventario y gestionar tus préstamos. Solo
          coordinación puede administrar el material y los usuarios.
        </p>

        <Link
          to="/inventario"
          className="btn-cancha-primary"
          style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}
        >
          Volver al inventario
        </Link>
      </section>
    </main>
  );
}