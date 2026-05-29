import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { bookingService, fieldService } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';

function BookingPage() {
  const { fieldId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [field, setField] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    startTime: '18:00',
    endTime: '20:00',
    notes: '',
  });
  const [error, setError] = useState('');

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
      if (!fieldId || !formData.date) return;
      try {
        const res = await bookingService.getFieldAvailability(fieldId, formData.date);
        setAvailability(res.data.availability);
      } catch {
        setAvailability(null);
      }
    };
    loadAvail();
  }, [fieldId, formData.date]);

  const durationHours = useMemo(() => {
    const s = new Date(`${formData.date}T${formData.startTime}`);
    const e = new Date(`${formData.date}T${formData.endTime}`);
    if (e <= s) return 0;
    return Math.ceil((e - s) / 3600000);
  }, [formData]);

  const totalPrice = useMemo(() => durationHours * (field?.pricePerHour || 0), [durationHours, field]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const s = new Date(`${formData.date}T${formData.startTime}`);
    const e2 = new Date(`${formData.date}T${formData.endTime}`);
    if (e2 <= s) { setError('Thời gian kết thúc phải sau thời gian bắt đầu'); return; }

    setSaving(true);
    try {
      const res = await bookingService.createBooking({
        fieldId,
        startTime: s.toISOString(),
        endTime: e2.toISOString(),
        notes: formData.notes,
      });
      toast.success('Đặt sân thành công!');
      const bid = res.data.booking?._id;
      navigate(bid ? `/checkout/${bid}` : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi đặt sân';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /><span>Đang tải...</span></div>;
  if (!field) return (
    <div className="empty-state">
      <div className="empty-state-icon">🏟️</div>
      <h3>Không tìm thấy sân</h3>
      <Link to="/fields" className="btn btn-primary">Xem danh sách sân</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, fontSize: 14, color: 'var(--text-muted)', alignItems: 'center' }}>
        <Link to="/fields" style={{ color: 'var(--text-muted)' }}>Sân bóng</Link>
        <span>›</span>
        <Link to={`/fields/${fieldId}`} style={{ color: 'var(--text-muted)' }}>{field.name}</Link>
        <span>›</span>
        <span style={{ color: 'var(--text-primary)' }}>Đặt sân</span>
      </div>

      <div className="section-title">
        <div>
          <h2>⚽ Đặt sân: {field.name}</h2>
          <p className="text-secondary">Chọn ngày, giờ và hoàn tất đặt lịch</p>
        </div>
      </div>

      <div className="glass-card">
        {/* Field quick info */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '14px 16px', background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.15)', borderRadius: 12, marginBottom: 24 }}>
          <span style={{ fontSize: 28 }}>🏟️</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, marginBottom: 2 }}>{field.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {field.location?.address} · 👥 {field.capacity} người</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 800, color: 'var(--accent-green)', fontSize: 16 }}>{(field.pricePerHour || 0).toLocaleString('vi-VN')}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>VNĐ/giờ</div>
          </div>
        </div>

        {error && <div className="error">❌ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Ngày đặt</label>
            <input type="date" value={formData.date} min={new Date().toISOString().slice(0, 10)} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))} required />
          </div>

          <div className="form-row">
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Bắt đầu</label>
              <input type="time" value={formData.startTime} onChange={e => setFormData(p => ({ ...p, startTime: e.target.value }))} required />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Kết thúc</label>
              <input type="time" value={formData.endTime} onChange={e => setFormData(p => ({ ...p, endTime: e.target.value }))} required />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 20 }}>
            <label>Ghi chú (tùy chọn)</label>
            <textarea rows={3} value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} placeholder="Ví dụ: Cần thêm bóng, muốn bật đèn..." />
          </div>

          {/* Price summary */}
          <div style={{ background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.15)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Thời lượng</span>
              <span style={{ fontWeight: 600 }}>{durationHours} giờ</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid rgba(0,230,118,0.15)' }}>
              <span style={{ fontWeight: 700 }}>Tổng cộng</span>
              <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-green)' }}>{totalPrice.toLocaleString('vi-VN')} VNĐ</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={saving || durationHours <= 0}>
            {saving ? <><span className="spinner spinner-sm" /> Đang xử lý...</> : '⚽ Xác nhận đặt sân'}
          </button>
        </form>

        {/* Booked slots */}
        {availability?.bookedSlots?.length > 0 && (
          <div style={{ marginTop: 24, borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>🚫 Đã có lịch đặt trong ngày này:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {availability.bookedSlots.map((slot, i) => (
                <div key={i} className="time-slot booked" style={{ flex: 'none' }}>
                  {new Date(slot.start).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} – {new Date(slot.end).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingPage;
