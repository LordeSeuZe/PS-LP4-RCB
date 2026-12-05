import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearAuth, getStoredUser } from "../services/api";

export function Header() {
  const navigate = useNavigate();
  useLocation(); // força atualização do Header ao trocar de rota (login/logout)
  const user = getStoredUser();

  function handleLogout() {
    clearAuth();
    navigate("/login");
  }

  return (
    <header className="header">
      <Link to="/" className="header-brand" style={{ textDecoration: "none" }}>
        Platina<span>Steam</span>
      </Link>

      <div className="header-user">
        {user ? (
          <>
            <span>Olá, <strong>{user.name}</strong></span>
            <button onClick={handleLogout} className="btn btn-secondary">
              Sair
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Entrar</Link>
            <Link to="/register" className="btn" style={{ textDecoration: "none" }}>
              Criar conta
            </Link>
          </>
        )}
      </div>
    </header>
  );
}