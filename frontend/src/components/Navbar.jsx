import { Link, useLocation } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const isActive = (path) => location.pathname === path;
  const isAlbumsActive = () => location.pathname === '/albums' || location.pathname.startsWith('/albums/');

  // Мини-аватарка (первая буква email или иконка)
  const userAvatar = user ? user.email?.[0]?.toUpperCase() || "👤" : null;

  return (
    <header className="navbar header-navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎵</span>
          <span className="logo-text">Spotify 2</span>
        </Link>
      </div>

      <div className="navbar-center">
        <form className="navbar-search" onSubmit={e => e.preventDefault()}>
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по альбомам, артистам..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="search-btn" type="submit" aria-label="Поиск">
            <span role="img" aria-label="search">🔍</span>
          </button>
        </form>
      </div>

      <button 
        className="menu-toggle"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label="Toggle menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
        <Link 
          to="/" 
          className={`nav-link ${isActive('/') ? 'active' : ''}`}
          onClick={() => setIsMenuOpen(false)}
        >
          <span>🏠</span> Главная
        </Link>
        <Link 
          to="/albums" 
          className={`nav-link ${isAlbumsActive() ? 'active' : ''}`}
          onClick={() => setIsMenuOpen(false)}
        >
          <span>💿</span> Альбомы
        </Link>
        {user && (
          <Link 
            to="/profile" 
            className={`nav-link ${isActive('/profile') ? 'active' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          >
            <span>👤</span> Профиль
          </Link>
        )}
        <div className="navbar-divider"></div>
        <div className="auth-section">
          {user ? (
            <>
              <span className="user-avatar" title={user.email}>{userAvatar}</span>
              <span className="user-email">{user.email}</span>
              <button 
                className="logout-btn"
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
              >
                Выход
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className={`nav-link login-link ${isActive('/login') ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                Вход
              </Link>
              <Link 
                to="/register" 
                className="nav-link register-link"
                onClick={() => setIsMenuOpen(false)}
              >
                Регистрация
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
