import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { bookingService } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';

function StatusBadge({ status }) {
  const map = {
    pending: { label: 'Chờ xác nhận', cls: 'badge-pending' },
    confirmed: { label: 'Đã xác nhận', cls: 'badge-confirmed' },
    completed: { label: 'Hoàn thành', cls: 'badge-completed' },
    cancelled: { label: 'Đã hủy', cls: 'badge-cancelled' },
  };
  const s = map[status] || { label: status, cls: 'badge-secondary' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

function PaymentBadge({ status }) {
  const map = {
    pending: { label: 'Chưa thanh toán', cls: 'badge-pending' },
    completed: { label: 'Đã thanh toán', cls: 'badge-success' },
    refunded: { label: 'Đã hoàn tiền', cls: 'badge-refunded' },
    failed: { label: 'Thất bại', cls: 'badge-danger' },
  };
  const s = map[status] || { label: status, cls: 'badge-secondary' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

function BookingDetailPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await bookingService.getBookingById(bookingId);
        setBooking(res.data.booking);
      } catch (err) {
        setError(err.response?.data?.message || 'Không thể tải chi tiết đặt lịch');
      } finally {
        setLoading(false);
      }
    };
    if (bookingId) load();
  }, [bookingId]);

  const handleAccept = async () => {
    setSubmitting(true);
    try {
      await bookingService.acceptBooking(bookingId);
      setBooking(prev => ({ ...prev, status: 'confirmed' }));
      toast.success('Đã xác nhận đặt lịch thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xác nhận đặt lịch');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!window.confirm('Bạn có chắc muốn từ chối đặt lịch này?')) return;
    setSubmitting(true);
    try {
      await bookingService.cancelBooking(bookingId, 'Từ chối bởi chủ sân');
      setBooking(prev => ({ ...prev, status: 'cancelled' }));
      toast.warning('Đã từ chối đặt lịch.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi từ chối đặt lịch');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Bạn có chắc muốn hủy đặt lịch này?')) return;
    setSubmitting(true);
    try {
      await bookingService.cancelBooking(bookingId, 'Hủy bởi người dùng');
      setBooking(prev => ({ ...prev, status: 'cancelled' }));
      toast.warning('Đã hủy đặt lịch.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi hủy đặt lịch');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        <span>Đang tải chi tiết đặt lịch...</span>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">❌</div>
        <h3>Không tìm thấy đặt lịch</h3>
        <p>{error || 'Đặt lịch không tồn tại hoặc bạn không có quyền xem.'}</p>
        <Link to="/dashboard" className="btn btn-primary">Về Dashboard</Link>
      </div>
    );
  }

  const canManage = user?.role === 'field_owner'
    && booking?.field?.owner?.toString() === user?._id?.toString();
  const isUserBooking = booking?.user?._id?.toString() === user?._id?.toString();
  const canPay = user?.role === 'user'
    && booking?.status === 'pending'
    && booking?.paymentStatus === 'pending'
    && isUserBooking;
  const canCancel = isUserBooking && booking?.status === 'pending';

  const startDate = new Date(booking.startTime);
  const endDate = new Date(booking.endTime);
  const durationMs = endDate - startDate;
  const durationHours = Math.round(durationMs / 3600000);

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, fontSize: 14, color: 'var(--text-muted)', alignItems: 'center' }}>
        <Link to="/dashboard" style={{ color: 'var(--text-muted)' }}>Dashboard</Link>
        <span>›</span>
        <span style={{ color: 'var(--text-primary)' }}>Chi tiết đặt lịch</span>
      </div>

      <div className="section-title" style={{ marginBottom: 24 }}>
        <div>
          <h2>Chi tiết đặt lịch</h2>
          <p className="text-secondary">Mã đặt lịch: #{bookingId.slice(-8).toUpperCase()}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <StatusBadge status={booking.status} />
          <PaymentBadge status={booking.paymentStatus} />
        </div>
      </div>

      {/* Field Info */}
      <div className="glass-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(0,230,118,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0, border: '1px solid rgba(0,230,118,0.2)' }}>🏟️</div>
          <div style={{ flex: 1 }}>
            <h3 style={{ marginBottom: 4 }}>{booking.field?.name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              📍 {booking.field?.location?.address}, {booking.field?.location?.city}
            </p>
            {booking.field?.description && (
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 8 }}>{booking.field.description}</p>
            )}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', marginTop: 20, paddingTop: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
            {[
              { label: '👤 Người đặt', val: booking.user?.name || 'Không rõ' },
              { label: '📅 Ngày đặt', val: startDate.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) },
              { label: '🕐 Bắt đầu', val: startDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) },
              { label: '🕔 Kết thúc', val: endDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) },
              { label: '⏱ Thời lượng', val: `${durationHours} giờ` },
              { label: '💰 Tổng tiền', val: `${(booking.totalPrice || 0).toLocaleString('vi-VN')} VNĐ`, accent: true },
            ].map(item => (
              <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{item.label}</div>
                <div style={{ fontWeight: 700, color: item.accent ? 'var(--accent-green)' : 'var(--text-primary)', fontSize: item.accent ? 16 : 14 }}>
                  {item.val}
                </div>
              </div>
            ))}
          </div>
        </div>

        {booking.notes && (
          <div style={{ marginTop: 14, padding: '12px 14px', background: 'rgba(255,215,64,0.06)', border: '1px solid rgba(255,215,64,0.15)', borderRadius: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 600 }}>📝 Ghi chú: </span>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{booking.notes}</span>
          </div>
        )}
      </div>

      {/* Status Timeline */}
      <div className="glass-card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Trạng thái</h3>
        <div style={{ display: 'flex', gap: 0 }}>
          {[
            { key: 'pending', label: 'Chờ xác nhận', icon: '🕐' },
            { key: 'confirmed', label: 'Đã xác nhận', icon: '✅' },
            { key: 'completed', label: 'Hoàn thành', icon: '🏆' },
          ].map((step, i, arr) => {
            const active = booking.status === step.key;
            const done = (booking.status === 'confirmed' && step.key === 'pending')
              || (booking.status === 'completed');
            const cancelled = booking.status === 'cancelled';
            return (
              <div key={step.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative' }}>
                {i < arr.length - 1 && (
                  <div style={{ position: 'absolute', top: 18, left: '50%', width: '100%', height: 2, background: done ? 'var(--accent-green)' : cancelled ? 'rgba(255,82,82,0.3)' : 'var(--border-color)' }} />
                )}
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, zIndex: 1,
                  background: active ? 'var(--accent-green)' : done ? 'rgba(0,230,118,0.2)' : 'rgba(0,0,0,0.3)',
                  border: `2px solid ${active ? 'var(--accent-green)' : done ? 'rgba(0,230,118,0.4)' : 'var(--border-color)'}`,
                }}>{step.icon}</div>
                <span style={{ fontSize: 12, color: active ? 'var(--accent-green)' : done ? 'var(--text-secondary)' : 'var(--text-muted)', fontWeight: active ? 700 : 400, textAlign: 'center' }}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
        {booking.status === 'cancelled' && (
          <div className="alert alert-danger" style={{ marginTop: 16 }}>
            🚫 Đặt lịch này đã bị hủy.
            {booking.cancellationReason && ` Lý do: ${booking.cancellationReason}`}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="glass-card">
        <h3 style={{ marginBottom: 16 }}>Hành động</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {canPay && (
            <Link to={`/checkout/${bookingId}`} className="btn btn-primary">
              💳 Thanh toán ngay
            </Link>
          )}
          {canManage && booking.status === 'pending' && (
            <>
              <button className="btn btn-success" onClick={handleAccept} disabled={submitting}>
                ✅ Xác nhận đặt lịch
              </button>
              <button className="btn btn-danger" onClick={handleReject} disabled={submitting}>
                ❌ Từ chối
              </button>
            </>
          )}
          {canCancel && !canManage && (
            <button className="btn btn-danger" onClick={handleCancel} disabled={submitting}>
              🚫 Hủy đặt lịch
            </button>
          )}
          <Link to={`/fields/${booking.field?._id}`} className="btn btn-secondary">
            🏟️ Xem sân
          </Link>
          <Link to="/dashboard" className="btn btn-ghost">← Dashboard</Link>
        </div>
      </div>
    </div>
  );
}

export default BookingDetailPage;
