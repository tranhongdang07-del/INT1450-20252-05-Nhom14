import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <span>⚽</span>
              <span className="footer-logo-text">FootyArena</span>
            </div>
            <p>Nền tảng đặt sân bóng đá trực tuyến hàng đầu Việt Nam. Nhanh chóng, tiện lợi và an toàn.</p>
            <div className="footer-socials">
              <a href="#" aria-label="Facebook" className="social-btn">📘</a>
              <a href="#" aria-label="Zalo" className="social-btn">💬</a>
              <a href="#" aria-label="Youtube" className="social-btn">▶️</a>
            </div>
          </div>

          <div className="footer-links">
            <h4>Khám phá</h4>
            <ul>
              <li><Link to="/">Trang chủ</Link></li>
              <li><Link to="/fields">Tìm sân bóng</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          <div className="footer-links">
            <h4>Tài khoản</h4>
            <ul>
              <li><Link to="/login">Đăng nhập</Link></li>
              <li><Link to="/register">Đăng ký</Link></li>
              <li><Link to="/register?role=field_owner">Đăng ký chủ sân</Link></li>
            </ul>
          </div>

          <div className="footer-links">
            <h4>Liên hệ</h4>
            <ul>
              <li><a href="mailto:support@footyarena.vn">📧 support@footyarena.vn</a></li>
              <li><a href="tel:+84900000000">📞 0900 000 000</a></li>
              <li><span>📍 TP. Hồ Chí Minh, VN</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {currentYear} FootyArena. Made with ⚽ in Vietnam.</p>
          <div className="footer-bottom-links">
            <a href="#">Điều khoản</a>
            <a href="#">Bảo mật</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
