import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div>
        <div style={{ fontSize: 80, marginBottom: 16 }}>⚽</div>
        <h1 style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', fontWeight: 900, background: 'linear-gradient(135deg, #f0f6f3, #00e676)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: 12 }}>404</h1>
        <h2 style={{ marginBottom: 12, fontSize: '1.6rem' }}>Trang không tồn tại</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32, maxWidth: 380, margin: '0 auto 32px', lineHeight: 1.7 }}>
          Trang bạn đang tìm kiếm đã bị xóa hoặc không tồn tại. Hãy quay lại trang chủ nhé!
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary btn-lg">🏠 Về trang chủ</Link>
          <Link to="/fields" className="btn btn-secondary btn-lg">⚽ Tìm sân bóng</Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
