import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bookingService, fieldService } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function StarRow({ count, size = 14 }) {
  return (
    <span className="stars">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`star ${i < Math.round(count) ? '' : 'empty'}`} style={{ fontSize: size }}>★</span>
      ))}
    </span>
  );
}

function FieldDetailPage() {
  const { fieldId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [field, setField] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');
  const [notes, setNotes] = useState('');
  const [activeImg, setActiveImg] = useState(0);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    const loadField = async () => {
      try {
        const res = await fieldService.getFieldById(fieldId);
        setField(res.data.field);
      } catch {
        toast.error('Không thể tải thông tin sân');
      } finally {
        setLoading(false);
      }
    };
    if (fieldId) loadField();
  }, [fieldId]);

  useEffect(() => {
    const loadAvail = async () => {
      if (!fieldId || !bookingDate) return;
      try {
        const res = await bookingService.getFieldAvailability(fieldId, bookingDate);
        setAvailability(res.data.availability);
      } catch {
        setAvailability(null);
      }
    };
    loadAvail();
  }, [fieldId, bookingDate]);

  const durationHours = useMemo(() => {
    if (!startTime || !endTime) return 0;
    const s = new Date(`${bookingDate}T${startTime}`);
    const e = new Date(`${bookingDate}T${endTime}`);
    if (e <= s) return 0;
    return Math.ceil((e - s) / 3600000);
  }, [bookingDate, startTime, endTime]);

  const totalPrice = useMemo(() => durationHours * (field?.pricePerHour || 0), [durationHours, field]);

  const images = useMemo(() => {
    const imgs = field?.images?.length ? field.images : [
      'https://images.unsplash.com/photo-1521412644187-c49fa049e84d?w=900&q=80',
    ];
    return imgs;
  }, [field]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    setBookingError('');
    const s = new Date(`${bookingDate}T${startTime}`);
    const e2 = new Date(`${bookingDate}T${endTime}`);
    if (e2 <= s) { setBookingError('Thời gian kết thúc phải sau thời gian bắt đầu'); return; }
    if (durationHours <= 0) { setBookingError('Vui lòng chọn thời gian hợp lệ'); return; }

    setSaving(true);
    try {
      const res = await bookingService.createBooking({
        fieldId,
        startTime: s.toISOString(),
        endTime: e2.toISOString(),
        notes,
      });
      toast.success('Đặt sân thành công! Đang chuyển trang...');
      const bookingId = res.data.booking?._id;
      setTimeout(() => navigate(bookingId ? `/checkout/${bookingId}` : '/dashboard'), 1200);
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi đặt sân';
      setBookingError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) { toast.warning('Vui lòng nhập nội dung đánh giá'); return; }
    setSubmittingReview(true);
    try {
      const res = await fieldService.addReview(fieldId, { comment: reviewComment, rating: reviewRating });
      setField(res.data.field);
      setReviewComment('');
      setReviewRating(5);
      toast.success('Cảm ơn bạn đã gửi đánh giá!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi gửi đánh giá');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        <span>Đang tải thông tin sân...</span>
      </div>
    );
  }

  if (!field) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🏟️</div>
        <h3>Không tìm thấy sân</h3>
        <p>Sân bóng này không tồn tại hoặc đã bị xóa.</p>
        <Link to="/fields" className="btn btn-primary">Xem danh sách sân</Link>
      </div>
    );
  }

  return (
    <div className="field-detail-page">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 14, color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-muted)' }}>Trang chủ</Link>
        <span>›</span>
        <Link to="/fields" style={{ color: 'var(--text-muted)' }}>Sân bóng</Link>
        <span>›</span>
        <span style={{ color: 'var(--text-primary)' }}>{field.name}</span>
      </div>

      {/* Hero Image */}
      <div className="field-detail-hero" style={{ backgroundImage: `url(${images[activeImg]})` }}>
        <div className="field-detail-hero-overlay">
          <div className="field-detail-hero-info">
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              <span className="badge badge-success">{(field.rating || 0).toFixed(1)} ★</span>
              <span className="badge badge-secondary">👥 {field.capacity} người</span>
              <span className="badge badge-secondary">📍 {field.location?.city}</span>
            </div>
            <h1>{field.name}</h1>
            <p style={{ color: 'rgba(240,246,243,0.75)', fontSize: 15 }}>
              📍 {field.location?.address}, {field.location?.city}
            </p>
          </div>
        </div>
      </div>

      {/* Image thumbnails */}
      {images.length > 1 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImg(i)}
              style={{
                width: 80, height: 60, borderRadius: 8, overflow: 'hidden', padding: 0, border: `2px solid ${i === activeImg ? 'var(--accent-green)' : 'var(--border-color)'}`,
                cursor: 'pointer', background: 'none', flexShrink: 0,
              }}
            >
              <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </button>
          ))}
        </div>
      )}

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>

        {/* Left: Info + Reviews */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Info Card */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 16 }}>Thông tin sân</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 20 }}>
              {field.description || 'Sân bóng chất lượng cao, không gian thoáng mát.'}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
              {[
                { icon: '⏰', label: 'Giờ mở cửa', val: `${field.workingHours?.openTime || '06:00'} – ${field.workingHours?.closeTime || '22:00'}` },
                { icon: '💰', label: 'Giá thuê', val: `${(field.pricePerHour || 0).toLocaleString('vi-VN')} VNĐ/giờ` },
                { icon: '👥', label: 'Sức chứa', val: `${field.capacity} người` },
                { icon: '⭐', label: 'Đánh giá', val: `${(field.rating || 0).toFixed(1)}/5 (${field.reviews?.length || 0} đánh giá)` },
              ].map(item => (
                <div key={item.label} style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 12, padding: '14px 16px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{item.icon}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{item.val}</div>
                </div>
              ))}
            </div>

            {field.amenities?.length > 0 && (
              <>
                <h4 style={{ marginBottom: 12 }}>Tiện ích</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {field.amenities.map(a => (
                    <span key={a} className="amenity-chip">✓ {a}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Reviews */}
          <div className="glass-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3>Đánh giá từ khách hàng</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <StarRow count={field.rating || 0} size={16} />
                <span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{(field.rating || 0).toFixed(1)}</span>
              </div>
            </div>

            {field.reviews?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {field.reviews.slice(0, 5).map((review, i) => (
                  <div key={i} style={{ padding: '16px 18px', background: 'rgba(0,0,0,0.25)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#00e676,#0091ea)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#030d07' }}>
                          {review.userName?.[0]?.toUpperCase() || '?'}
                        </div>
                        <strong style={{ fontSize: 14 }}>{review.userName || 'Ẩn danh'}</strong>
                      </div>
                      <StarRow count={review.rating} size={12} />
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-state-icon" style={{ fontSize: 32 }}>💬</div>
                <p>Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
              </div>
            )}

            {/* Submit review */}
            {isAuthenticated && (
              <form onSubmit={handleReviewSubmit} style={{ marginTop: 24, borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
                <h4 style={{ marginBottom: 14 }}>Gửi đánh giá của bạn</h4>
                <div className="form-group">
                  <label>Điểm đánh giá</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[1, 2, 3, 4, 5].map(v => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setReviewRating(v)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          fontSize: 24, color: v <= reviewRating ? '#ffd740' : 'rgba(255,215,64,0.3)',
                          transition: 'transform 0.2s',
                          transform: v <= reviewRating ? 'scale(1.1)' : 'scale(1)',
                        }}
                      >★</button>
                    ))}
                    <span style={{ color: 'var(--text-secondary)', alignSelf: 'center', fontSize: 14, marginLeft: 4 }}>
                      {reviewRating} sao
                    </span>
                  </div>
                </div>
                <div className="form-group">
                  <label>Nội dung đánh giá</label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm của bạn về sân bóng này..."
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                  {submittingReview ? 'Đang gửi...' : '📝 Gửi đánh giá'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Booking Form */}
        <div style={{ position: 'sticky', top: 86 }}>
          <div className="glass-card" style={{ padding: 28 }}>
            <h3 style={{ marginBottom: 4 }}>Đặt sân này</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
              Chọn ngày và giờ phù hợp bên dưới
            </p>

            {!isAuthenticated ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: 14 }}>
                  Bạn cần đăng nhập để đặt sân
                </p>
                <Link to="/login" className="btn btn-primary btn-block">Đăng nhập ngay</Link>
                <Link to="/register" className="btn btn-secondary btn-block" style={{ marginTop: 10 }}>Tạo tài khoản</Link>
              </div>
            ) : (
              <form onSubmit={handleBooking}>
                {bookingError && <div className="error">{bookingError}</div>}

                <div className="form-group">
                  <label>Ngày đặt</label>
                  <input
                    type="date"
                    value={bookingDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={e => setBookingDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row" style={{ marginBottom: 20 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Bắt đầu</label>
                    <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Kết thúc</label>
                    <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required />
                  </div>
                </div>

                <div className="form-group">
                  <label>Ghi chú (tùy chọn)</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Yêu cầu đặc biệt..."
                  />
                </div>

                {/* Price Summary */}
                <div style={{ background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.15)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Thời lượng</span>
                    <span style={{ fontWeight: 600 }}>{durationHours} giờ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Đơn giá</span>
                    <span style={{ fontWeight: 600 }}>{(field.pricePerHour || 0).toLocaleString('vi-VN')} VNĐ/giờ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(0,230,118,0.15)', paddingTop: 10 }}>
                    <span style={{ fontWeight: 700 }}>Tổng cộng</span>
                    <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-green)' }}>
                      {totalPrice.toLocaleString('vi-VN')} VNĐ
                    </span>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={saving || durationHours <= 0}>
                  {saving ? (
                    <><span className="spinner spinner-sm" /> Đang xử lý...</>
                  ) : '⚽ Đặt sân ngay'}
                </button>
              </form>
            )}

            {/* Booked slots */}
            {availability?.bookedSlots?.length > 0 && (
              <div style={{ marginTop: 20, borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>🚫 Đã được đặt hôm nay:</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {availability.bookedSlots.map((slot, i) => (
                    <div key={i} className="time-slot booked">
                      {new Date(slot.start).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} –{' '}
                      {new Date(slot.end).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive fix for small screens */}
      <style>{`
        @media (max-width: 900px) {
          .field-detail-page > div:last-child {
            grid-template-columns: 1fr !important;
          }
          .field-detail-page > div:last-child > div:last-child {
            position: static !important;
          }
          .field-detail-hero { height: 260px !important; }
        }
      `}</style>
    </div>
  );
}

export default FieldDetailPage;
