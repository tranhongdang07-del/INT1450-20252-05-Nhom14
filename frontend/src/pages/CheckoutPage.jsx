import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bookingService, paymentService } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';

const PAYMENT_METHODS = [
  { value: 'card', label: 'Thẻ tín dụng', icon: '💳' },
  { value: 'momo', label: 'MoMo', icon: '💜' },
  { value: 'bank', label: 'Chuyển khoản', icon: '🏦' },
  { value: 'cash', label: 'Tiền mặt', icon: '💵' },
];

function CheckoutPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBooking = async () => {
      setLoading(true);
      try {
        const res = await bookingService.getBookingById(bookingId);
        setBooking(res.data.booking);
      } catch (err) {
        setError(err.response?.data?.message || 'Không thể tải thông tin đặt lịch');
      } finally {
        setLoading(false);
      }
    };
    if (bookingId) loadBooking();
  }, [bookingId]);

  const handlePayment = async () => {
    if (!booking) return;
    setSubmitting(true);
    setError('');
    try {
      await paymentService.payBooking(bookingId, booking.totalPrice, paymentMethod);
      toast.success('Thanh toán thành công! Đặt sân đã được xác nhận.');
      setTimeout(() => navigate(`/bookings/${bookingId}`), 1200);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Lỗi thanh toán';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        <span>Đang tải trang thanh toán...</span>
      </div>
    );
  }

  const startDate = booking?.startTime ? new Date(booking.startTime) : null;
  const endDate = booking?.endTime ? new Date(booking.endTime) : null;
  const durationMs = startDate && endDate ? endDate - startDate : 0;
  const durationHours = Math.round(durationMs / 3600000);

  const formatDateTime = (d) =>
    d ? d.toLocaleString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

  const canPay = booking?.status === 'pending' && booking?.paymentStatus !== 'completed';

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, fontSize: 14, color: 'var(--text-muted)', alignItems: 'center' }}>
        <Link to="/dashboard" style={{ color: 'var(--text-muted)' }}>Dashboard</Link>
        <span>›</span>
        <Link to={`/bookings/${bookingId}`} style={{ color: 'var(--text-muted)' }}>Chi tiết đặt lịch</Link>
        <span>›</span>
        <span style={{ color: 'var(--text-primary)' }}>Thanh toán</span>
      </div>

      <div className="section-title">
        <div>
          <h2>💳 Thanh toán đặt sân</h2>
          <p className="text-secondary">Hoàn tất thanh toán để xác nhận lịch đặt của bạn</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">❌ {error}</div>}

      {/* Order Summary */}
      <div className="glass-card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 20 }}>Tóm tắt đơn đặt sân</h3>

        <div style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--border-color)', alignItems: 'center' }}>
          <div style={{ width: 52, height: 52, borderRadius: 12, background: 'rgba(0,230,118,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🏟️</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{booking?.field?.name || 'Sân bóng'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              📍 {booking?.field?.location?.address}, {booking?.field?.location?.city}
            </div>
          </div>
        </div>

        <div className="checkout-row">
          <span className="checkout-row-label">📅 Thời gian bắt đầu</span>
          <span className="checkout-row-value">{formatDateTime(startDate)}</span>
        </div>
        <div className="checkout-row">
          <span className="checkout-row-label">🏁 Thời gian kết thúc</span>
          <span className="checkout-row-value">{formatDateTime(endDate)}</span>
        </div>
        <div className="checkout-row">
          <span className="checkout-row-label">⏱ Thời lượng</span>
          <span className="checkout-row-value">{durationHours} giờ</span>
        </div>
        <div className="checkout-row">
          <span className="checkout-row-label">💰 Đơn giá</span>
          <span className="checkout-row-value">{(booking?.field?.pricePerHour || 0).toLocaleString('vi-VN')} VNĐ/giờ</span>
        </div>
        <div className="checkout-row checkout-row-total">
          <span className="checkout-row-label" style={{ fontWeight: 700, fontSize: 16 }}>💵 Tổng tiền</span>
          <span className="checkout-row-value">{(booking?.totalPrice || 0).toLocaleString('vi-VN')} VNĐ</span>
        </div>
      </div>

      {/* Payment Method */}
      {canPay && (
        <div className="glass-card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 16 }}>Phương thức thanh toán</h3>
          <div className="payment-method-grid">
            {PAYMENT_METHODS.map(m => (
              <div
                key={m.value}
                className={`payment-method-option ${paymentMethod === m.value ? 'selected' : ''}`}
                onClick={() => setPaymentMethod(m.value)}
              >
                <div className="method-icon">{m.icon}</div>
                <div className="method-name">{m.label}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24, background: 'rgba(0,230,118,0.04)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(0,230,118,0.12)' }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              🔒 Giao dịch được bảo mật bởi hệ thống mã hóa SSL. Thông tin của bạn hoàn toàn an toàn.
            </p>
          </div>
        </div>
      )}

      {/* Already paid */}
      {!canPay && booking?.paymentStatus === 'completed' && (
        <div className="alert alert-success">✅ Đặt sân này đã được thanh toán thành công.</div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {canPay && (
          <button
            className="btn btn-primary btn-lg"
            onClick={handlePayment}
            disabled={submitting}
            style={{ flex: 1 }}
          >
            {submitting ? (
              <><span className="spinner spinner-sm" /> Đang xử lý...</>
            ) : `💳 Thanh toán ${(booking?.totalPrice || 0).toLocaleString('vi-VN')} VNĐ`}
          </button>
        )}
        <Link to={`/bookings/${bookingId}`} className="btn btn-secondary" style={{ flex: canPay ? 'none' : 1 }}>
          Xem chi tiết
        </Link>
        <Link to="/dashboard" className="btn btn-ghost">Dashboard</Link>
      </div>
    </div>
  );
}

export default CheckoutPage;
