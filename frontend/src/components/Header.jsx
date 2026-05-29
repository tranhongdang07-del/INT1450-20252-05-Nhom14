import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Header.css';

function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path);

  const roleLabel =
    user?.role === 'admin'
      ? '👑 Admin'
      : user?.role === 'field_owner'
      ? '🏟️ Chủ sân'
      : '⚽ Khách';

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
          <span className="logo-icon">⚽</span>
          <span className="logo-text">FootyArena</span>
        </Link>

        <button
          className={`mobile-toggle ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(prev => !prev)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          <ul>
            <li>
              <Link
                to="/"
                className={isActive('/') && location.pathname === '/' ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                Trang chủ
              </Link>
            </li>
            <li>
              <Link
                to="/fields"
                className={isActive('/fields') ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                Sân bóng
              </Link>
            </li>
            {isAuthenticated && (
              <li>
                <Link
                  to="/dashboard"
                  className={isActive('/dashboard') ? 'active' : ''}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
              </li>
            )}

            {!isAuthenticated ? (
              <>
                <li className="nav-cta">
                  <Link to="/login" className="btn btn-ghost btn-sm" onClick={() => setMenuOpen(false)}>
                    Đăng nhập
                  </Link>
                </li>
                <li className="nav-cta">
                  <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                    Đăng ký
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="user-chip">
                  <div className="user-avatar">{initials}</div>
                  <div className="user-info">
                    <span className="user-name">{user?.name || 'Người dùng'}</span>
                    <small className="user-role">{roleLabel}</small>
                  </div>
                </li>
                <li className="nav-cta">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => { logout(); setMenuOpen(false); }}
                  >
                    Đăng xuất
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
