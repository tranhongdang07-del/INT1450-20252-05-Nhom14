import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fieldService } from '../services/api';

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton-img" />
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-text" />
      <div className="skeleton skeleton-text" />
    </div>
  );
}

const TESTIMONIALS = [
  { name: 'Nguyễn Hoàng', text: 'FootyArena giúp tôi đặt sân chỉ trong vài giây. Giao diện rất ấn tượng!', stars: 5 },
  { name: 'Trần Minh', text: 'Thanh toán online mượt mà, slot chính xác theo ngày tôi chọn. Rất hài lòng.', stars: 5 },
  { name: 'Phạm Huy', text: 'Chủ sân có thể quản lý đơn đặt lịch dễ dàng trên dashboard rất rõ ràng.', stars: 4 },
];

const FEATURES = [
  { icon: '🔍', title: 'Tìm kiếm thông minh', desc: 'Lọc theo thành phố, giá, đánh giá để tìm sân phù hợp nhất.' },
  { icon: '📅', title: 'Đặt lịch tức thì', desc: 'Kiểm tra slot trống theo thời gian thực và đặt ngay lập tức.' },
  { icon: '💳', title: 'Thanh toán an toàn', desc: 'Hỗ trợ thẻ tín dụng, Momo, chuyển khoản — bảo mật tuyệt đối.' },
  { icon: '📊', title: 'Quản lý đơn giản', desc: 'Dashboard dành cho chủ sân và khách hàng rõ ràng, đầy đủ.' },
];

function StarRow({ count }) {
  return (
    <div className="stars">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`star ${i < count ? '' : 'empty'}`}>★</span>
      ))}
    </div>
  );
}

function HomePage() {
  const [featuredFields, setFeaturedFields] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        const response = await fieldService.getAllFields({ limit: 6 });
        const fields = response.data.fields || [];
        const topFields = fields
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 3);
        setFeaturedFields(topFields);
      } catch (error) {
        console.error('Error loading featured fields', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatures();
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-panel">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.2)', borderRadius: 20, padding: '5px 14px', marginBottom: 20 }}>
            <span style={{ fontSize: 13, color: 'var(--accent-green)', fontWeight: 600 }}>🏆 Nền tảng đặt sân #1 Việt Nam</span>
          </div>
          <h1>Đặt sân bóng nhanh chóng &amp; phong cách</h1>
          <p>
            FootyArena kết nối bạn với hàng trăm sân bóng chất lượng trong thành phố.
            Tìm kiếm, đặt lịch và thanh toán chỉ trong vài bước đơn giản.
          </p>
          <div className="hero-cta">
            <Link to="/fields" className="btn btn-primary btn-lg">
              ⚽ Tìm sân ngay
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Đăng ký miễn phí
            </Link>
          </div>
        </div>

        <div className="stats-grid">
          {[
            { val: '120+', label: 'Sân bóng chất lượng', icon: '🏟️' },
            { val: '5K+', label: 'Người chơi hài lòng', icon: '👥' },
            { val: '99%', label: 'Đặt sân thành công', icon: '✅' },
          ].map(s => (
            <div key={s.val} className="stat-hero-card">
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <h3>{s.val}</h3>
              <p>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ marginBottom: 56 }}>
        <div className="section-title">
          <div>
            <h2>Tại sao chọn FootyArena?</h2>
            <p className="text-secondary">Những tính năng giúp bạn đặt sân dễ dàng hơn bao giờ hết</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
          {FEATURES.map(f => (
            <div key={f.title} className="glass-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ marginBottom: 10 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Fields */}
      <section style={{ marginBottom: 56 }}>
        <div className="section-title">
          <div>
            <h2>Sân bóng nổi bật</h2>
            <p className="text-secondary">Được đánh giá cao nhất trong hệ thống</p>
          </div>
          <Link to="/fields" className="btn btn-secondary">Xem tất cả →</Link>
        </div>

        <div className="field-grid">
          {loading
            ? Array.from({ length: 3 }, (_, i) => <SkeletonCard key={i} />)
            : featuredFields.length
            ? featuredFields.map(field => (
                <div key={field._id} className="field-card">
                  <div
                    className="field-card-image"
                    style={{ backgroundImage: `url(${field.images?.[0] || 'https://images.unsplash.com/photo-1521412644187-c49fa049e84d?w=800&q=80'})` }}
                  >
                    <div className="field-card-image-overlay" />
                    <div className="field-card-image-badges">
                      <span className="badge badge-success">{(field.rating || 0).toFixed(1)} ★</span>
                    </div>
                  </div>
                  <div className="field-card-body">
                    <div className="field-card-title">{field.name}</div>
                    <p className="field-card-desc">{field.description}</p>
                    <div className="field-card-meta">
                      <span className="badge badge-secondary">📍 {field.location?.city || 'Chưa rõ'}</span>
                      <span className="badge badge-secondary">👥 {field.capacity} người</span>
                    </div>
                    <div className="field-card-footer">
                      <div>
                        <span className="field-price">{(field.pricePerHour || 0).toLocaleString('vi-VN')}</span>
                        <span className="field-price-unit"> VNĐ/giờ</span>
                      </div>
                      <Link to={`/fields/${field._id}`} className="btn btn-primary btn-sm">Xem sân</Link>
                    </div>
                  </div>
                </div>
              ))
            : (
              <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                <div className="empty-state-icon">🏟️</div>
                <h3>Chưa có sân nổi bật</h3>
                <p>Hãy quay lại sau nhé!</p>
              </div>
            )}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ marginBottom: 24 }}>
        <div className="section-title">
          <div>
            <h2>Người dùng nói gì?</h2>
            <p className="text-secondary">Hơn 5.000 khách hàng tin tưởng FootyArena</p>
          </div>
        </div>
        <div className="review-grid">
          {TESTIMONIALS.map(t => (
            <div key={t.name} className="review-card">
              <StarRow count={t.stars} />
              <p style={{ marginTop: 12 }}>{t.text}</p>
              <strong>— {t.name}</strong>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px 32px', marginBottom: 0, background: 'linear-gradient(135deg, rgba(0,230,118,0.06) 0%, rgba(0,176,255,0.06) 100%)', borderColor: 'rgba(0,230,118,0.2)' }}>
        <h2 style={{ marginBottom: 12 }}>Bạn là chủ sân?</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 500, margin: '0 auto 28px' }}>
          Đăng ký tài khoản chủ sân miễn phí, đăng sân và quản lý đặt lịch ngay hôm nay.
        </p>
        <Link to="/register" className="btn btn-primary btn-lg">
          🏟️ Đăng ký làm chủ sân
        </Link>
      </div>
    </div>
  );
}

export default HomePage;
